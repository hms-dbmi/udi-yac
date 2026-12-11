import { createStore } from 'zustand/vanilla';
import type {
  DataFieldDomain,
  DataPackage,
  DataPackageResource,
  CategoricalDomain,
  CubeInfo,
  LinkedColumn,
  LinkGroup,
  IntervalDomain,
  ValidStatus,
  EntityRelationship,
  ExportRowSet,
} from '@/types/dataPackage';
import { joinDataPath } from '@/features/data-package';
// Relative, not via the feature barrel: the barrel already imports this store,
// and normalizePointValues is needed at module-eval time by the validators.
import { normalizePointValues } from '../utils/filterDiagnosis';
import { humanizeFieldName } from '@/utils/humanize';
import { httpError } from '@/utils/httpError';
import {
  loadDataPackage,
  createRemoteBackend,
  setQueryBackend,
  setTimeFormats,
  type SourceSpec,
  type TimeFormats,
} from 'udi-toolkit/react';

export type LoadingPhase = 'idle' | 'fetching' | 'domains' | 'ready' | 'error';

/** Rollup ops under which contracting a cube marginal is exact. */
export type ContractOp = 'sum' | 'min' | 'max';

/**
 * Aggregations that survive being re-applied to already-aggregated cells.
 * Summing sums (and counts of counts) is exact, as is min-of-mins and
 * max-of-maxes. Everything else — means, medians, distinct counts — is not
 * recoverable from the cells alone, so a marginal holding such a measure
 * cannot be contracted.
 */
const CONTRACTIBLE_AGGREGATIONS: Record<string, ContractOp> = {
  count: 'sum',
  sum: 'sum',
  min: 'min',
  max: 'max',
};

/**
 * Last-resort additivity check for cubes that don't declare
 * `udi:measure_aggregations`. Matching names are treated as non-additive:
 * a wrong refusal costs an unfiltered chart, a wrong acceptance renders a
 * plausible but incorrect number, which is the worse failure.
 */
const NON_ADDITIVE_NAME =
  /(^|_)(avg|mean|median|pct|percent|rate|ratio|distinct|unique|nunique|stddev|stdev|variance)(_|$)/i;

