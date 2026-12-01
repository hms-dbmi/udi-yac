import { createStore, type StoreApi } from 'zustand';
import { createConversationStore, type ConversationState } from '@/features/chat';
import type { DataPackageState } from '@/features/data-package';
import { createDashboardStore, type DashboardState } from './dashboardStore';
import { createDataFiltersStore, type DataFiltersState } from './dataFiltersStore';
import { createMemoryBankStore, type MemoryBankState } from './memoryBankStore';
import { applySessionExport } from '../utils/applySessionExport';
import { currentSessionExport } from '../utils/dashboardSerialization';

/** The first tab's id. Its charts use the toolkit's default selection scope. */
export const MAIN_TAB_ID = 'main';
export const MAIN_TAB_NAME = 'Dashboard';

/**
 * How many tabs stay mounted (hidden) at once: the active one plus the most
 * recently used. An unmounted tab keeps its stores, so it comes back with its
 * conversation, charts and filters; only on-screen state (a chart's zoom, a
 * plugin's own UI) resets.
 */
// ponytail: a memory knob, not a limit on open tabs; raise it if remounting
// shows, lower it if a host runs out of memory
export const MOUNTED_TABS = 3;

/**
 * One tab: a whole session. Its own conversation, charts, filters and closed
 * charts; the data package and the UI settings are shared by every tab.
 */
export interface DashboardTab {
  id: string;
  name: string;
  conversation: StoreApi<ConversationState>;
  dashboard: StoreApi<DashboardState>;
  dataFilters: StoreApi<DataFiltersState>;
  memoryBank: StoreApi<MemoryBankState>;
}

export interface TabsState {
  tabs: DashboardTab[];
  activeTabId: string;
  /** Mounted tab ids, most recently used first, at most `MOUNTED_TABS`. */
  mounted: string[];
  /**
   * Open a tab and make it active; returns its id. `forkFrom` copies that tab's
   * session (conversation, charts, filters, closed charts); without it the tab
   * is blank. Grid settings always follow the active tab.
   */
  addTab: (options?: { name?: string; id?: string; forkFrom?: string }) => string;
  /** Close a tab (never the last one), activating a neighbour if it was active. */
  closeTab: (id: string) => void;
  renameTab: (id: string, name: string) => void;
  setActiveTab: (id: string) => void;
  /** Back to one blank tab, as on first load. */
  resetTabs: () => void;
  getTab: (id: string) => DashboardTab | undefined;
  getActiveTab: () => DashboardTab;
}

/** The toolkit selection scope a tab's charts and queries use. */
export function tabScope(tabId: string): string {
  return tabId === MAIN_TAB_ID ? '' : tabId;
}

function newTab(id: string, name: string): DashboardTab {
  return {
    id,
    name,
    conversation: createConversationStore(),
    dashboard: createDashboardStore(),
    dataFilters: createDataFiltersStore(),
    memoryBank: createMemoryBankStore(),
  };
}

function copyGridSettings(from: DashboardTab, to: DashboardTab) {
  const { gridCols, gridColsAuto, gridRowHeight, filterAllNullValues } = from.dashboard.getState();
  to.dashboard.setState({ gridCols, gridColsAuto, gridRowHeight, filterAllNullValues });
}

function touch(mounted: string[], id: string): string[] {
  return [id, ...mounted.filter((m) => m !== id)].slice(0, MOUNTED_TABS);
}

/**
 * The tab set. `dataPackage` supplies the field lists a fork's charts need;
 * `onClose` hears every tab that goes away (closed, or replaced by a reset —
 * the main tab included), so the caller can free its selection scope.
 */
export function createTabsStore(
  dataPackage: StoreApi<DataPackageState>,
  onClose?: (tabId: string) => void,
) {
  let counter = 0;
  const main = newTab(MAIN_TAB_ID, MAIN_TAB_NAME);
  return createStore<TabsState>()((set, get) => ({
    tabs: [main],
    activeTabId: MAIN_TAB_ID,
    mounted: [MAIN_TAB_ID],

    addTab: (options = {}) => {
      const { tabs, getActiveTab } = get();
      let id = options.id;
      while (!id || tabs.some((t) => t.id === id))
        id = `tab-${Date.now().toString(36)}-${++counter}`;
      const source = options.forkFrom ? get().getTab(options.forkFrom) : undefined;
      const tab = newTab(
        id,
        options.name?.trim() || (source ? `${source.name} (copy)` : 'New tab'),
      );
      copyGridSettings(getActiveTab(), tab);
      if (source) {
        const pkg = dataPackage.getState();
        applySessionExport(
          currentSessionExport(
            source.conversation.getState(),
            source.dashboard.getState(),
            source.dataFilters.getState(),
            source.memoryBank,
          ),
          tab,
          pkg.sourceFields,
          pkg.cubeMeasureFields,
        );
      }
      set((s) => ({ tabs: [...s.tabs, tab], activeTabId: id, mounted: touch(s.mounted, id) }));
      return id;
    },

    closeTab: (id) => {
      const { tabs, activeTabId } = get();
      if (tabs.length <= 1) return;
      const index = tabs.findIndex((t) => t.id === id);
      if (index === -1) return;
      const rest = tabs.filter((t) => t.id !== id);
      const nextActive =
        id === activeTabId ? rest[Math.min(index, rest.length - 1)].id : activeTabId;
      set((s) => ({
        tabs: rest,
        activeTabId: nextActive,
        mounted: touch(
          s.mounted.filter((m) => m !== id),
          nextActive,
        ),
      }));
      onClose?.(id);
    },

    renameTab: (id, name) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      set((s) => ({ tabs: s.tabs.map((t) => (t.id === id ? { ...t, name: trimmed } : t)) }));
    },

    setActiveTab: (id) => {
      if (!get().getTab(id) || get().activeTabId === id) return;
      set((s) => ({ activeTabId: id, mounted: touch(s.mounted, id) }));
    },

    resetTabs: () => {
      const { tabs, getActiveTab } = get();
      const fresh = newTab(MAIN_TAB_ID, MAIN_TAB_NAME);
      copyGridSettings(getActiveTab(), fresh);
      set({ tabs: [fresh], activeTabId: MAIN_TAB_ID, mounted: [MAIN_TAB_ID] });
      for (const t of tabs) onClose?.(t.id);
    },

    getTab: (id) => get().tabs.find((t) => t.id === id),
    getActiveTab: () => {
      const { tabs, activeTabId } = get();
      return tabs.find((t) => t.id === activeTabId) ?? tabs[0];
    },
  }));
}

export type TabsStore = ReturnType<typeof createTabsStore>;
