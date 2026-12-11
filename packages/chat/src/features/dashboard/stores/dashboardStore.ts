import { createStore, type StoreApi } from 'zustand/vanilla';
import type { UDIGrammar } from 'udi-toolkit/react';
import type { Layout, LayoutItem } from 'react-grid-layout';
import type {
  Message,
  TemplateArgValue,
  TemplateParamDescriptor,
  ToolCallMeta,
} from '@/types/messages';
import type { DataFiltersState, DataSelections } from './dataFiltersStore';
import type { DataPackageState } from '@/features/data-package';
import type { CloseNote, MemoryBankState } from './memoryBankStore';
import type { EntityRelationship } from '@/types/dataPackage';
import type { DataTransformation } from 'udi-toolkit';
import {
  DEFAULT_CARD_H,
  DEFAULT_CARD_W,
  DEFAULT_GRID_COLS,
  DEFAULT_GRID_ROW_HEIGHT_PX,
  MIN_CARD_H,
  MIN_CARD_W,
  clampGridCols,
  clampGridRowHeight,
  gridColsForWidth,
} from '../utils/gridDefaults';
import {
  layoutItemsEqual,
  packAllRowMajor,
  packRowMajor,
  repackRowMajor,
  sortRowMajor,
  widenTallItems,
} from '../utils/gridPacking';
import { computeInitialCardHeight } from '../utils/initialCardSize';
import {
  isSubjectScoped,
  linkedEntitiesByColumn,
  linkedSelections,
} from '../utils/linkedSelections';
import {
  buildCubeTransformation,
  type ActiveFilter,
  type SkippedFilter,
} from '../utils/cubeFilters';

export interface ActiveVisualization {
  index: number;
  toolCallIndex: number;
  spec: UDIGrammar;
  interactiveSpec: UDIGrammar;
  userPrompt: string;
  /** Assistant-written title, only present on cards from a session that
   *  predates programmatic titles. Never mutated — it is a provenance record. */
  title?: string;
  /** An explicit user rename. Wins over the built title. */
  userTitle?: string;
  /** Tokenized wording from the visualization template the agent used —
   *  resolved against the live spec on every render (see utils/vizTitle.ts). */
  titleTemplate?: string;
  summaryTemplate?: string;
  uuid: string;
  /** Filters that could not be applied to this visualization — only ever
   *  non-empty for cube sources, which cannot serve every filter shape. See
   *  `buildCubeTransformation`. */
  skippedFilters?: SkippedFilter[];
  /** Present when the agent built this spec from a template (see below). */
  template?: TemplateProvenance;
}

/**
 * How a generated spec came to be: the template and the bindings it was resolved
 * with, plus the parameters the agent will accept a re-binding for.
 *
 * Carrying this is what lets a tweak re-resolve the template instead of rewriting
 * the finished spec — the only approach that stays correct when a binding is
 * referenced from transformations as well as encodings. `toolArgs` is kept
 * current as the user tweaks, so successive changes compose from the last
 * accepted set rather than from the original render.
 */
export interface TemplateProvenance {
  tool: string;
  toolArgs: Record<string, TemplateArgValue>;
  params: TemplateParamDescriptor[];
}

export interface ExtractedSpec {
  spec: object;
  toolCallIndex: number;
  title?: string;
  template?: TemplateProvenance;
  titleTemplate?: string;
  summaryTemplate?: string;
  /** Key of the open chart this one replaces (the agent's `meta.replaces`). */
  replaces?: string;
}

export interface DashboardLayout {
  items: Layout;
}

/**
 * v1 layout shape — kept exported as a type so the serialization parser can
 * validate legacy session-export files and migrate them via `repackRowMajor`.
 */
export interface DashboardLayoutV1 {
  columns: Array<{ id: string; cardKeys: string[]; cardSizes: Record<string, number> }>;
  columnSizes: Record<string, number>;
}

export interface DashboardExportVisualization {
  key: string;
  uuid: string;
  index: number;
  toolCallIndex: number;
  userPrompt: string;
  title?: string;
  userTitle?: string;
  titleTemplate?: string;
  summaryTemplate?: string;
  spec: UDIGrammar;
  /** Kept so a restored dashboard is as tweakable as a live one. */
  template?: TemplateProvenance;
  /** Categories drawn largest total first. Written only when set. */
  sortByTotal?: boolean;
  /** On a closed chart the user closed: where and when. */
  closed?: CloseNote;
}

/**
 * A plugin view on the grid: opened by the agent's call to one of its tools
 * (full width), or by another plugin card (`openCard`: chart-sized, titled).
 */
export interface PluginCard {
  tool: string;
  args: Record<string, unknown>;
  /** The card's title, instead of the plugin's label. */
  title?: string;
  /** `chart`: a chart's size rather than the full width. */
  size?: 'chart';
}

export interface DashboardExport {
  visualizations: DashboardExportVisualization[];
  /** Plugin views on the grid, keyed like charts. Older exports omit it. */
  pluginCards?: (PluginCard & { key: string })[];
  layout: DashboardLayout;
  /** Charts the user closed, still restorable from the memory bank. Without
   *  them an import re-adds every chart its messages hold. Older exports
   *  omit it. */
  removedVisualizations?: DashboardExportVisualization[];
}

/** A cross-panel jump request: which vizKey to reveal, plus a bumped nonce so
 *  repeat requests for the same target still fire. */
export interface JumpRequest {
  key: string;
  nonce: number;
}

