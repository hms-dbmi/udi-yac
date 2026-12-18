import type { StoreApi } from 'zustand';
import { queryData } from 'udi-toolkit/react';
import type { DataTransformation } from 'udi-toolkit';
import { joinDataPath, type DataPackageState } from '@/features/data-package';
import type { Row } from '@/types/dataPackage';
import type {
  UDIPluginCohort,
  UDIPluginFilter,
  UDIPluginFilterValue,
  UDIPluginQuery,
} from '@/types/plugins';
import type { DashboardState } from '../stores/dashboardStore';
import type { DataFiltersState } from '../stores/dataFiltersStore';
import { selectFilters } from '../hooks/useFilterChips';
import { agentFilterState } from './agentFilterState';
import { withLinkedSelections } from './linkedSelections';
import { parseGrouping, MAX_GROUPS } from './grouping';
import { splitCohorts } from './splitCohorts';

/** The host-standard `split_by` argument of a split view (see the agent). */
export interface SplitBy {
  entity: string;
  field: string;
  grouping?: unknown;
}

export function readSplitBy(args: Record<string, unknown>): SplitBy | null {
  const raw = args.split_by;
  if (!raw || typeof raw !== 'object') return null;
  const { entity, field, grouping } = raw as Record<string, unknown>;
  return typeof entity === 'string' && typeof field === 'string'
    ? { entity, field, grouping }
    : null;
}

export interface TabStores {
  dashboard: StoreApi<DashboardState>;
  dataFilters: StoreApi<DataFiltersState>;
  dataPackage: StoreApi<DataPackageState>;
}

/** How table names compare: case and `_` versus space don't matter. */
const tableKey = (name: string) =>
  name
    .toLowerCase()
    .replace(/[\s_]+/g, ' ')
    .trim();

/**
 * A data package resource as a toolkit source, by entity name: the exact name,
 * else the one that differs only in case or `_` versus space (`medical_therapy`
 * is `Medical Therapy`), so a plugin's table names fit several packages.
 */
function sourceOf(dataPackage: StoreApi<DataPackageState>, name: string) {
  const pkg = dataPackage.getState().dataPackage;
  const resource =
    pkg?.resources.find((r) => r.name === name) ??
    pkg?.resources.find((r) => tableKey(r.name) === tableKey(name));
  if (!pkg || !resource) {
    const error = new Error(`No table "${name}" in this data package.`);
    // Documented on `UDIPluginProps.query`: a plugin may treat it as optional.
    error.name = 'MissingTableError';
    throw error;
  }
  return {
    name: resource.name,
    source: joinDataPath(pkg['udi:path'], resource.path),
    resource,
  };
}

/**
 * The cap a plugin's query asks a remote package for (it grants up to its
 * `maxRowCap`, 50,000 unless configured).
 */
export const PLUGIN_ROW_CAP = 50_000;

/**
 * A plugin's `query`: every row of each subject the tab's filters keep. The
 * filters are lifted to the subject, so a row-level filter such as
 * "progression events" keeps those patients' other rows: a timeline needs
 * them all. In a remote package it asks for `PLUGIN_ROW_CAP` rows, and fails
 * rather than return part of a table.
 */
