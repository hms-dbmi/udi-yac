import type { Layout, LayoutItem } from 'react-grid-layout';
import type { StoreApi } from 'zustand';
import type { Message } from '@/types/messages';
import { EMPTY_USAGE, type SessionUsage } from '@/types/usage';
import type {
  DashboardExport,
  DashboardExportVisualization,
  DashboardLayout,
  DashboardState,
} from '../stores/dashboardStore';
import type { DataFiltersState, ExportedFilterState } from '../stores/dataFiltersStore';
import type { MemoryBankState } from '../stores/memoryBankStore';
import type { TabsState } from '../stores/tabsStore';
import { DEFAULT_CARD_H, DEFAULT_CARD_W, MIN_CARD_H, MIN_CARD_W } from './gridDefaults';
import { packAllRowMajor } from './gridPacking';

export const SESSION_EXPORT_VERSION = 1 as const;

export interface SessionExport {
  version: typeof SESSION_EXPORT_VERSION;
  exportedAt: string;
  conversation: {
    messages: Message[];
    /** Accumulated token total. Omitted by exports predating the counter. */
    sessionUsage?: SessionUsage;
  };
  visualizations: DashboardExportVisualization[];
  /** Plugin views on the grid. Older exports omit it. */
  pluginCards?: NonNullable<DashboardExport['pluginCards']>;
  /** Charts the user closed, which go back to the memory bank on import.
   *  Older exports omit it, and an import re-adds every chart in the messages. */
  removedVisualizations?: DashboardExportVisualization[];
  layout: DashboardLayout;
  /** Optional grid configuration (cols + row height). Old exports omit it
   *  and the importer falls back to current defaults. */
  grid?: { cols: number; rowHeight: number };
  /** The chat filters as the user left them. Older exports omit it, and
   *  their filters are rebuilt from the messages alone, row-level unless a
   *  FilterData call said otherwise. */
  filters?: ExportedFilterState;
  /** This tab's name, when it isn't the default. The top level is the first tab. */
  tabName?: string;
  /** The other dashboard tabs, each a session of its own. Older exports, and
   *  older udi-yac versions reading this one, see only the first tab. */
  tabs?: SessionExport[];
  /** Index of the tab that was open: 0 is the top level, 1 is `tabs[0]`. */
  activeTab?: number;
}

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((s) => typeof s === 'string');
}

function parseLayoutItem(raw: unknown, idx: number): ParseResult<LayoutItem> {
  if (!isObject(raw)) return { ok: false, error: `layout.items[${idx}] must be an object` };
  if (typeof raw.i !== 'string')
    return { ok: false, error: `layout.items[${idx}].i must be a string` };
  for (const k of ['x', 'y', 'w', 'h'] as const) {
    if (typeof raw[k] !== 'number' || !Number.isFinite(raw[k] as number))
      return { ok: false, error: `layout.items[${idx}].${k} must be a finite number` };
  }
  const item: LayoutItem = {
    i: raw.i,
    x: Math.max(0, Math.floor(raw.x as number)),
    y: Math.max(0, Math.floor(raw.y as number)),
    w: Math.max(1, Math.floor(raw.w as number)),
    h: Math.max(1, Math.floor(raw.h as number)),
  };
  if (typeof raw.minW === 'number') item.minW = Math.max(1, Math.floor(raw.minW));
  if (typeof raw.minH === 'number') item.minH = Math.max(1, Math.floor(raw.minH));
  if (typeof raw.maxW === 'number') item.maxW = Math.max(1, Math.floor(raw.maxW));
  if (typeof raw.maxH === 'number') item.maxH = Math.max(1, Math.floor(raw.maxH));
  return { ok: true, value: item };
}

function isV1Layout(raw: unknown): raw is { columns: unknown[]; columnSizes?: unknown } {
  return isObject(raw) && Array.isArray(raw.columns);
}

function isV2Layout(raw: unknown): raw is { items: unknown[] } {
  return isObject(raw) && Array.isArray(raw.items);
}

/**
 * Migrate a v1 column-shaped layout into a v2 item array by flattening cards
 * in column-major reading order and row-major repacking with default sizes.
 * v1 had no col-span concept, so each card lands at w=1.
 */
function migrateV1Layout(raw: { columns: unknown[] }): DashboardLayout {
  const orderedKeys: string[] = [];
  const seen = new Set<string>();
  for (const col of raw.columns) {
    if (!isObject(col)) continue;
    if (!isStringArray(col.cardKeys)) continue;
    for (const k of col.cardKeys) {
      if (seen.has(k)) continue;
      seen.add(k);
      orderedKeys.push(k);
    }
  }
  const ordered: LayoutItem[] = orderedKeys.map((k) => ({
    i: k,
    x: 0,
    y: 0,
    w: DEFAULT_CARD_W,
    h: DEFAULT_CARD_H,
    minW: MIN_CARD_W,
    minH: MIN_CARD_H,
  }));
  return { items: packAllRowMajor(ordered, 1) };
}