export interface DashboardState {
  activeVisualizations: Map<string, ActiveVisualization>;
  /** Plugin views on the grid, sharing the layout with the charts. */
  pluginCards: Map<string, PluginCard>;
  layout: DashboardLayout;
  gridCols: number;
  /** Whether the column count still follows the container width. Cleared once
   *  something chooses it — the grid settings, or an imported session's `grid`
   *  — so the grid's fit-on-mount cannot override that choice. */
  gridColsAuto: boolean;
  gridRowHeight: number;
  containerWidth: number;
  filterAllNullValues: boolean;
  tableViewKeys: Set<string>;
  /** Cards whose categories are drawn largest total first (see
   *  `sortCategoriesByTotal`). Kept here rather than on the card so a session
   *  export carries it. */
  sortedByTotalKeys: Set<string>;
  // Linked-hover state, one field per direction so each stays unambiguous:
  // `hoveredVisualizationIndex` = the hovered card's vizKey (drives the chat
  // message + matching accordion-item highlight); `hoveredMessageVizKey` = the
  // vizKey the chat is pointing at — a single-viz message's card, or a specific
  // accordion item in a multi-viz message — drives that card's highlight.
  // Hover only highlights; scrolling is an explicit jump (below).
  hoveredVisualizationIndex: string | null;
  hoveredMessageVizKey: string | null;
  // Explicit cross-panel "jump to" requests, raised by the jump buttons on a
  // dashboard card's toolbar and a chat message. `jumpToVisualization` asks the
  // card with that vizKey to scroll itself into view; `jumpToMessage` asks the
  // message that produced that vizKey to do the same. The nonce bumps on every
  // request so pressing the same button twice re-fires on the receiving side.
  jumpToVisualization: JumpRequest | null;
  jumpToMessage: JumpRequest | null;
  vizKey: (messageIndex: number, toolCallIndex: number) => string;
  addActiveVisualization: (
    index: number,
    toolCallIndex: number,
    spec: UDIGrammar,
    userPrompt: string,
    sourceFields: Record<string, string[]> | null,
    title?: string,
    text?: { titleTemplate?: string; summaryTemplate?: string },
    template?: TemplateProvenance,
    cubeMeasureFields?: Record<string, string[]> | null,
  ) => void;
  addActiveVisualizationBatch: (
    items: Array<{
      index: number;
      toolCallIndex: number;
      spec: UDIGrammar;
      userPrompt: string;
      sourceFields: Record<string, string[]> | null;
      title?: string;
      template?: TemplateProvenance;
      titleTemplate?: string;
      summaryTemplate?: string;
      replaces?: string;
    }>,
    dataPackageStore?: StoreApi<DataPackageState>,
    /** Where a replaced chart goes. Without it, nothing is replaced. */
    memoryBankStore?: StoreApi<MemoryBankState>,
  ) => void;
  /** `note` is for a close the user made: it puts a "You closed …" divider
   *  in the chat. */
  closeVisualization: (
    key: string,
    memoryBankStore?: StoreApi<MemoryBankState>,
    note?: CloseNote,
  ) => void;
  restoreFromMemoryBank: (
    key: string,
    memoryBankStore: StoreApi<MemoryBankState>,
    dataPackageStore?: StoreApi<DataPackageState>,
  ) => void;
  isActive: (key: string) => boolean;
  /**
   * Put a plugin view on the grid (no-op if `key` is already there): first,
   * or right after the card keyed `after`.
   */
  addPluginCard: (key: string, card: PluginCard, after?: string) => void;
  /** Replace a plugin card's arguments (no-op if `key` is no plugin card). */
  setPluginCardArgs: (key: string, args: Record<string, unknown>) => void;
  clearAllVisualizations: () => void;
  setFilterAllNullValues: (value: boolean) => void;
  toggleTableView: (key: string) => void;
  isTableView: (key: string) => boolean;
  toggleSortByTotal: (key: string) => void;
  setHoveredVisualizationIndex: (key: string | null) => void;
  isHovered: (key: string) => boolean;
  setHoveredMessageVizKey: (key: string | null) => void;
  requestJumpToVisualization: (key: string) => void;
  requestJumpToMessage: (key: string) => void;
  updateSpecFilters: (
    dataFiltersStore: StoreApi<DataFiltersState>,
    dataPackageStore: StoreApi<DataPackageState>,
  ) => void;
  getNamedFilters: (
    filterIdList: string[],
    currentSourceName: string,
    dataFiltersStore: StoreApi<DataFiltersState>,
    dataPackageStore: StoreApi<DataPackageState>,
    /** Every entity the spec reads; defaults to just `currentSourceName`. */
    specSourceNames?: string[],
    /**
     * Treat every filter as scoped to this subject entity (`match: 'any'`,
     * or the filter's own match when it is already scoped to it), so the
     * tables keep every row of each subject a filter admits. A plugin's
     * `query` reads whole timelines this way.
     */
    liftTo?: string,
  ) => object[];
  getFilterIds: (
    dataFiltersStore: StoreApi<DataFiltersState>,
    dataPackageStore: StoreApi<DataPackageState>,
  ) => string[];
  /** Each active selection reduced to `{ id, sourceName, fields }`. Cube
   *  filtering needs to know WHICH fields a selection constrains — that
   *  decides the marginal a visualization must expand to. */
  getActiveFilters: (
    filterIdList: string[],
    dataFiltersStore: StoreApi<DataFiltersState>,
    dataPackageStore: StoreApi<DataPackageState>,
  ) => ActiveFilter[];
  updateActiveVisualizationSpec: (
    key: string,
    newSpec: UDIGrammar,
    sourceFields: Record<string, string[]> | null,
    cubeMeasureFields?: Record<string, string[]> | null,
  ) => void;
  applyTemplateRebind: (
    key: string,
    newSpec: UDIGrammar,
    toolArgs: Record<string, TemplateArgValue>,
    params: TemplateParamDescriptor[] | undefined,
    sourceFields: Record<string, string[]> | null,
    cubeMeasureFields?: Record<string, string[]> | null,
  ) => void;
  clearTemplateProvenance: (key: string) => void;
  /** Rename a card. An empty/whitespace title clears the rename, handing the
   *  displayed title back to the built title. */
  setVisualizationTitle: (key: string, title: string) => void;
  setLayoutItems: (items: Layout) => void;
  setGridCols: (cols: number) => void;
  /** Derive the column count from the grid's width, unless it was chosen. */
  fitGridColsToWidth: (px: number) => void;
  setGridRowHeight: (px: number) => void;
  setContainerWidth: (px: number) => void;
  repackLayout: (dataPackageStore?: StoreApi<DataPackageState>) => void;
  resetLayout: (dataPackageStore?: StoreApi<DataPackageState>) => void;
  /** With the memory bank, the closed charts come along as `removedVisualizations`. */
  exportDashboard: (memoryBankStore?: StoreApi<MemoryBankState>) => DashboardExport;
  /** With the memory bank, it is replaced by the payload's closed charts. */
  importDashboard: (
    payload: DashboardExport,
    sourceFields: Record<string, string[]> | null,
    cubeMeasureFields?: Record<string, string[]> | null,
    memoryBankStore?: StoreApi<MemoryBankState>,
  ) => void;
}

let counter = 0;

function generateId(): string {
  return `udi_${Date.now()}_${++counter}`;
}

function structuredClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

function emptyLayout(): DashboardLayout {
  return { items: [] };
}

function newDefaultItem(key: string): LayoutItem {
  return {
    i: key,
    x: 0,
    y: 0,
    w: DEFAULT_CARD_W,
    h: DEFAULT_CARD_H,
    minW: MIN_CARD_W,
    minH: MIN_CARD_H,
  };
}

/** Rows a plugin view gets: most of a screen. */
// ponytail: one fixed height; let a plugin declare its own if one needs it
const PLUGIN_CARD_H = 14;

/** A plugin view spans the grid (its views need more room than a chart), unless chart-sized. */
function pluginItem(key: string, cols: number, card: PluginCard): LayoutItem {
  if (card.size === 'chart') return newDefaultItem(key);
  return { ...newDefaultItem(key), w: Math.max(cols, MIN_CARD_W), h: PLUGIN_CARD_H };
}