export interface DataPackageState {
  dataPackage: DataPackage | null;
  dataFieldDomains: DataFieldDomain[];
  loadingPhase: LoadingPhase;
  error: string | null;
  // Cached derived values (updated by fetchDataPackage, not recomputed per selector call)
  sourceFields: Record<string, string[]> | null;
  quantitativeSourceFields: Record<string, string[]> | null;
  categoricalSourceFields: Record<string, string[]> | null;
  /** Entity → pre-aggregated measure columns, for cube resources only. A
   *  measure is a computed value, so it must not become a brush target. */
  cubeMeasureFields: Record<string, string[]>;
  /** Groups of columns that are one column across tables: a cube dimension
   *  and the line-level column it was aggregated from (`udi:linked_dimensions`).
   *  A filter on any member applies to the others. */
  dimensionLinks: LinkGroup[];
  entityNames: string[];
  dataPackageString: string;
  dataDomainsString: string;
  /** Maps entity names to canonical data URLs (from udi:path + resource.path). */
  sourceResolver: Record<string, string>;
  filteredData: Map<string, ExportRowSet>;
  /** False when the package is served by a remote query backend — live
   *  (per-brush-tick) cross-filtering is unavailable; brushes commit on
   *  mouse-up with a server round-trip. */
  interactiveMode: boolean;
  /** True while a remote batched query round-trip is in flight. */
  remoteQueryPending: boolean;
  /** Current bearer token for server calls, held here rather than captured by
   *  the remote backend so a host that refreshes the token does not force the
   *  whole data package to be reloaded. */
  authToken: string | undefined;
  /** Update the token used by subsequent server calls. Cheap: the next batched
   *  query picks it up; nothing is refetched. */
  setAuthToken: (authToken: string | undefined) => void;
  fetchDataPackage: (path: string, fetchOptions?: RequestInit) => Promise<void>;
  /** Load a server-side package: fetches introspected metadata from
   *  GET /v1/yac/metadata and routes all queries through POST /v1/yac/query
   *  instead of loading CSVs into the browser. */
  fetchRemotePackage: (
    apiBaseUrl: string,
    packageName: string,
    authToken?: string,
  ) => Promise<void>;
  setDataPackage: (
    dataPackage: DataPackage,
    precomputedDomains?: DataFieldDomain[],
    fetchOptions?: RequestInit,
  ) => Promise<void>;
  getDomainForField: (entity: string, field: string) => DataFieldDomain | undefined;
  /**
   * Can this filter be applied?
   *
   * - `no`   — definitively invalid: the field is not in the schema, or it has
   *            a domain and a requested value isn't in it.
   * - `unknown` — unverifiable: the package hasn't loaded, or the field exists
   *            but has no domain of the right type. A server-side package omits
   *            categorical domains above 80 distinct values (introspect.py), so
   *            this is common and must NOT be treated as invalid — callers
   *            admit anything that isn't `no`.
   * - `yes`  — verified against a real domain.
   *
   * `no` is anchored to `sourceFields`, which is set atomically when the
   * package loads and never changes after, rather than to domain presence,
   * which streams in per entity. That makes `no` monotone: a filter rejected
   * once stays rejected, and one admitted while domains were still arriving is
   * never silently lost.
   */
  isValidIntervalFilter: (entity: string, field: string) => ValidStatus;
  isValidPointFilter: (entity: string, field: string, values: unknown[]) => ValidStatus;
  getEntityRelationship: (originSource: string, targetSource: string) => EntityRelationship | null;
  /** True when the entity is a pre-aggregated powerset cube, which must be
   *  read by marginal selection rather than filtered row-wise. */
  isCube: (entity: string) => boolean;
  /** The entity's cube dimension/measure columns, or null if not a cube. */
  getCubeInfo: (entity: string) => CubeInfo | null;
  /** The rollup op that correctly re-aggregates `measure` when a marginal is
   *  contracted, or null when the measure cannot be contracted at all. */
  getCubeMeasureOp: (entity: string, measure: string) => ContractOp | null;
  /**
   * The relationship a filter on `originSource`, scoped to `subject`, filters
   * `targetSource` through: both keys name the subject's id, as `origin`
   * and `target` each hold it. Only direct foreign keys to or from the subject
   * count — a shared-parent bridge joins on the parent's key, which is not the
   * subject. `null` when either table cannot be keyed to the subject.
   */
  getSubjectRelationship: (
    originSource: string,
    targetSource: string,
    subject: string,
  ) => EntityRelationship | null;
  /** Key columns of an entity — primary key, foreign keys, and udi:unique
   *  fields, in schema field order. Used by the table view's "relevant
   *  fields" mode so rows stay identifiable. */
  getKeyFields: (entity: string) => string[];
  /**
   * Friendly display label for a column: the schema's `title` when the package
   * author supplied one, else a humanized `name`. Display only — every spec,
   * filter and query still keys on the raw field name.
   */
  getFieldLabel: (entity: string, field: string) => string;
  /** Friendly display label for an entity: the resource's `title`, else humanized. */
  getEntityLabel: (entity: string) => string;
  /** Friendly display label for a categorical value, via the package-level
   *  `udi:labels` map. Unmapped values pass through untouched. */
  getValueLabel: (value: string) => string;
  /** A field's declared `udi:data_type` (quantitative / ordinal / nominal).
   *  Available straight from the schema, unlike domains, which load from CSVs. */
  getFieldDataType: (entity: string, field: string) => string | undefined;
  /** A field's declared `udi:time_format` (e.g. `epoch_ms`), if it holds dates. */
  getTimeFormat: (entity: string, field: string) => string | undefined;
  /** Whether a resource declares this column at all. `getFieldLabel` humanizes
   *  what it cannot find rather than reporting the miss, so a caller holding a
   *  column but not its entity — a chart title naming a column from one of
   *  several joined sources — asks this first. */
  hasField: (entity: string, field: string) => boolean;
  setFilteredData: (entity: string, data: ExportRowSet) => void;
}

/**
 * A domain as it is sent to the agent: the toolkit's shape plus the true
 * `distinct` count, and `omitted` when the values were left out for size. The
 * count is what stops a shortened list reading as a complete one.
 */