function parseLayout(raw: unknown): ParseResult<DashboardLayout> {
  if (isV2Layout(raw)) {
    const items: LayoutItem[] = [];
    for (let i = 0; i < raw.items.length; i++) {
      const r = parseLayoutItem(raw.items[i], i);
      if (!r.ok) return r;
      items.push(r.value);
    }
    return { ok: true, value: { items } };
  }
  if (isV1Layout(raw)) {
    return { ok: true, value: migrateV1Layout(raw) };
  }
  return { ok: false, error: 'layout must contain an `items` array or v1 `columns` array' };
}

/**
 * Template provenance is optional and additive: a chart without it is simply not
 * re-bindable, so a malformed one degrades to `undefined` rather than failing the
 * whole import. Kept lenient on purpose — the authority on what a binding means
 * is the agent, which re-validates on every re-bind.
 */
function parseTemplateProvenanceField(raw: unknown): DashboardExportVisualization['template'] {
  if (!isObject(raw)) return undefined;
  if (typeof raw.tool !== 'string' || !raw.tool) return undefined;
  if (!isObject(raw.toolArgs)) return undefined;
  if (!Array.isArray(raw.params) || raw.params.length === 0) return undefined;
  return raw as unknown as DashboardExportVisualization['template'];
}

function parseVisualization(raw: unknown, idx: number): ParseResult<DashboardExportVisualization> {
  if (!isObject(raw)) return { ok: false, error: `visualizations[${idx}] must be an object` };
  if (typeof raw.key !== 'string')
    return { ok: false, error: `visualizations[${idx}].key must be a string` };
  if (typeof raw.uuid !== 'string')
    return { ok: false, error: `visualizations[${idx}].uuid must be a string` };
  if (typeof raw.index !== 'number')
    return { ok: false, error: `visualizations[${idx}].index must be a number` };
  if (typeof raw.toolCallIndex !== 'number')
    return { ok: false, error: `visualizations[${idx}].toolCallIndex must be a number` };
  if (typeof raw.userPrompt !== 'string')
    return { ok: false, error: `visualizations[${idx}].userPrompt must be a string` };
  if (!isObject(raw.spec))
    return { ok: false, error: `visualizations[${idx}].spec must be an object` };
  // All four are optional: `title` is an assistant-written title from an older
  // session, `userTitle` an explicit rename, and the two templates the wording
  // from the visualization template the agent used. Older exports carry fewer.
  const str = (v: unknown) => (typeof v === 'string' ? v : undefined);
  return {
    ok: true,
    value: {
      key: raw.key,
      uuid: raw.uuid,
      index: raw.index,
      toolCallIndex: raw.toolCallIndex,
      userPrompt: raw.userPrompt,
      title: str(raw.title),
      userTitle: str(raw.userTitle),
      titleTemplate: str(raw.titleTemplate),
      summaryTemplate: str(raw.summaryTemplate),
      spec: raw.spec as unknown as DashboardExportVisualization['spec'],
      template: parseTemplateProvenanceField(raw.template),
      ...(raw.sortByTotal === true ? { sortByTotal: true } : {}),
      // Lenient: a malformed note only loses the chat's divider.
      ...(isObject(raw.closed) &&
      typeof raw.closed.at === 'number' &&
      typeof raw.closed.time === 'number'
        ? { closed: { at: raw.closed.at, time: raw.closed.time } }
        : {}),
    },
  };
}

function parseMessages(raw: unknown): ParseResult<Message[]> {
  if (!Array.isArray(raw)) return { ok: false, error: 'conversation.messages must be an array' };
  for (let i = 0; i < raw.length; i++) {
    const m = raw[i];
    if (!isObject(m)) return { ok: false, error: `conversation.messages[${i}] must be an object` };
    if (m.role !== 'user' && m.role !== 'assistant' && m.role !== 'system')
      return { ok: false, error: `conversation.messages[${i}].role is invalid` };
    if (typeof m.content !== 'string')
      return { ok: false, error: `conversation.messages[${i}].content must be a string` };
  }
  return { ok: true, value: raw as Message[] };
}

/** Lenient parse: missing/invalid usage degrades to zeros rather than failing
 *  the whole import. Old exports (no counter) land on `EMPTY_USAGE`. */