function pruneItems(items: Layout, knownKeys: Set<string>): Layout {
  const seen = new Set<string>();
  const out: LayoutItem[] = [];
  for (const it of items) {
    if (!knownKeys.has(it.i) || seen.has(it.i)) continue;
    seen.add(it.i);
    out.push(it);
  }
  return out;
}

function insertItemRowMajor(
  layout: DashboardLayout,
  item: LayoutItem,
  cols: number,
  after?: string,
): DashboardLayout {
  if (layout.items.some((it) => it.i === item.i)) return layout;
  const items = repackRowMajor(layout.items, item, cols, after);
  return { items };
}

/** Pick the `name` off either a single source or the first of an array. */
function getSpecSourceName(spec: UDIGrammar): string | undefined {
  const src = spec.source as SpecSourceLike | SpecSourceLike[] | undefined;
  if (!src) return undefined;
  return Array.isArray(src) ? src[0]?.name : src.name;
}

/** Every entity a spec reads, not just the one it is nominally "about". */
function getSpecSourceNames(spec: UDIGrammar): string[] {
  const src = spec.source as SpecSourceLike | SpecSourceLike[] | undefined;
  if (!src) return [];
  const list = Array.isArray(src) ? src : [src];
  return list.map((s) => s?.name).filter((n): n is string => typeof n === 'string');
}

// Minimal shapes the spec-walking code relies on. The canonical UDIGrammar
// tree is a discriminated union of mark-specific layer types; these aliases
// model only the fields this file reads/writes without losing type safety.
interface SpecMappingLike {
  field: string;
  title?: string;
  type?: string;
  encoding?: string;
}

interface SpecRepresentationLike {
  mark?: string;
  mapping?: SpecMappingLike | SpecMappingLike[];
  select?: unknown;
}

interface SpecSourceLike {
  name?: string;
}

interface InteractiveSpec extends UDIGrammar {
  config?: {
    hideActions?: boolean;
  };
}

export function injectInteractivity(
  spec: UDIGrammar,
  id: string,
  sourceFields: Record<string, string[]> | null,
  /** Entity → pre-aggregated measure columns, for cube sources. */
  cubeMeasureFields?: Record<string, string[]> | null,
): InteractiveSpec {
  const sourceData = Array.isArray(spec.source)
    ? (spec.source as SpecSourceLike[])
    : [spec.source as SpecSourceLike];
  const sourceName = sourceData[0]?.name ?? 'unknown_source';
  const interactiveSpec: InteractiveSpec = structuredClone(spec);
  let firstRepresentation = interactiveSpec.representation as
    SpecRepresentationLike | SpecRepresentationLike[] | undefined;
  if (Array.isArray(firstRepresentation)) {
    firstRepresentation = firstRepresentation[0];
  }
  if (!firstRepresentation) return interactiveSpec;
  if (firstRepresentation.mark === 'row') return interactiveSpec;

  const rawMapping = firstRepresentation.mapping;
  const mappingList: SpecMappingLike[] = Array.isArray(rawMapping)
    ? rawMapping
    : rawMapping
      ? [rawMapping]
      : [];

  // A pre-aggregated measure is a computed value, not something a user can
  // select on — brushing "count between 40 and 60" filters nothing meaningful,
  // and the cube pipeline would skip it as a non-dimension anyway.
  //
  // Row-level charts never hit this because their count column is created by
  // the rollup and so isn't in `sourceFields` — resolveField already returns
  // null for it, which is why a row-level bar chart falls through to
  // click-to-filter. A cube's measure IS a real source column, so without
  // this it would resolve, claim the y encoding as an interval brush, and
  // leave the chart with nothing to click.
  const measures = cubeMeasureFields?.[sourceName] ?? [];

  const resolveField = (mapping: SpecMappingLike): string | null => {
    if (measures.includes(mapping.field)) return null;
    const fields = sourceFields?.[sourceName];
    if (!fields) return mapping.field;
    if (fields.includes(mapping.field)) return mapping.field;
    if (mapping.title && fields.includes(mapping.title)) return mapping.title;
    return null;
  };

  const intervalDimensions = mappingList.filter(
    (mapping) =>
      mapping.type === 'quantitative' &&
      (mapping.encoding === 'x' || mapping.encoding === 'y') &&
      resolveField(mapping) !== null,
  );

  const intervalSelectionOn = intervalDimensions
    .map((m) => m.encoding ?? '')
    .sort()
    .join('');

  const intervalFields = intervalDimensions
    .sort((a, b) => (a.encoding ?? '').localeCompare(b.encoding ?? ''))
    .map((m) => resolveField(m))
    .filter((f): f is string => f !== null);

  if (intervalSelectionOn.length > 0) {
    firstRepresentation.select = {
      name: id,
      source: sourceName,
      how: { type: 'interval', on: intervalSelectionOn, field: intervalFields },
    };
  } else {
    const categoricalDimensions = mappingList.filter(
      (mapping) =>
        mapping.type !== 'quantitative' &&
        (mapping.encoding === 'x' || mapping.encoding === 'y' || mapping.encoding === 'color') &&
        resolveField(mapping) !== null,
    );
    firstRepresentation.select = {
      name: id,
      source: sourceName,
      how: { type: 'point' },
      fields: categoricalDimensions.map((m) => resolveField(m)!),
    };
  }

  interactiveSpec.config = { hideActions: true };
  return interactiveSpec;
}

/**
 * Fields that **every** layer encodes.
 *
 * Used to drop rows with missing values. The filters apply to the one dataset all
 * layers share, so a field only qualifies if no layer could draw the row anyway.
 * A layered spec routinely nulls a field out on purpose — that is how an
 * annotation layer picks the rows it marks — and filtering on a field encoded by
 * only some layers would delete those rows from the layers that do want them,
 * taking the data with it. Vega-Lite already drops invalid values per layer, so
 * what this pass skips is still handled downstream.
 *
 * For a single-layer spec (the common case) this is every encoded field.
 */
function getFieldsInEveryLayer(spec: UDIGrammar): string[] {
  if (!spec.representation) return [];
  const representations = Array.isArray(spec.representation)
    ? (spec.representation as SpecRepresentationLike[])
    : [spec.representation as SpecRepresentationLike];

  const perLayer: Set<string>[] = representations.map((representation) => {
    const rawMapping = representation.mapping;
    const mappings: SpecMappingLike[] = Array.isArray(rawMapping)
      ? rawMapping
      : rawMapping
        ? [rawMapping]
        : [];
    const fields = new Set<string>();
    for (const mapping of mappings) {
      if (mapping && 'field' in mapping && mapping.field) {
        fields.add(mapping.field);
      }
    }
    return fields;
  });

  const [first, ...rest] = perLayer;
  if (!first) return [];
  return [...first].filter((field) => rest.every((layer) => layer.has(field)));
}

