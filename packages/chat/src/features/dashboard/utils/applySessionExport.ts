import type { StoreApi } from 'zustand';
import type { ConversationState } from '@/features/chat';
import type { DashboardState } from '../stores/dashboardStore';
import type { DataFiltersState } from '../stores/dataFiltersStore';
import type { MemoryBankState } from '../stores/memoryBankStore';
import type { TabsState } from '../stores/tabsStore';
import type { SessionExport } from './dashboardSerialization';

interface SessionTargetStores {
  conversation: StoreApi<ConversationState>;
  dashboard: StoreApi<DashboardState>;
  dataFilters?: StoreApi<DataFiltersState>;
  /** Replaced by the session's closed charts, so they stay closed. */
  memoryBank?: StoreApi<MemoryBankState>;
}

/**
 * Replace the current conversation + dashboard with a parsed session export.
 *
 * Shared by the two ways a session arrives: the Session → Import action, and
 * the `initialSession` config prop. Keeping one applier means the seeded path
 * and the user-driven path cannot drift in how they order these calls — which
 * matters, because the order is load-bearing (see the grid comment below).
 *
 * `sourceFields` comes from the loaded data package and is what
 * `importDashboard` needs to re-inject interactivity into each spec, so this
 * must not run before the package is ready. `cubeMeasureFields` (also from
 * the package) keeps cube measures out of the re-injected interactivity.
 */
export function applySessionExport(
  session: SessionExport,
  stores: SessionTargetStores,
  sourceFields: Record<string, string[]> | null,
  cubeMeasureFields?: Record<string, string[]> | null,
): void {
  // Without a reset, imported filters would inherit the old session's values,
  // removed flags and applied-call record, and the import's own calls would be
  // skipped as already applied.
  stores.dataFilters?.getState().resetFilters();
  const conversation = stores.conversation.getState();
  conversation.loadConversation(session.conversation.messages);
  // The user's edits on top of what the messages rebuild.
  if (session.filters) {
    stores.dataFilters
      ?.getState()
      .restoreFilterState(session.filters, session.conversation.messages);
  }
  if (session.conversation.sessionUsage) {
    conversation.setSessionUsage(session.conversation.sessionUsage);
  }

  const dashboard = stores.dashboard.getState();
  // Apply grid config FIRST so the import's repack/pack runs against the right
  // cols. Falls back to current defaults if the export didn't carry a grid
  // block (older v2 exports).
  if (session.grid) {
    dashboard.setGridCols(session.grid.cols);
    dashboard.setGridRowHeight(session.grid.rowHeight);
  }
  dashboard.importDashboard(
    {
      visualizations: session.visualizations,
      pluginCards: session.pluginCards,
      layout: session.layout,
      removedVisualizations: session.removedVisualizations,
    },
    sourceFields,
    cubeMeasureFields,
    stores.memoryBank,
  );
}

/**
 * Replace every tab with an export's: the top level becomes the first tab, each
 * of `session.tabs` a tab of its own, and `activeTab` is reopened. An export
 * without tabs leaves one tab, exactly as before tabs existed.
 */
export function applyTabbedSessionExport(
  session: SessionExport,
  tabs: StoreApi<TabsState>,
  sourceFields: Record<string, string[]> | null,
  cubeMeasureFields?: Record<string, string[]> | null,
): void {
  const state = tabs.getState();
  state.resetTabs();
  const first = tabs.getState().getActiveTab();
  applySessionExport(session, first, sourceFields, cubeMeasureFields);
  if (session.tabName) state.renameTab(first.id, session.tabName);
  const ids = [first.id];
  for (const tab of session.tabs ?? []) {
    const id = tabs.getState().addTab({ name: tab.tabName });
    applySessionExport(tab, tabs.getState().getTab(id)!, sourceFields, cubeMeasureFields);
    ids.push(id);
  }
  tabs.getState().setActiveTab(ids[session.activeTab ?? 0] ?? first.id);
}