function parseSessionUsage(raw: unknown): SessionUsage {
  if (!isObject(raw)) return EMPTY_USAGE;
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  return {
    promptTokens: n(raw.promptTokens),
    completionTokens: n(raw.completionTokens),
    totalTokens: n(raw.totalTokens),
    cachedPromptTokens: n(raw.cachedPromptTokens),
    cacheWriteTokens: n(raw.cacheWriteTokens),
    reasoningTokens: n(raw.reasoningTokens),
    requests: n(raw.requests),
    lastModel: typeof raw.lastModel === 'string' ? raw.lastModel : undefined,
  };
}

const SCOPE_MATCHES = new Set(['any', 'all', 'none']);

/** Lenient: an entry that isn't a well-formed selection or scope is dropped,
 *  and that filter falls back to what its messages say. */
function parseSelections(raw: unknown): ExportedFilterState['selections'] {
  const selections: ExportedFilterState['selections'] = {};
  for (const [id, sel] of Object.entries(isObject(raw) ? raw : {})) {
    if (
      isObject(sel) &&
      typeof sel.dataSourceKey === 'string' &&
      (sel.type === 'point' || sel.type === 'interval') &&
      (sel.selection === null || isObject(sel.selection))
    ) {
      selections[id] = sel as unknown as ExportedFilterState['selections'][string];
    }
  }
  return selections;
}

function parseFilterState(raw: unknown): ExportedFilterState | undefined {
  if (!isObject(raw)) return undefined;
  const selections = parseSelections(raw.selections);
  const scopes: ExportedFilterState['scopes'] = {};
  for (const [id, scope] of Object.entries(isObject(raw.scopes) ? raw.scopes : {})) {
    if (
      isObject(scope) &&
      typeof scope.entity === 'string' &&
      SCOPE_MATCHES.has(scope.match as string)
    ) {
      scopes[id] = { entity: scope.entity, match: scope.match as 'any' | 'all' | 'none' };
    }
  }
  const removed = isStringArray(raw.removed) ? raw.removed : [];
  const origins: ExportedFilterState['origins'] = {};
  for (const [id, origin] of Object.entries(isObject(raw.origins) ? raw.origins : {})) {
    if (origin === 'chat' || origin === 'chart' || origin === 'plugin') origins[id] = origin;
  }
  const anchors: ExportedFilterState['anchors'] = {};
  for (const [id, at] of Object.entries(isObject(raw.anchors) ? raw.anchors : {})) {
    if (typeof at === 'number' && Number.isFinite(at)) anchors[id] = at;
  }
  return { selections, scopes, removed, origins, anchors, agent: parseSelections(raw.agent) };
}

export function parseSessionExport(raw: unknown): ParseResult<SessionExport> {
  if (!isObject(raw)) return { ok: false, error: 'Expected a JSON object at the top level' };
  if (raw.version !== SESSION_EXPORT_VERSION)
    return {
      ok: false,
      error: `Unsupported version ${String(raw.version)} (expected ${SESSION_EXPORT_VERSION})`,
    };
  const exportedAt = typeof raw.exportedAt === 'string' ? raw.exportedAt : new Date().toISOString();
  if (!isObject(raw.conversation)) return { ok: false, error: 'conversation must be an object' };
  const messagesResult = parseMessages(raw.conversation.messages);
  if (!messagesResult.ok) return messagesResult;
  if (!Array.isArray(raw.visualizations))
    return { ok: false, error: 'visualizations must be an array' };
  const visualizations: DashboardExportVisualization[] = [];
  for (let i = 0; i < raw.visualizations.length; i++) {
    const r = parseVisualization(raw.visualizations[i], i);
    if (!r.ok) return r;
    visualizations.push(r.value);
  }
  // Lenient: a closed chart that does not parse is dropped, and the import
  // re-adds it from the messages as it did before closed charts were exported.
  const removedVisualizations = Array.isArray(raw.removedVisualizations)
    ? raw.removedVisualizations
        .map((v, i) => parseVisualization(v, i))
        .flatMap((r) => (r.ok ? [r.value] : []))
    : undefined;
  const layoutResult = parseLayout(raw.layout);
  if (!layoutResult.ok) return layoutResult;
  // Lenient, like closed charts: a malformed plugin card is dropped.
  const pluginCards = Array.isArray(raw.pluginCards)
    ? raw.pluginCards.flatMap((c) =>
        isObject(c) && typeof c.key === 'string' && typeof c.tool === 'string' && isObject(c.args)
          ? [
              {
                key: c.key,
                tool: c.tool,
                args: c.args,
                ...(typeof c.title === 'string' ? { title: c.title } : {}),
                ...(c.size === 'chart' ? { size: 'chart' as const } : {}),
              },
            ]
          : [],
      )
    : [];
  let grid: { cols: number; rowHeight: number } | undefined;
  if (
    isObject(raw.grid) &&
    typeof raw.grid.cols === 'number' &&
    Number.isFinite(raw.grid.cols) &&
    typeof raw.grid.rowHeight === 'number' &&
    Number.isFinite(raw.grid.rowHeight)
  ) {
    grid = { cols: raw.grid.cols, rowHeight: raw.grid.rowHeight };
  }
  const filters = parseFilterState(raw.filters);
  const tabName =
    typeof raw.tabName === 'string' && raw.tabName.trim()
      ? raw.tabName.trim().slice(0, 100)
      : undefined;
  // Lenient: a tab that does not parse is dropped, not the whole session. One
  // level only — a nested tab's own `tabs` are ignored.
  const tabs = Array.isArray(raw.tabs)
    ? raw.tabs.flatMap((t) => {
        if (!isObject(t)) return [];
        const r = parseSessionExport({ ...t, version: SESSION_EXPORT_VERSION, tabs: undefined });
        return r.ok ? [r.value] : [];
      })
    : [];
  const activeTab =
    typeof raw.activeTab === 'number' &&
    Number.isInteger(raw.activeTab) &&
    raw.activeTab >= 0 &&
    raw.activeTab <= tabs.length
      ? raw.activeTab
      : undefined;
  return {
    ok: true,
    value: {
      version: SESSION_EXPORT_VERSION,
      exportedAt,
      conversation: {
        messages: messagesResult.value,
        sessionUsage: parseSessionUsage(raw.conversation.sessionUsage),
      },
      visualizations,
      ...(pluginCards.length ? { pluginCards } : {}),
      ...(removedVisualizations ? { removedVisualizations } : {}),
      layout: layoutResult.value,
      ...(grid ? { grid } : {}),
      ...(filters ? { filters } : {}),
      ...(tabName ? { tabName } : {}),
      ...(tabs.length ? { tabs } : {}),
      ...(activeTab ? { activeTab } : {}),
    },
  };
}