/**
 * The state change for switching to `cols` columns, or null if it is already
 * the count. Items are re-packed in row-major reading order so cards with
 * x+w > cols don't overflow the grid; the layout reference is kept when the
 * repack moves nothing, so RGL sees no new prop.
 */
function withGridCols(
  state: DashboardState,
  cols: number,
): (Pick<DashboardState, 'gridCols'> & Partial<Pick<DashboardState, 'layout'>>) | null {
  const safe = clampGridCols(cols);
  if (state.gridCols === safe) return null;
  const sorted = [...state.layout.items].sort((a, b) => (a.y === b.y ? a.x - b.x : a.y - b.y));
  const repacked = packAllRowMajor(sorted, safe);
  if (layoutItemsEqual(state.layout.items, repacked)) return { gridCols: safe };
  return { gridCols: safe, layout: { items: repacked } };
}

/**
 * Every selection that is a filter: the column and host filters the package
 * admits, plus the selections links mirror them onto (`linkedSelections`).
 * Mirrors with nothing to carry are left out — the charts are still sent them
 * as null, but a null filter has no place in a pipeline.
 */
function filterSelections(
  dataFiltersStore: StoreApi<DataFiltersState>,
  dataPackageStore: StoreApi<DataPackageState>,
): DataSelections {
  const dpState = dataPackageStore.getState();
  const dfState = dataFiltersStore.getState();
  const valid = dfState.getValidDataSelections({
    isValidIntervalFilter: dpState.isValidIntervalFilter,
    isValidPointFilter: dpState.isValidPointFilter,
  });
  const mirrors = Object.entries(
    linkedSelections(valid, dpState.dimensionLinks, dfState.filterScopes),
  ).filter(([, s]) => s.selection != null);
  return { ...valid, ...Object.fromEntries(mirrors) };
}