// ponytail: one package; a filter on a table with no key to the subject (a
// cube) doesn't narrow the rows. Bridging cube and row-level contexts is
// future work.
export async function pluginQuery(
  stores: TabStores,
  scope: string,
  subject: string,
  cohorts: UDIPluginCohort[],
  spec: UDIPluginQuery,
): Promise<Row[]> {
  // Nobody passes the filters. Checked here, as a filter that admits no one
  // can't be told from no filter further down.
  if (cohorts.every((c) => c.keys.length === 0)) return [];
  const tables = (Array.isArray(spec.source) ? spec.source : [spec.source]).map((n) =>
    sourceOf(stores.dataPackage, n),
  );
  const names = tables.map((t) => t.name);
  const dashboard = stores.dashboard.getState();
  const dataFilters = stores.dataFilters.getState();
  const filters = dashboard.getNamedFilters(
    dashboard.getFilterIds(stores.dataFilters, stores.dataPackage),
    names[0],
    stores.dataFilters,
    stores.dataPackage,
    names,
    sourceOf(stores.dataPackage, subject).name,
  ) as DataTransformation[];
  const result = await queryData(
    {
      source: tables.map(({ name, source }) => ({ name, source })),
      transformation: [...filters, ...(spec.transformation ?? [])],
    },
    withLinkedSelections(
      dataFilters.dataSelections,
      stores.dataPackage.getState().dimensionLinks,
      dataFilters.filterScopes,
    ),
    { displayDataOnly: true, scope, rowCap: PLUGIN_ROW_CAP },
  );
  if (result?.truncated) {
    throw new Error(
      `"${names.join('", "')}" has more rows for these subjects than the server returns at once (${result.truncated.cap}).`,
    );
  }
  return (result?.displayData as Row[] | undefined) ?? [];
}

/** The tab's filters that reach `entity`, as transformations; empty when none do. */
export function tabFilters(stores: TabStores, entity: string): DataTransformation[] {
  const dashboard = stores.dashboard.getState();
  return dashboard.getNamedFilters(
    dashboard.getFilterIds(stores.dataFilters, stores.dataPackage),
    entity,
    stores.dataFilters,
    stores.dataPackage,
  ) as DataTransformation[];
}

/**
 * The distinct `fields` of the `entity` rows the tab's filters keep, by the
 * dashboard's own filter builder, so they are what a chart of that table
 * shows. Grouped, so a remote package returns every key rather than its row
 * cap. `null` while the toolkit has no result yet.
 */
export async function filteredKeys(
  stores: TabStores,
  scope: string,
  entity: string,
  fields: string[],
  filters: DataTransformation[] = tabFilters(stores, entity),
): Promise<Row[] | null> {
  const { name, source } = sourceOf(stores.dataPackage, entity);
  const dataFilters = stores.dataFilters.getState();
  const result = await queryData(
    {
      source: { name, source },
      transformation: [...filters, { groupby: fields }, { rollup: { n: { op: 'count' } } }],
    },
    withLinkedSelections(
      dataFilters.dataSelections,
      stores.dataPackage.getState().dimensionLinks,
      dataFilters.filterScopes,
    ),
    // Explicit: left out, it runs the unfiltered pass as well.
    { displayDataOnly: true, scope },
  );
  return result ? (result.displayData as Row[]) : null;
}

/**
 * The subjects the tab's filters keep: the subject entity's primary keys, by
 * the dashboard's own filter builder (as the host cohort report does), as one
 * `all` cohort — or, with `splitBy`, one cohort per group of that column's
 * values. Grouped queries, so a remote package returns every key.
 */
// ponytail: single-column subject keys; composite keys would need `keys`
// to become records
export async function resolveCohorts(
  stores: TabStores,
  scope: string,
  subject: string,
  splitBy: SplitBy | null = null,
): Promise<UDIPluginCohort[]> {
  const { name, resource } = sourceOf(stores.dataPackage, subject);
  const key = resource.schema.primaryKey?.[0];
  if (!key) throw new Error(`Table "${name}" needs a primary key to list its subjects.`);
  const keys = ((await filteredKeys(stores, scope, name, [key])) ?? [])
    .map((row) => row[key])
    .filter((v) => v != null)
    .map(String);
  if (!splitBy) return [{ id: 'all', label: 'All', entity: name, keys }];
  return splitByColumn(stores, name, key, new Set(keys), splitBy);
}

/**
 * The (subject key, value) pairs of the split column, unfiltered (so in the
 * default scope, cached once for every tab), then cut.
 */