interface SentCategoricalDomain {
  values: string[];
  distinct: number;
  omitted?: boolean;
}

type SentFieldDomain = Omit<DataFieldDomain, 'domain'> & {
  domain: IntervalDomain | SentCategoricalDomain;
};

function removeVestigialInfo(data: DataPackage | null): DataPackage | null {
  if (!data?.resources || !Array.isArray(data.resources)) return data;
  const clone = jsonClone(data);
  for (const resource of clone.resources) {
    if (resource.schema?.fields && Array.isArray(resource.schema.fields)) {
      for (const field of resource.schema.fields as Array<Record<string, unknown>>) {
        delete field['udi:overlapping_fields'];
      }
    }
  }
  return clone;
}

/**
 * How much of one column's value list we are willing to put on the wire,
 * measured as JSON characters rather than counted.
 *
 * A count cannot tell a long vocabulary from an identifier. 284 protocol arms
 * ("ACNS0334: Regimen B", …) are 7.5 KB and are exactly what a user names; 7,000
 * research ids are 80 KB and enumerating them helps nobody. Sized, the first
 * travels and the second is sent as a count — and a column of short ids that
 * does fit travels too, which costs little and lets the agent check them.
 */
const DOMAIN_COLUMN_BUDGET = 16_384;

/** And for the whole payload, which goes out with every chat request. Columns
 *  over it are omitted largest first, so the many small vocabularies survive. */
const DOMAIN_TOTAL_BUDGET = 262_144;

/**
 * Cap each column's value list. Never drop a column.
 *
 * This used to `filter` out any categorical domain with 80 or more values,
 * which deleted 19 of 51 fields on the pcx package — and Patient Agents, whose
 * every column is high-cardinality, disappeared from the payload entirely. The
 * orchestrator reads this to decide what exists, so it told the user that table
 * did not exist. Whatever is trimmed here must stay visible as a named column
 * with an honest count; `simplify_data_domains` renders that, and the agent's
 * `ListFieldValues` tool fetches the rest.
 */
function capLongDomains(data: DataFieldDomain[]): SentFieldDomain[] {
  const sizes = data.map((d) =>
    d.type === 'interval' ? 0 : JSON.stringify((d.domain as CategoricalDomain).values).length,
  );
  // Smallest first: spending the total budget on the small columns keeps the
  // most of them, and a column that does not fit on its own is out regardless.
  const kept = new Set<number>();
  let total = 0;
  for (const i of sizes.map((_, i) => i).sort((a, b) => sizes[a] - sizes[b])) {
    if (data[i].type === 'interval' || sizes[i] > DOMAIN_COLUMN_BUDGET) continue;
    if (total + sizes[i] > DOMAIN_TOTAL_BUDGET) break;
    total += sizes[i];
    kept.add(i);
  }
  return data.map((d, i) => {
    if (d.type === 'interval') return d as SentFieldDomain;
    const values = (d.domain as CategoricalDomain).values;
    if (kept.has(i)) {
      return { ...d, domain: { values, distinct: values.length } };
    }
    return { ...d, domain: { values: [], distinct: values.length, omitted: true } };
  });
}

function findResource(dp: DataPackage | null, entity: string): DataPackageResource | undefined {
  return dp?.resources?.find((r) => r.name === entity);
}

/**
 * Cube roles for a resource, or null if it isn't a cube. Mirrors the agent's
 * schema.py rule: an explicit `udi:cube` flag OR both role lists present.
 * Dimensions are required either way — marginal selection has nothing to null
 * out without them.
 */
function resourceCubeInfo(resource: DataPackageResource | undefined): CubeInfo | null {
  if (!resource) return null;
  const dimensions = resource['udi:dimensions'] ?? [];
  const measures = resource['udi:measures'] ?? [];
  const isCube = Boolean(resource['udi:cube']) || (dimensions.length > 0 && measures.length > 0);
  if (!isCube || dimensions.length === 0) return null;
  return { dimensions: [...dimensions], measures: [...measures] };
}