export function createDashboardStore() {
  return createStore<DashboardState>()((set, get) => ({
    activeVisualizations: new Map(),
    pluginCards: new Map(),
    layout: emptyLayout(),
    gridCols: DEFAULT_GRID_COLS,
    gridColsAuto: true,
    gridRowHeight: DEFAULT_GRID_ROW_HEIGHT_PX,
    containerWidth: 0,
    filterAllNullValues: true,
    tableViewKeys: new Set(),
    sortedByTotalKeys: new Set(),
    hoveredVisualizationIndex: null,
    hoveredMessageVizKey: null,
    jumpToVisualization: null,
    jumpToMessage: null,

    vizKey: (messageIndex, toolCallIndex) => `${messageIndex}-${toolCallIndex}`,

    addActiveVisualization: (
      index,
      toolCallIndex,
      spec,
      userPrompt,
      sourceFields,
      title,
      text,
      template,
      cubeMeasureFields,
    ) => {
      const uuid = generateId();
      const interactiveSpec = injectInteractivity(spec, uuid, sourceFields, cubeMeasureFields);
      const key = get().vizKey(index, toolCallIndex);
      set((state) => {
        const next = new Map(state.activeVisualizations);
        next.set(key, {
          index,
          toolCallIndex,
          spec,
          interactiveSpec,
          userPrompt,
          title,
          ...text,
          uuid,
          template,
        });
        return {
          activeVisualizations: next,
          layout: insertItemRowMajor(state.layout, newDefaultItem(key), state.gridCols),
        };
      });
    },

    addActiveVisualizationBatch: (items, dataPackageStore, memoryBankStore) => {
      if (items.length === 0) return;
      // Charts replaced by new ones, closed into the memory bank once the
      // dashboard is updated.
      const replaced: [string, ActiveVisualization][] = [];
      set((state) => {
        const next = new Map(state.activeVisualizations);
        const newItems: LayoutItem[] = [];
        // A replaced chart's key → the new chart's item, which takes its place.
        const replacements = new Map<string, LayoutItem>();
        // Domain lookup is only available when the caller passes the
        // dataPackageStore (UDIChat does; tests typically don't). Without
        // it we just keep DEFAULT_CARD_H. With it, computeInitialCardHeight
        // returns a row count sized to fit categorical Y mappings, so a
        // "donors by race" chart lands tall enough to show every category
        // instead of cramped at the default height.
        const dp = dataPackageStore?.getState();
        const cubeMeasureFields = dp?.cubeMeasureFields;
        for (const {
          index,
          toolCallIndex,
          spec,
          userPrompt,
          sourceFields,
          title,
          template,
          titleTemplate,
          summaryTemplate,
          replaces,
        } of items) {
          const uuid = generateId();
          const interactiveSpec = injectInteractivity(spec, uuid, sourceFields, cubeMeasureFields);
          const key = `${index}-${toolCallIndex}`;
          if (state.activeVisualizations.has(key)) continue;
          next.set(key, {
            index,
            toolCallIndex,
            spec,
            interactiveSpec,
            userPrompt,
            title,
            titleTemplate,
            summaryTemplate,
            uuid,
            template,
          });
          const h = dp ? computeInitialCardHeight(spec, dp, state.gridRowHeight) : DEFAULT_CARD_H;
          const item = { ...newDefaultItem(key), h };
          // Only a chart open before this batch can be replaced. One that is
          // closed already, or replaced by another new chart, has no place to
          // give, and the new chart is added like any other. This only runs on
          // a chart's first add, so replaying a transcript never moves anything.
          const old =
            replaces && memoryBankStore ? state.activeVisualizations.get(replaces) : undefined;
          const oldItem = old && state.layout.items.find((it) => it.i === replaces);
          if (replaces && old && oldItem && !replacements.has(replaces)) {
            next.delete(replaces);
            replaced.push([replaces, old]);
            replacements.set(replaces, { ...item, w: oldItem.w });
          } else {
            newItems.push(item);
          }
        }
        if (newItems.length === 0 && replacements.size === 0) return { activeVisualizations: next };
        // Single repack: prepend the whole batch (in arrival order) ahead of
        // existing items sorted row-major. This distributes the batch across
        // the available columns left-to-right, then wraps — e.g. with 3 cols
        // and 4 new items, col0 gets 2 (item0 + item3 wrap), cols 1+2 get 1.
        // A replacement instead takes the replaced chart's slot in that order.
        const newKeys = new Set([...newItems, ...replacements.values()].map((it) => it.i));
        const existingOrdered = sortRowMajor(
          state.layout.items.filter((it) => !newKeys.has(it.i)),
        ).map((it) => replacements.get(it.i) ?? it);
        // A new chart far taller than the cards it would join (a 198-category
        // bar) gets a row of its own rather than stretching theirs.
        const combined = widenTallItems([...newItems, ...existingOrdered], state.gridCols, newKeys);
        return {
          activeVisualizations: next,
          layout: { items: packAllRowMajor(combined, state.gridCols) },
        };
      });
      for (const [key, viz] of replaced) memoryBankStore?.getState().addToMemoryBank(key, viz);
    },

    closeVisualization: (key, memoryBankStore, note) => {
      const viz = get().activeVisualizations.get(key);
      if (viz && memoryBankStore) {
        memoryBankStore.getState().addToMemoryBank(key, viz, note);
      }
      set((state) => {
        const next = new Map(state.activeVisualizations);
        next.delete(key);
        // A plugin view just goes: it has no place in the memory bank.
        const plugins = new Map(state.pluginCards);
        plugins.delete(key);
        // Re-pack so the removed card leaves no gap: later cards pull up/left to
        // fill it, keeping the grid a contiguous ordered list.
        const remaining = state.layout.items.filter((it) => it.i !== key);
        return {
          activeVisualizations: next,
          pluginCards: plugins,
          layout: { items: packRowMajor(remaining, state.gridCols) },
        };
      });
    },

    restoreFromMemoryBank: (key, memoryBankStore, dataPackageStore) => {
      const viz = memoryBankStore.getState().closedVisualizations.get(key);
      if (!viz) return;
      set((state) => {
        const next = new Map(state.activeVisualizations);
        next.set(key, viz);
        // Recompute height when restoring — closing a card discards its
        // last resized height, so we'd otherwise drop back to
        // DEFAULT_CARD_H on restore. Re-running the category-aware
        // estimator means a "donor by organ" chart comes back tall
        // enough for all 15 organs just like its initial add did.
        const dp = dataPackageStore?.getState();
        const h = dp ? computeInitialCardHeight(viz.spec, dp, state.gridRowHeight) : DEFAULT_CARD_H;
        const item = { ...newDefaultItem(key), h };
        return {
          activeVisualizations: next,
          layout: insertItemRowMajor(state.layout, item, state.gridCols),
        };
      });
      memoryBankStore.getState().removeFromMemoryBank(key);
    },

    isActive: (key) => get().activeVisualizations.has(key),

    addPluginCard: (key, card, after) =>
      set((state) => {
        if (state.pluginCards.has(key)) return state;
        // First, like a new chart, or after the card that opened it.
        return {
          pluginCards: new Map(state.pluginCards).set(key, card),
          layout: insertItemRowMajor(
            state.layout,
            pluginItem(key, state.gridCols, card),
            state.gridCols,
            after,
          ),
        };
      }),

    setPluginCardArgs: (key, args) =>
      set((state) => {
        const card = state.pluginCards.get(key);
        if (!card) return state;
        return { pluginCards: new Map(state.pluginCards).set(key, { ...card, args }) };
      }),

    clearAllVisualizations: () =>
      set({
        activeVisualizations: new Map(),
        pluginCards: new Map(),
        tableViewKeys: new Set(),
        sortedByTotalKeys: new Set(),
        layout: emptyLayout(),
      }),

    setFilterAllNullValues: (value) => set({ filterAllNullValues: value }),

    toggleTableView: (key) => {
      set((state) => {
        const next = new Set(state.tableViewKeys);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return { tableViewKeys: next };
      });
    },

    isTableView: (key) => get().tableViewKeys.has(key),

    toggleSortByTotal: (key) => {
      set((state) => {
        const next = new Set(state.sortedByTotalKeys);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return { sortedByTotalKeys: next };
      });
    },

    setHoveredVisualizationIndex: (key) => set({ hoveredVisualizationIndex: key }),

    isHovered: (key) => get().hoveredVisualizationIndex === key,

    setHoveredMessageVizKey: (key) => set({ hoveredMessageVizKey: key }),

    requestJumpToVisualization: (key) =>
      set((s) => ({
        jumpToVisualization: { key, nonce: (s.jumpToVisualization?.nonce ?? 0) + 1 },
      })),

    requestJumpToMessage: (key) =>
      set((s) => ({ jumpToMessage: { key, nonce: (s.jumpToMessage?.nonce ?? 0) + 1 } })),

    // The column and host filters the package admits. A chart's own selection
    // is not a filter: its click or brush is written into the column filters
    // on its fields.
    getFilterIds: (dataFiltersStore, dataPackageStore) => {
      return Object.keys(filterSelections(dataFiltersStore, dataPackageStore)).sort();
    },

    getActiveFilters: (filterIdList, dataFiltersStore, dataPackageStore) => {
      // Every filter — chat, host, or a chart's click or brush — lives in
      // `dataSelections` and names the entity it constrains.
      const validSelections = filterSelections(dataFiltersStore, dataPackageStore);
      const linked = linkedEntitiesByColumn(dataPackageStore.getState().dimensionLinks);
      const scopes = dataFiltersStore.getState().filterScopes;
      const result: ActiveFilter[] = [];
      for (const id of filterIdList) {
        const selection = validSelections[id];
        if (!selection?.selection) continue;
        // A point selection with every value unchecked constrains nothing —
        // it must not widen the marginal a visualization reads.
        const fields = Object.entries(selection.selection)
          .filter(([, value]) => !(Array.isArray(value) && value.length === 0))
          .map(([field]) => field);
        if (fields.length === 0) continue;
        const sourceName = selection.dataSourceKey;
        if (!sourceName) continue;
        const linkedTo = Object.fromEntries(
          fields.flatMap((f) => {
            const entities = linked.get(`${sourceName}.${f}`);
            return entities ? [[f, entities]] : [];
          }),
        );
        // A subject-scoped filter is not mirrored, so no cube receives it.
        result.push(
          isSubjectScoped(scopes, id)
            ? { id, sourceName, fields, subjectScoped: true }
            : { id, sourceName, fields, linkedTo },
        );
      }
      return result;
    },

    getNamedFilters: (
      filterIdList,
      currentSourceName,
      dataFiltersStore,
      dataPackageStore,
      specSourceNames = [currentSourceName],
      liftTo,
    ) => {
      const dpState = dataPackageStore.getState();
      const dfState = dataFiltersStore.getState();
      const validSelections = filterSelections(dataFiltersStore, dataPackageStore);

      const getSourceName = (id: string) => validSelections[id]?.dataSourceKey ?? null;

      // Every entity the spec reads gets restricted. Aiming a selection at one
      // table cannot be right, because two different things have to happen and
      // each only works on a particular table:
      //
      //   - the selection's own predicate (`protocol === 'X'`) can only be
      //     applied to the table the selection lives on. An *inner* join needs
      //     it, or the join re-admits every other row the surviving subjects
      //     have — filtering to one therapy protocol left seven curves.
      //   - the entity restriction can only reach the other tables through
      //     their FK path. A *left* join needs it, because the right-hand table
      //     cannot remove a left-hand row: filtering the censoring table of a
      //     survival curve dropped the censor ticks and left the curve itself
      //     untouched.
      //
      // Doing both to every source covers both, with no join-kind analysis.
      // `in`/`out` are explicit on every filter and always name a raw source,
      // so no filter can land on an intermediate table and their order among
      // themselves cannot matter.
      const targets = specSourceNames.length > 0 ? specSourceNames : [currentSourceName];
      const uniqueTargets = Array.from(new Set(targets));

      return filterIdList.flatMap((id: string): object[] => {
        const originSourceName = getSourceName(id);
        if (!originSourceName) return [];
        // A subject-scoped filter reaches every table through the subject's
        // key, its own table included, so that table keeps every row of a
        // matching subject. A table with no key to the subject is left alone.
        const ownScope = dfState.filterScopes[id];
        const scope =
          liftTo && ownScope?.entity !== liftTo
            ? { entity: liftTo, match: 'any' as const }
            : ownScope;
        if (scope) {
          return uniqueTargets.flatMap((target): object[] => {
            const er = dpState.getSubjectRelationship(originSourceName, target, scope.entity);
            if (!er) return [];
            return [
              {
                filter: {
                  name: id,
                  source: originSourceName,
                  entityRelationship: er,
                  match: scope.match,
                },
                in: target,
                out: target,
              },
            ];
          });
        }
        return uniqueTargets.flatMap((target): object[] => {
          if (target === originSourceName) {
            return [{ filter: { name: id }, in: target, out: target }];
          }
          const er: EntityRelationship | null = dpState.getEntityRelationship(
            originSourceName,
            target,
          );
          if (!er) return [];
          return [
            {
              filter: {
                name: id,
                source: originSourceName,
                entityRelationship: er,
              },
              in: target,
              out: target,
            },
          ];
        });
      });
    },

    updateSpecFilters: (dataFiltersStore, dataPackageStore) => {
      const state = get();
      const filterIdList = state.getFilterIds(dataFiltersStore, dataPackageStore);
      const dpState = dataPackageStore.getState();
      const activeFilters = state.getActiveFilters(
        filterIdList,
        dataFiltersStore,
        dataPackageStore,
      );

      let changed = false;
      const next = new Map(state.activeVisualizations);

      for (const [key, viz] of next) {
        const currentSourceName = getSpecSourceName(viz.interactiveSpec);
        const baseSpec = structuredClone(viz.spec) as UDIGrammar;
        // Structured expression AST, not the legacy raw string form — the
        // remote query backend rejects raw Arquero strings by design.
        const nullFilters = state.filterAllNullValues
          ? (getFieldsInEveryLayer(viz.spec).map((field) => ({
              filter: { op: '!=', left: { field }, right: { literal: null } },
            })) as DataTransformation[])
          : [];

        const cube = currentSourceName ? dpState.getCubeInfo(currentSourceName) : null;

        let newTransformation: DataTransformation[];
        let skippedFilters: SkippedFilter[] = [];
        if (cube && currentSourceName) {
          // A cube is read by marginal selection, so a prepended predicate
          // contradicts the marginal the spec already selects. Rewrite the
          // pipeline as expand -> filter -> contract instead.
          const result = buildCubeTransformation({
            spec: baseSpec,
            cube,
            sourceName: currentSourceName,
            filters: activeFilters,
            measureOp: (measure) => dpState.getCubeMeasureOp(currentSourceName, measure),
            nullFilters,
          });
          newTransformation = result.transformation;
          skippedFilters = result.skipped;
        } else {
          // Every filter applies to every chart, including the one whose click
          // or brush set it, so the source chart also filters its own data.
          // Re-render side effects of that are handled upstream:
          //   - deep-clone of props.spec in UDIVis.vue render() prevents spec
          //     mutations from leaking back to React's specKey (no remount)
          //   - save/restore of per-channel signals in VegaLite.vue
          //     updateVegaChart preserves the brush across data updates
          //   - re-clone of parsedSpec at the start of buildVisualization
          //     prevents stale domain mutations from persisting across builds
          const newFilters = state.getNamedFilters(
            filterIdList,
            currentSourceName ?? 'unknown_source',
            dataFiltersStore,
            dataPackageStore,
            getSpecSourceNames(viz.interactiveSpec),
          );
          newTransformation = [
            ...newFilters,
            ...(baseSpec.transformation ?? []),
            ...nullFilters,
          ] as DataTransformation[];
        }

        const skippedChanged =
          JSON.stringify(viz.skippedFilters ?? []) !== JSON.stringify(skippedFilters);
        if (skippedChanged && skippedFilters.length > 0) {
          for (const skip of skippedFilters) {
            console.warn(
              `[udi] filter ${skip.id} (${skip.fields.join(', ')}) not applied to ` +
                `"${viz.title ?? key}": ${skip.reason}`,
            );
          }
        }

        if (
          skippedChanged ||
          JSON.stringify(viz.interactiveSpec.transformation) !== JSON.stringify(newTransformation)
        ) {
          const updatedSpec = structuredClone(viz.interactiveSpec) as UDIGrammar & {
            transformation?: object[];
          };
          updatedSpec.transformation = newTransformation;
          next.set(key, { ...viz, interactiveSpec: updatedSpec, skippedFilters });
          changed = true;
        }
      }

      if (changed) set({ activeVisualizations: next });
    },

    updateActiveVisualizationSpec: (key, newSpec, sourceFields, cubeMeasureFields) => {
      const viz = get().activeVisualizations.get(key);
      if (!viz) return;
      const interactiveSpec = injectInteractivity(
        newSpec,
        viz.uuid,
        sourceFields,
        cubeMeasureFields,
      );
      set((state) => {
        const next = new Map(state.activeVisualizations);
        next.set(key, { ...viz, spec: newSpec, interactiveSpec });
        return { activeVisualizations: next };
      });
    },

    /**
     * Replace a chart with a freshly instantiated one from the same template.
     *
     * Keeps the viz's uuid, so a live brush and every cross-filter keyed on it
     * survive the swap, and merges the accepted bindings so the next tweak builds
     * on this one. `params` comes back from the server and replaces the stored
     * descriptors, which is what makes a template whose parameter set has changed
     * self-correct on first use.
     */
    applyTemplateRebind: (key, newSpec, toolArgs, params, sourceFields, cubeMeasureFields) => {
      const viz = get().activeVisualizations.get(key);
      if (!viz || !viz.template) return;
      const interactiveSpec = injectInteractivity(
        newSpec,
        viz.uuid,
        sourceFields,
        cubeMeasureFields,
      );
      set((state) => {
        const next = new Map(state.activeVisualizations);
        next.set(key, {
          ...viz,
          spec: newSpec,
          interactiveSpec,
          template: {
            tool: viz.template!.tool,
            toolArgs: { ...viz.template!.toolArgs, ...toolArgs },
            params: params ?? viz.template!.params,
          },
        });
        return { activeVisualizations: next };
      });
    },

    /**
     * Forget that a chart came from a template — used when the agent no longer
     * recognises it, so the panel stops offering a control that cannot work.
     */
    clearTemplateProvenance: (key) => {
      const viz = get().activeVisualizations.get(key);
      if (!viz || !viz.template) return;
      set((state) => {
        const next = new Map(state.activeVisualizations);
        const rest = { ...viz };
        delete rest.template;
        next.set(key, rest);
        return { activeVisualizations: next };
      });
    },

    setVisualizationTitle: (key, title) => {
      const viz = get().activeVisualizations.get(key);
      if (!viz) return;
      const trimmed = title.trim();
      const userTitle = trimmed.length > 0 ? trimmed : undefined;
      if (userTitle === viz.userTitle) return;
      set((state) => {
        const next = new Map(state.activeVisualizations);
        next.set(key, { ...viz, userTitle });
        return { activeVisualizations: next };
      });
    },

    setLayoutItems: (items) => {
      const state = get();
      const knownKeys = new Set([
        ...state.activeVisualizations.keys(),
        ...state.pluginCards.keys(),
      ]);

      // RGL emits `onLayoutChange` during drag/resize ticks with its own
      // internal snapshot of the layout. If a new visualization is added
      // mid-interaction (e.g. AI returns a new chart while the user is
      // dragging), RGL's snapshot may not include it — the incoming layout
      // would then be missing that item, and a plain `pruneItems + set`
      // would silently drop it from `layout.items` even though it lives
      // in `activeVisualizations`.
      //
      // Merge instead of replace: walk the existing layout in order,
      // adopting the incoming position for items present in the payload,
      // keeping the prior position for items that are still active but
      // absent. Anything in the incoming layout that isn't in the prior
      // layout (rare — addActiveVisualization* already seeds a position)
      // gets appended.
      const incomingByKey = new Map<string, LayoutItem>();
      for (const it of items) {
        if (knownKeys.has(it.i)) incomingByKey.set(it.i, it);
      }
      const merged: LayoutItem[] = [];
      const handled = new Set<string>();
      for (const stateItem of state.layout.items) {
        if (!knownKeys.has(stateItem.i)) continue;
        merged.push(incomingByKey.get(stateItem.i) ?? stateItem);
        handled.add(stateItem.i);
      }
      for (const it of items) {
        if (knownKeys.has(it.i) && !handled.has(it.i)) merged.push(it);
      }

      // Skip the update if (i, x, y, w, h) for every item matches what's
      // already in the store. Without this guard, RGL's compactor produces
      // a new array reference on every render — and our `set()` would feed
      // a new layout prop back into RGL, which then runs compactor again,
      // fires onLayoutChange again, looping until React aborts with
      // "Maximum update depth exceeded" on viewport resize.
      if (layoutItemsEqual(state.layout.items, merged)) return;
      set({ layout: { items: merged } });
    },

    setGridCols: (cols) => {
      // Marked chosen even when unchanged: an import asking for the default
      // count must still stop the fit-on-mount from replacing it.
      if (get().gridColsAuto) set({ gridColsAuto: false });
      const next = withGridCols(get(), cols);
      if (next) set(next);
    },

    fitGridColsToWidth: (px) => {
      if (!get().gridColsAuto) return;
      const next = withGridCols(get(), gridColsForWidth(px));
      if (next) set(next);
    },

    setGridRowHeight: (px) => {
      const safe = clampGridRowHeight(px);
      if (get().gridRowHeight === safe) return;
      set({ gridRowHeight: safe });
    },

    setContainerWidth: (px) => {
      if (get().containerWidth === px) return;
      set({ containerWidth: px });
    },

    repackLayout: (dataPackageStore) => {
      set((state) => {
        if (state.layout.items.length === 0) return state;
        const cols = state.gridCols;
        const dp = dataPackageStore?.getState();
        const ordered = state.layout.items.map((it) => {
          const plugin = state.pluginCards.get(it.i);
          if (plugin) return pluginItem(it.i, cols, plugin);
          const viz = state.activeVisualizations.get(it.i);
          const h =
            viz && dp
              ? computeInitialCardHeight(viz.spec, dp, state.gridRowHeight)
              : DEFAULT_CARD_H;
          return {
            ...it,
            w: DEFAULT_CARD_W,
            h,
            minW: MIN_CARD_W,
            minH: MIN_CARD_H,
          };
        });
        // Every card is re-sized here as if new, so any of them can need a row
        // of its own.
        const widened = widenTallItems(ordered, cols, new Set(ordered.map((it) => it.i)));
        return { layout: { items: packAllRowMajor(widened, cols) } };
      });
    },

    resetLayout: (dataPackageStore) => {
      // Reset the grid controls to their defaults: column count re-derived from
      // the current view width (same rule the responsive effect uses) and row
      // height back to the default. Then repack the cards against the reset grid.
      set((state) => ({
        gridCols: gridColsForWidth(state.containerWidth),
        gridColsAuto: true,
        gridRowHeight: DEFAULT_GRID_ROW_HEIGHT_PX,
      }));
      get().repackLayout(dataPackageStore);
    },

    exportDashboard: (memoryBankStore) => {
      const state = get();
      const exportOne = (key: string, viz: ActiveVisualization) =>
        exportVisualization(key, viz, state.sortedByTotalKeys.has(key));
      const visualizations = [...state.activeVisualizations].map(([key, viz]) =>
        exportOne(key, viz),
      );
      const bank = memoryBankStore?.getState();
      const closed = bank?.closedVisualizations;
      return {
        visualizations,
        ...(state.pluginCards.size
          ? { pluginCards: [...state.pluginCards].map(([key, card]) => ({ key, ...card })) }
          : {}),
        layout: { items: state.layout.items.map((it) => ({ ...it })) },
        ...(closed
          ? {
              removedVisualizations: [...closed].map(([key, viz]) => {
                const note = bank?.closeNotes[key];
                return { ...exportOne(key, viz), ...(note ? { closed: note } : {}) };
              }),
            }
          : {}),
      };
    },

    importDashboard: (payload, sourceFields, cubeMeasureFields, memoryBankStore) => {
      const restore = (v: DashboardExportVisualization) =>
        importVisualization(v, sourceFields, cubeMeasureFields);
      const next = new Map<string, ActiveVisualization>();
      for (const v of payload.visualizations) next.set(v.key, restore(v));
      const removed = (payload.removedVisualizations ?? []).filter((v) => !next.has(v.key));
      const sortedByTotalKeys = new Set(
        [...payload.visualizations, ...removed].filter((v) => v.sortByTotal).map((v) => v.key),
      );
      if (memoryBankStore) {
        // Replaced, not merged: the previous session's closed charts would
        // otherwise share keys with this one's and keep its charts off the grid.
        const bank = memoryBankStore.getState();
        bank.clearMemoryBank();
        for (const v of removed) bank.addToMemoryBank(v.key, restore(v), v.closed);
      }
      const pluginCards = new Map<string, PluginCard>(
        (payload.pluginCards ?? [])
          .filter((c) => !next.has(c.key))
          .map(({ key, ...card }) => [key, card]),
      );
      const knownKeys = new Set([...next.keys(), ...pluginCards.keys()]);
      const cols = get().gridCols;

      const provided = pruneItems(payload.layout.items, knownKeys);
      const placedKeys = new Set(provided.map((it) => it.i));
      const orphanItems: LayoutItem[] = [];
      for (const k of knownKeys) {
        if (placedKeys.has(k)) continue;
        const plugin = pluginCards.get(k);
        orphanItems.push(plugin ? pluginItem(k, cols, plugin) : newDefaultItem(k));
      }
      // A v1 import (or any single-column export) lands as items all at x=0
      // with w=1 — re-pack against the current viewport so cards spread out
      // horizontally instead of sitting in one tall stack. A user-customized
      // v2 export with intentional positions is preserved verbatim.
      const looksStacked = provided.length > 1 && provided.every((it) => it.x === 0 && it.w <= 1);
      const shouldRepack = orphanItems.length > 0 || looksStacked;
      const combined = [...provided, ...orphanItems];
      const items = shouldRepack ? packAllRowMajor(combined, cols) : combined;
      set({
        activeVisualizations: next,
        pluginCards,
        tableViewKeys: new Set(),
        sortedByTotalKeys,
        layout: { items },
      });
    },
  }));
}