async function splitByColumn(
  stores: TabStores,
  subject: string,
  subjectKey: string,
  keep: Set<string>,
  splitBy: SplitBy,
): Promise<UDIPluginCohort[]> {
  // On the subject's own table the key is its primary key; elsewhere the
  // column that points at the subject.
  const { name, source } = sourceOf(stores.dataPackage, splitBy.entity);
  const link =
    name === subject
      ? { originKey: subjectKey }
      : stores.dataPackage.getState().getSubjectRelationship(name, subject, subject);
  if (!link) throw new Error(`"${name}" is not linked to "${subject}".`);
  const result = await queryData(
    {
      source: { name, source },
      transformation: [
        { groupby: [link.originKey, splitBy.field] },
        { rollup: { n: { op: 'count' } } },
      ],
    },
    undefined,
    { displayDataOnly: true },
  );
  const rows = (result?.displayData as Row[] | undefined) ?? [];
  const grouping = parseGrouping(splitBy.grouping as Parameters<typeof parseGrouping>[0]);
  const pairs = rows
    .filter((row) => row[link.originKey] != null)
    .map((row) => ({ key: String(row[link.originKey]), value: row[splitBy.field] }));
  const cohorts = splitCohorts(pairs, grouping, keep, subject, {
    entity: name,
    field: splitBy.field,
  });
  if (cohorts.length > MAX_GROUPS) {
    throw new Error(
      `"${splitBy.field}" has ${cohorts.length} values; group them into at most ${MAX_GROUPS}.`,
    );
  }
  return cohorts;
}

/**
 * The tab's filters as a plugin reads them: what the agent is told, each with
 * who set it, all-inclusive ones left out. A separate host filter is its own
 * `readOnly` entry, beside any column filter on the same column.
 */
export function pluginFilters(stores: TabStores): UDIPluginFilter[] {
  const dp = stores.dataPackage.getState();
  const df = stores.dataFilters.getState();
  const entries = agentFilterState(
    selectFilters(df.dataSelections, df.filterOrigins, df.removedFilters, {
      isValidIntervalFilter: dp.isValidIntervalFilter,
      isValidPointFilter: dp.isValidPointFilter,
    }),
    df.filterScopes,
    [],
    dp.dimensionLinks,
  );
  return entries.flatMap(
    ({ entity, field, origin, readOnly, pointValues, intervalRange }): UDIPluginFilter[] => {
      const who = { origin, ...(readOnly ? { readOnly: true as const } : {}) };
      if (pointValues?.length) return [{ entity, field, values: pointValues, ...who }];
      if (intervalRange) {
        return [{ entity, field, range: [intervalRange.min, intervalRange.max], ...who }];
      }
      return [];
    },
  );
}

/**
 * A plugin's `onFilter`: the column's filter set (or, with `null`, removed)
 * as a chart click sets it, with origin `plugin`, anchored in the chat at
 * `messageCount`. A column the package lacks is ignored.
 */
export function applyPluginFilter(
  stores: TabStores,
  entity: string,
  field: string,
  keep: UDIPluginFilterValue | null,
  messageCount: number,
): void {
  let table: ReturnType<typeof sourceOf>;
  try {
    table = sourceOf(stores.dataPackage, entity);
  } catch {
    console.warn(`UDIChat: a plugin filtered "${entity}", which this data package lacks.`);
    return;
  }
  if (!table.resource.schema.fields.some((f) => f.name === field)) {
    console.warn(`UDIChat: a plugin filtered "${table.name}.${field}", which has no such column.`);
    return;
  }
  const selection = keep
    ? 'values' in keep
      ? { dataSourceKey: table.name, type: 'point' as const, selection: { [field]: keep.values } }
      : { dataSourceKey: table.name, type: 'interval' as const, selection: { [field]: keep.range } }
    : null;
  stores.dataFilters
    .getState()
    .applyChartSelection(
      table.name,
      [field],
      selection,
      messageCount,
      stores.dataPackage.getState().dimensionLinks,
      'plugin',
    );
}