function computeSourceFields(dp: DataPackage | null): Record<string, string[]> | null {
  if (!dp?.resources) return null;
  const fieldsMap: Record<string, string[]> = {};
  for (const resource of dp.resources) {
    if (!resource.name || !resource.schema?.fields) continue;
    fieldsMap[resource.name] = resource.schema.fields.map((f) => f.name);
  }
  return fieldsMap;
}

function computeQuantitativeSourceFields(dp: DataPackage | null): Record<string, string[]> | null {
  if (!dp?.resources) return null;
  const fieldsMap: Record<string, string[]> = {};
  for (const resource of dp.resources) {
    if (!resource.name || !resource.schema?.fields) continue;
    fieldsMap[resource.name] = resource.schema.fields
      .filter((f) => f['udi:data_type'] === 'quantitative')
      .map((f) => f.name);
  }
  return fieldsMap;
}

/** Entity → field → `udi:time_format`, for the toolkit's date rendering. */
function computeTimeFormats(dp: DataPackage): TimeFormats {
  const formats: TimeFormats = {};
  for (const resource of dp.resources ?? []) {
    for (const f of resource.schema?.fields ?? []) {
      const format = f['udi:time_format'];
      if (format) (formats[resource.name] ??= {})[f.name] = format;
    }
  }
  return formats;
}

function computeCategoricalSourceFields(dp: DataPackage | null): Record<string, string[]> | null {
  if (!dp?.resources) return null;
  const fieldsMap: Record<string, string[]> = {};
  for (const resource of dp.resources) {
    if (!resource.name || !resource.schema?.fields) continue;
    fieldsMap[resource.name] = resource.schema.fields
      .filter((f) => f['udi:data_type'] === 'ordinal' || f['udi:data_type'] === 'nominal')
      .map((f) => f.name);
  }
  return fieldsMap;
}

function computeCubeMeasureFields(dp: DataPackage | null): Record<string, string[]> {
  const fieldsMap: Record<string, string[]> = {};
  for (const resource of dp?.resources ?? []) {
    const cube = resourceCubeInfo(resource);
    if (cube && resource.name) fieldsMap[resource.name] = cube.measures;
  }
  return fieldsMap;
}

/**
 * Link groups from every cube's `udi:linked_dimensions`, one per line-level
 * column linked to (the hub). Two cubes linked to the same column land in one
 * group, so a filter on either cube reaches the other as well. A link naming a
 * column the package doesn't have is dropped with a warning: it would mirror
 * a filter onto nothing.
 */
export function computeDimensionLinks(dp: DataPackage | null): LinkGroup[] {
  const resources = dp?.resources ?? [];
  const hasColumn = ({ entity, field }: LinkedColumn) =>
    resources.some((r) => r.name === entity && r.schema?.fields?.some((f) => f.name === field));
  const groups = new Map<string, LinkGroup>();
  for (const resource of resources) {
    const cube = resourceCubeInfo(resource);
    for (const [dimension, link] of Object.entries(resource['udi:linked_dimensions'] ?? {})) {
      const hub = { entity: link.entity, field: link.field };
      if (!cube?.dimensions.includes(dimension) || !hasColumn(hub)) {
        console.warn(
          `[udi] ${resource.name}: linked dimension ${dimension} -> ` +
            `${hub.entity}.${hub.field} skipped (not a cube dimension, or no such column)`,
        );
        continue;
      }
      const key = `${hub.entity}.${hub.field}`;
      const group = groups.get(key) ?? { hub, members: [hub], canonical: hub };
      const member = { entity: resource.name, field: dimension, toHub: link.values ?? {} };
      group.members.push(member);
      // The first link asking for its own side wins; the hub otherwise.
      if (link.canonical === 'dimension' && group.canonical === hub) group.canonical = member;
      groups.set(key, group);
    }
  }
  return [...groups.values()];
}

function computeEntityNames(dp: DataPackage | null): string[] {
  if (!dp?.resources) return [];
  return dp.resources.map((r) => r.name);
}

function computeSourceResolver(dp: DataPackage | null): Record<string, string> {
  if (!dp?.resources) return {};
  const basePath = dp['udi:path'] ?? '';
  const resolver: Record<string, string> = {};
  for (const resource of dp.resources) {
    if (resource.name && resource.path) {
      resolver[resource.name] = joinDataPath(basePath, resource.path);
    }
  }
  return resolver;
}