function exportVisualization(
  key: string,
  viz: ActiveVisualization,
  sortByTotal: boolean,
): DashboardExportVisualization {
  return {
    key,
    uuid: viz.uuid,
    index: viz.index,
    toolCallIndex: viz.toolCallIndex,
    userPrompt: viz.userPrompt,
    title: viz.title,
    userTitle: viz.userTitle,
    titleTemplate: viz.titleTemplate,
    summaryTemplate: viz.summaryTemplate,
    spec: structuredClone(viz.spec),
    template: viz.template ? structuredClone(viz.template) : undefined,
    ...(sortByTotal ? { sortByTotal: true } : {}),
  };
}

function importVisualization(
  v: DashboardExportVisualization,
  sourceFields: Record<string, string[]> | null,
  cubeMeasureFields?: Record<string, string[]> | null,
): ActiveVisualization {
  const uuid = v.uuid || generateId();
  return {
    index: v.index,
    toolCallIndex: v.toolCallIndex,
    spec: v.spec,
    interactiveSpec: injectInteractivity(v.spec, uuid, sourceFields, cubeMeasureFields),
    userPrompt: v.userPrompt,
    title: v.title,
    userTitle: v.userTitle,
    titleTemplate: v.titleTemplate,
    summaryTemplate: v.summaryTemplate,
    uuid,
    template: v.template,
  };
}