export function buildSessionExport(args: {
  messages: Message[];
  dashboard: DashboardExport;
  grid?: { cols: number; rowHeight: number };
  sessionUsage?: SessionUsage;
  filters?: ExportedFilterState;
}): SessionExport {
  return {
    version: SESSION_EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    conversation: {
      messages: args.messages,
      sessionUsage: args.sessionUsage ?? EMPTY_USAGE,
    },
    visualizations: args.dashboard.visualizations,
    ...(args.dashboard.pluginCards?.length ? { pluginCards: args.dashboard.pluginCards } : {}),
    ...(args.dashboard.removedVisualizations
      ? { removedVisualizations: args.dashboard.removedVisualizations }
      : {}),
    layout: args.dashboard.layout,
    ...(args.grid ? { grid: args.grid } : {}),
    ...(args.filters ? { filters: args.filters } : {}),
  };
}

/**
 * The session as it stands, in the shape *Export session* writes. Takes store
 * snapshots (`getState()`), so callers inside and outside the providers share it.
 * The filter store adds the user's filter edits, scopes and chart-made filters,
 * which the messages alone do not rebuild; the memory bank adds the charts the
 * user closed, which the messages would otherwise bring back.
 */
export function currentSessionExport(
  conversation: { messages: Message[]; sessionUsage?: SessionUsage },
  dashboard: Pick<DashboardState, 'exportDashboard' | 'gridCols' | 'gridRowHeight'>,
  dataFilters: Pick<DataFiltersState, 'exportFilterState'>,
  memoryBankStore?: StoreApi<MemoryBankState>,
): SessionExport {
  return buildSessionExport({
    messages: conversation.messages,
    dashboard: dashboard.exportDashboard(memoryBankStore),
    grid: { cols: dashboard.gridCols, rowHeight: dashboard.gridRowHeight },
    sessionUsage: conversation.sessionUsage,
    filters: dataFilters.exportFilterState(),
  });
}

export function layoutItems(layout: DashboardLayout): Layout {
  return layout.items;
}

/**
 * Every tab's session in one export: the first tab at the top level (what an
 * older reader opens), the rest under `tabs`. A lone tab with the default name
 * exports exactly as before tabs existed.
 */
export function currentTabsExport(
  state: Pick<TabsState, 'tabs' | 'activeTabId'>,
  defaultName: string,
): SessionExport {
  const [first, ...rest] = state.tabs.map((t) => {
    const session = currentSessionExport(
      t.conversation.getState(),
      t.dashboard.getState(),
      t.dataFilters.getState(),
      t.memoryBank,
    );
    return t.name === defaultName ? session : { ...session, tabName: t.name };
  });
  const active = state.tabs.findIndex((t) => t.id === state.activeTabId);
  return {
    ...first,
    ...(rest.length ? { tabs: rest } : {}),
    ...(active > 0 ? { activeTab: active } : {}),
  };
}