function computeDataPackageString(dp: DataPackage | null): string {
  if (!dp) return '';
  return JSON.stringify(removeVestigialInfo(dp));
}

function computeDataDomainsString(domains: DataFieldDomain[]): string {
  if (domains.length === 0) return '';
  return JSON.stringify(capLongDomains(domains));
}

export function createDataPackageStore() {
  return createStore<DataPackageState>()((set, get) => ({
    dataPackage: null,
    dataFieldDomains: [],
    loadingPhase: 'idle',
    error: null,
    sourceFields: null,
    quantitativeSourceFields: null,
    categoricalSourceFields: null,
    cubeMeasureFields: {},
    dimensionLinks: [],
    entityNames: [],
    dataPackageString: '',
    dataDomainsString: '',
    sourceResolver: {},
    filteredData: new Map(),
    interactiveMode: true,
    remoteQueryPending: false,
    authToken: undefined,

    setAuthToken: (authToken: string | undefined) => set({ authToken }),

    getDomainForField: (entity: string, field: string) => {
      return get().dataFieldDomains.find((d) => d.entity === entity && d.field === field);
    },

    isValidIntervalFilter: (entity: string, field: string): ValidStatus => {
      const state = get();
      if (!state.dataPackage?.resources || !state.sourceFields) return { isValid: 'unknown' };
      if (!state.sourceFields[entity]?.includes(field)) return { isValid: 'no' };
      const domain = state.getDomainForField(entity, field);
      if (domain?.type !== 'interval') return { isValid: 'unknown' };
      return { isValid: 'yes' };
    },

    isValidPointFilter: (entity: string, field: string, values: unknown[]): ValidStatus => {
      const state = get();
      if (!state.dataPackage?.resources || !state.sourceFields) return { isValid: 'unknown' };
      if (!state.sourceFields[entity]?.includes(field)) return { isValid: 'no' };
      const domain = state.getDomainForField(entity, field);
      if (domain?.type !== 'point') return { isValid: 'unknown' };
      const validValues = (domain.domain as CategoricalDomain).values;
      if (!validValues) return { isValid: 'unknown' };
      // An empty request is not a miss: `clearFilter` and unticking the last
      // box both commit `[]`, and the agent defaults an omitted `pointValues`
      // to `[""]`. See normalizePointValues.
      const requested = normalizePointValues(values);
      if (requested.length === 0) return { isValid: 'yes' };
      return { isValid: requested.every((v) => validValues.includes(v)) ? 'yes' : 'no' };
    },

    getEntityRelationship: (
      originSource: string,
      targetSource: string,
    ): EntityRelationship | null => {
      const dp = get().dataPackage;
      if (!dp?.resources) return null;

      const searchOneDirection = (source: string, target: string, reverse = false) => {
        for (const resource of dp.resources) {
          if (resource.name !== source) continue;
          const fks = resource.schema?.foreignKeys ?? [];
          for (const fk of fks) {
            if (fk.reference.resource === target) {
              const key1 = fk.fields[fk.fields.length - 1];
              const key2 = fk.reference.fields[fk.reference.fields.length - 1];
              if (reverse) return { originKey: key2, targetKey: key1 };
              return { originKey: key1, targetKey: key2 };
            }
          }
        }
        return null;
      };

      // Sibling entities that both FK the same parent (star schema, e.g.
      // Event → Patient ← Surgery) share the parent's key domain, so the
      // two-hop relationship collapses to a single hop between their FK
      // columns — a shape the executors already support. Direct FKs keep
      // precedence; this only runs when both direct searches miss.
      // ponytail: first common parent in resource order wins; disambiguate
      // if a package ever has entities linked through multiple parents.
      const searchSharedParent = (origin: string, target: string) => {
        const fkTo = (source: string, parent: string) =>
          dp.resources
            .find((r) => r.name === source)
            ?.schema?.foreignKeys?.find((fk) => fk.reference.resource === parent) ?? null;
        for (const parent of dp.resources) {
          if (parent.name === origin || parent.name === target) continue;
          const originFk = fkTo(origin, parent.name!);
          const targetFk = fkTo(target, parent.name!);
          if (originFk && targetFk) {
            return {
              originKey: originFk.fields[originFk.fields.length - 1],
              targetKey: targetFk.fields[targetFk.fields.length - 1],
            };
          }
        }
        return null;
      };

      return (
        searchOneDirection(originSource, targetSource) ??
        searchOneDirection(targetSource, originSource, true) ??
        searchSharedParent(originSource, targetSource)
      );
    },

    isCube: (entity: string): boolean => get().getCubeInfo(entity) !== null,

    getCubeInfo: (entity: string): CubeInfo | null =>
      resourceCubeInfo(findResource(get().dataPackage, entity)),

    getCubeMeasureOp: (entity: string, measure: string): ContractOp | null => {
      const resource = findResource(get().dataPackage, entity);
      if (!resource) return null;
      const declared = resource['udi:measure_aggregations']?.[measure];
      if (declared) return CONTRACTIBLE_AGGREGATIONS[declared] ?? null;
      return NON_ADDITIVE_NAME.test(measure) ? null : 'sum';
    },

    getSubjectRelationship: (
      originSource: string,
      targetSource: string,
      subject: string,
    ): EntityRelationship | null => {
      const resources = get().dataPackage?.resources ?? [];
      // The column on `entity` holding the subject's id, and the subject's
      // column it refers to — through a FK either way round.
      const subjectKey = (entity: string): { own: string; subject: string } | null => {
        // The subject's own table holds the id in its primary key: no FK
        // points a table at itself.
        const pk =
          entity === subject
            ? resources.find((r) => r.name === subject)?.schema?.primaryKey?.at(-1)
            : undefined;
        if (pk) return { own: pk, subject: pk };
        const fkFrom = (source: string, target: string) =>
          resources
            .find((r) => r.name === source)
            ?.schema?.foreignKeys?.find((fk) => fk.reference.resource === target);
        const forward = fkFrom(entity, subject);
        if (forward) {
          return { own: forward.fields.at(-1)!, subject: forward.reference.fields.at(-1)! };
        }
        const reverse = fkFrom(subject, entity);
        if (reverse) {
          return { own: reverse.reference.fields.at(-1)!, subject: reverse.fields.at(-1)! };
        }
        return null;
      };
      const origin = subjectKey(originSource);
      if (!origin) return null;
      if (targetSource === subject) return { originKey: origin.own, targetKey: origin.subject };
      if (targetSource === originSource) return { originKey: origin.own, targetKey: origin.own };
      const target = subjectKey(targetSource);
      // Both must hold the same subject column, or the keys share no domain.
      if (!target || target.subject !== origin.subject) return null;
      return { originKey: origin.own, targetKey: target.own };
    },

    getKeyFields: (entity: string): string[] => {
      const resource = get().dataPackage?.resources?.find((r) => r.name === entity);
      if (!resource?.schema) return [];
      const keys = new Set<string>(resource.schema.primaryKey ?? []);
      for (const fk of resource.schema.foreignKeys ?? []) {
        for (const field of fk.fields ?? []) keys.add(field);
      }
      for (const field of resource.schema.fields ?? []) {
        if ((field as Record<string, unknown>)['udi:unique'] === true) {
          keys.add(field.name);
        }
      }
      // Deterministic order: schema field order, then any PK/FK names that
      // aren't listed as fields (shouldn't happen, but keep them).
      const fieldOrder = (resource.schema.fields ?? []).map((f) => f.name);
      return [
        ...fieldOrder.filter((name) => keys.has(name)),
        ...[...keys].filter((name) => !fieldOrder.includes(name)),
      ];
    },

    getFieldLabel: (entity: string, field: string): string => {
      const resource = get().dataPackage?.resources?.find((r) => r.name === entity);
      const title = resource?.schema?.fields?.find((f) => f.name === field)?.title;
      return title?.trim() || humanizeFieldName(field);
    },

    getEntityLabel: (entity: string): string => {
      const resource = get().dataPackage?.resources?.find((r) => r.name === entity);
      return resource?.title?.trim() || humanizeFieldName(entity);
    },

    getValueLabel: (value: string): string => {
      return get().dataPackage?.['udi:labels']?.[value] ?? value;
    },

    getFieldDataType: (entity: string, field: string): string | undefined => {
      const resource = get().dataPackage?.resources?.find((r) => r.name === entity);
      return resource?.schema?.fields?.find((f) => f.name === field)?.['udi:data_type'];
    },

    getTimeFormat: (entity: string, field: string): string | undefined => {
      const resource = get().dataPackage?.resources?.find((r) => r.name === entity);
      return resource?.schema?.fields?.find((f) => f.name === field)?.['udi:time_format'];
    },

    hasField: (entity: string, field: string): boolean => {
      const resource = get().dataPackage?.resources?.find((r) => r.name === entity);
      return !!resource?.schema?.fields?.some((f) => f.name === field);
    },

    setFilteredData: (entity: string, data: ExportRowSet) => {
      set((state) => {
        const next = new Map(state.filteredData);
        next.set(entity, data);
        return { filteredData: next };
      });
    },

    fetchRemotePackage: async (apiBaseUrl: string, packageName: string, authToken?: string) => {
      // Seed the store before the first request so authHeaders() below is
      // correct on mount, without depending on effect ordering in UDIChat.
      set({ loadingPhase: 'fetching', error: null, authToken });
      // Read at call time, not capture time: the host can refresh the token
      // mid-session (setAuthToken) and every later request must carry the new
      // one. Capturing an object here is what used to make the backend go
      // stale until the whole package was rebuilt.
      //
      // No token means no header at all, rather than a `dev` placeholder: a
      // deployment that proxies us through its own backend attaches the real
      // one there, and a placeholder is just something for it to strip.
      const authHeaders = (): Record<string, string> => {
        const token = get().authToken;
        return token ? { Authorization: `Bearer ${token}` } : {};
      };
      try {
        const response = await fetch(
          `${apiBaseUrl}/v1/yac/metadata?package=${encodeURIComponent(packageName)}`,
          { headers: authHeaders() },
        );
        if (!response.ok) {
          throw await httpError(response);
        }
        const metadata = (await response.json()) as {
          dataSchema: DataPackage;
          dataDomains: DataFieldDomain[];
        };

        // Route all toolkit queries through the server BEFORE applying the
        // package, so no UDIVis render ever tries to fetch a CSV.
        const backend = await createRemoteBackend({
          url: `${apiBaseUrl}/v1/yac/query`,
          packageName,
          headers: authHeaders,
        });
        backend.subscribePending((pending) => set({ remoteQueryPending: pending }));
        await setQueryBackend(backend);
        set({ interactiveMode: false });

        // The introspected dataSchema IS a DataPackage descriptor and the
        // domains match DataFieldDomain — reuse the local pipeline, skipping
        // CSV domain computation.
        await get().setDataPackage(metadata.dataSchema, metadata.dataDomains);
      } catch (e) {
        set({ error: String(e), loadingPhase: 'error' });
      }
    },

    fetchDataPackage: async (path: string, fetchOptions?: RequestInit) => {
      set({ loadingPhase: 'fetching', error: null });
      try {
        // A previous session may have installed a remote backend.
        await setQueryBackend(null);
        set({ interactiveMode: true, remoteQueryPending: false });
        const response = await fetch(path, fetchOptions);
        if (!response.ok) {
          throw await httpError(response);
        }
        const json = (await response.json()) as DataPackage;
        if (json.resources && Array.isArray(json.resources)) {
          json.resources = json.resources.filter(
            (r) => r['udi:row_count'] && r['udi:row_count']! > 0,
          );
        }
        // Before applyDataPackage, so the first charts already render dates.
        await setTimeFormats(computeTimeFormats(json));
        applyDataPackage(set, json);
        set({ loadingPhase: 'domains' });
        await loadDomainsFromCSVs(set, json, fetchOptions);
        set({ loadingPhase: 'ready' });
      } catch (e) {
        set({ error: String(e), loadingPhase: 'error' });
      }
    },

    setDataPackage: async (
      dp: DataPackage,
      precomputedDomains?: DataFieldDomain[],
      fetchOptions?: RequestInit,
    ) => {
      set({ loadingPhase: 'fetching', error: null });
      try {
        const filtered: DataPackage = {
          ...dp,
          resources: (dp.resources ?? []).filter(
            (r) => r['udi:row_count'] && r['udi:row_count'] > 0,
          ),
        };
        await setTimeFormats(computeTimeFormats(filtered));
        applyDataPackage(set, filtered);

        if (precomputedDomains) {
          set({
            loadingPhase: 'ready',
            dataFieldDomains: precomputedDomains,
            dataDomainsString: computeDataDomainsString(precomputedDomains),
          });
          return;
        }

        set({ loadingPhase: 'domains' });
        await loadDomainsFromCSVs(set, filtered, fetchOptions);
        set({ loadingPhase: 'ready' });
      } catch (e) {
        set({ error: String(e), loadingPhase: 'error' });
      }
    },
  }));
}