// --- Pure helper functions for spec extraction ---

export function normalizeToolCalls(message: Message) {
  if (!message.tool_calls) return [];
  return message.tool_calls.map((call, index) => {
    // `meta` rides along: it is the only record of which template produced a
    // spec, and the tweak panel needs it to re-bind rather than rewrite.
    const normalized = call.function
      ? {
          name: call.function.name,
          arguments: call.function.arguments,
          meta: call.function.meta,
        }
      : { name: call.name!, arguments: call.arguments!, meta: call.meta };
    return { ...normalized, originalIndex: index };
  });
}

export function parseSpecFromToolCall(toolCall: {
  name: string;
  arguments: Record<string, unknown>;
}): object | null {
  const specString = toolCall.arguments?.spec;
  if (!specString) return null;
  if (typeof specString === 'string') {
    try {
      return JSON.parse(specString);
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Read template provenance off a tool call's `meta`, or nothing if it isn't
 * trustworthy.
 *
 * The agent already withholds `tweakable_params` when the spec it delivered is no
 * longer exactly its template's instantiation (a correction pass replaces it), so
 * this is a shape check on top of that decision — older agents send no `meta` at
 * all, and an imported session can carry anything.
 */
export function parseTemplateProvenance(
  meta: ToolCallMeta | undefined,
): TemplateProvenance | undefined {
  if (!meta) return undefined;
  const { tool_used: tool, tool_args: toolArgs, tweakable_params: params } = meta;
  if (typeof tool !== 'string' || tool.length === 0) return undefined;
  if (!toolArgs || typeof toolArgs !== 'object') return undefined;
  if (!Array.isArray(params) || params.length === 0) return undefined;
  const wellFormed = params.every(
    (p): p is TemplateParamDescriptor =>
      !!p &&
      typeof p === 'object' &&
      typeof p.param === 'string' &&
      typeof p.label === 'string' &&
      // A field binding's value is a column name; a grouping's is the grouping
      // object itself. Requiring a string rejected the whole descriptor list —
      // and with it every control on the card, not just the grouping — the
      // moment the agent actually supplied a grouping. The chart rendered, so
      // the only symptom was a tweak panel that quietly stopped appearing on
      // exactly the charts the grouping widget was built for.
      (typeof p.value === 'string' ||
        (p.kind === 'grouping' && typeof p.value === 'object' && p.value !== null)),
  );
  if (!wellFormed) return undefined;
  return { tool, toolArgs: toolArgs as Record<string, TemplateArgValue>, params };
}

export function extractAllUdiSpecsFromMessage(message: Message): ExtractedSpec[] {
  if (message.role !== 'assistant' || !message.tool_calls?.length) return [];
  const results: ExtractedSpec[] = [];
  for (const call of normalizeToolCalls(message)) {
    if (call.name !== 'RenderVisualization') continue;
    const spec = parseSpecFromToolCall(call);
    if (spec) {
      const str = (v: unknown) => (typeof v === 'string' && v ? v : undefined);
      results.push({
        spec,
        toolCallIndex: call.originalIndex,
        // `title` only appears on messages from sessions that predate
        // programmatic titles; the two templates are what the agent sends now.
        title: str(call.arguments?.title),
        titleTemplate: str(call.arguments?.titleTemplate),
        summaryTemplate: str(call.arguments?.summaryTemplate),
        template: parseTemplateProvenance(call.meta),
        replaces: str(call.meta?.replaces),
      });
    }
  }
  return results;
}