/** Set derived state from a parsed data package (shared by fetch and set paths).
 *  Does NOT set loading — the caller manages the loading lifecycle. */
function applyDataPackage(set: (partial: Partial<DataPackageState>) => void, json: DataPackage) {
  // Every resource URL is built by resolving `path` against `udi:path`. A
  // package missing it used to half-load and then throw from inside a render
  // ("Cannot read properties of undefined (reading 'endsWith')"), which says
  // nothing about the actual problem. Note remote packages legitimately carry
  // an EMPTY udi:path, so this checks the type, not truthiness.
  if (typeof json['udi:path'] !== 'string') {
    throw new Error(
      "data package is missing 'udi:path' — resource paths are resolved " +
        'against it, so no data can be loaded',
    );
  }
  set({
    dataPackage: json,
    sourceFields: computeSourceFields(json),
    quantitativeSourceFields: computeQuantitativeSourceFields(json),
    categoricalSourceFields: computeCategoricalSourceFields(json),
    cubeMeasureFields: computeCubeMeasureFields(json),
    dimensionLinks: computeDimensionLinks(json),
    entityNames: computeEntityNames(json),
    dataPackageString: computeDataPackageString(json),
    sourceResolver: computeSourceResolver(json),
  });
}

type SetFn = (
  partial: Partial<DataPackageState> | ((state: DataPackageState) => Partial<DataPackageState>),
) => void;

/** Apply a batch of domains for one entity into the store. */
function applyEntityDomains(set: SetFn, domains: DataFieldDomain[]) {
  set((state) => {
    const nextDomains = [...state.dataFieldDomains, ...domains];
    return {
      dataFieldDomains: nextDomains,
      dataDomainsString: computeDataDomainsString(nextDomains),
    };
  });
}

/**
 * Delegate CSV fetching and domain computation to udi-toolkit's
 * loadDataPackage. udi-toolkit owns the parsed-table cache (so UDIVis
 * reuses the data instead of re-fetching) and runs the per-column domain
 * passes off the main thread in a Web Worker.
 */
async function loadDomainsFromCSVs(set: SetFn, dp: DataPackage, fetchOptions?: RequestInit) {
  const folderPath = dp['udi:path'];
  if (!folderPath) {
    console.warn('DataPackage has no udi:path — skipping CSV domain loading');
    return;
  }

  const sources: SourceSpec[] = (dp.resources ?? []).map((resource) => {
    const fieldDescriptions: Record<string, string> = {};
    for (const f of resource.schema?.fields ?? []) {
      fieldDescriptions[f.name] = f.description ?? '';
    }
    // Cube metadata is registered with the toolkit's shared store so the
    // `only` transformation can resolve a marginal's null complement without
    // the spec enumerating it.
    const cube = resourceCubeInfo(resource);
    return {
      name: resource.name,
      url: joinDataPath(folderPath, resource.path),
      fieldDescriptions,
      ...(cube ? { cube } : {}),
    };
  });

  if (sources.length === 0) return;

  await loadDataPackage(sources, {
    fetchOptions,
    onEntityDomains: (_entityName, domains) => applyEntityDomains(set, domains),
    onError: (entityName, message) => {
      console.error(`Failed to load data for ${entityName}:`, message);
    },
  });
}

function jsonClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}
