import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useMemo,
  type ReactNode,
} from 'react';
import { useStore, type StoreApi } from 'zustand';
import { clearAllSelections, disposeSelectionScope, UDISelectionScope } from 'udi-toolkit/react';
import type { DownloadAction, EntityIconMap } from '@/features/dashboard';
import type { TrackerFn } from '@/app/UDIChatConfig';
import type { UDIPlugin } from '@/types/plugins';
import { generateEventId } from '@/lib/utils';
import { findPlugin } from '@/utils/plugins';
import type { ConversationState } from '@/features/chat/stores/conversationStore';
import type { DashboardState } from '@/features/dashboard/stores/dashboardStore';
import {
  createDataPackageStore,
  type DataPackageState,
} from '@/features/data-package/stores/dataPackageStore';
import type { DataFiltersState } from '@/features/dashboard/stores/dataFiltersStore';
import type { MemoryBankState } from '@/features/dashboard/stores/memoryBankStore';
import {
  createTabsStore,
  tabScope,
  MAIN_TAB_ID,
  type DashboardTab,
  type TabsState,
} from '@/features/dashboard/stores/tabsStore';
import { createGlobalStore, type GlobalState, type ReadOnlyOption } from '@/stores/globalStore';
import { registerSnapshotSource } from './snapshotRegistry';

interface UDIChatStores {
  conversation: StoreApi<ConversationState>;
  dashboard: StoreApi<DashboardState>;
  dataPackage: StoreApi<DataPackageState>;
  dataFilters: StoreApi<DataFiltersState>;
  memoryBank: StoreApi<MemoryBankState>;
  global: StoreApi<GlobalState>;
  tabs: StoreApi<TabsState>;
  /** The tab whose session stores these are. */
  tabId: string;
}

/** The stores every tab shares; a tab adds its own session stores. */
type SharedStores = Pick<UDIChatStores, 'dataPackage' | 'global' | 'tabs'>;

function storesFor(shared: SharedStores, tab: DashboardTab): UDIChatStores {
  return {
    ...shared,
    conversation: tab.conversation,
    dashboard: tab.dashboard,
    dataFilters: tab.dataFilters,
    memoryBank: tab.memoryBank,
    tabId: tab.id,
  };
}

const UDIChatContext = createContext<UDIChatStores | null>(null);

/**
 * `readOnly` seeds the global store's starting mode when the stores are
 * created, so read-only renders from the very first paint with no flash of the
 * editable UI. A later change to it is applied too, so the host can switch
 * modes; the user can still leave read-only in between (unless `'locked'`).
 *
 * `fontScale` seeds the store the same way, so the first paint is already at
 * the host's size, and also follows later changes.
 */
export function UDIChatProvider({
  children,
  readOnly = false,
  fontScale,
  refitOnReadOnlyChange = true,
}: {
  children: ReactNode;
  readOnly?: ReadOnlyOption;
  fontScale?: number;
  refitOnReadOnlyChange?: boolean;
}) {
  const storesRef = useRef<SharedStores | null>(null);
  if (storesRef.current == null) {
    const dataPackage = createDataPackageStore();
    storesRef.current = {
      dataPackage,
      global: createGlobalStore(readOnly, fontScale, refitOnReadOnlyChange),
      // A closed tab's selections go with it; the main tab keeps the default
      // scope, which a reset only empties.
      tabs: createTabsStore(dataPackage, (tabId) => {
        void (tabId === MAIN_TAB_ID
          ? clearAllSelections(tabScope(tabId))
          : disposeSelectionScope(tabScope(tabId)));
      }),
    };
    // Register synchronously so the (outer) ErrorBoundary can capture the
    // current session even if the very first child render throws — a
    // useEffect would run too late in that case.
    registerSnapshotSource(storesRef.current.tabs);
  }
  const shared = storesRef.current;
  const globalStore = shared.global;
  // Outside any tab's own provider, the stores are the active tab's.
  const activeTab = useStore(shared.tabs, (s) => s.getActiveTab());
  const value = useMemo(() => storesFor(shared, activeTab), [shared, activeTab]);
  useEffect(() => {
    globalStore.setState({ hostFontScale: fontScale });
  }, [globalStore, fontScale]);
  // A layout effect, so a host that restyles its container in the same render
  // (an inline embed growing into a modal) never paints the new container in
  // the old mode. Set directly rather than via `setReadOnly`: the lock keeps
  // the user in read-only, not the host. One `setState`, so DashboardGrid sees
  // the refit flag that came with the mode change.
  useLayoutEffect(() => {
    globalStore.setState({
      readOnly: readOnly !== false,
      readOnlyLocked: readOnly === 'locked',
      refitOnReadOnlyChange,
    });
  }, [globalStore, readOnly, refitOnReadOnlyChange]);
  return <TabContext value={value}>{children}</TabContext>;
}

/**
 * Scopes its children to one tab's session stores, for a tab rendered while
 * another is active (a mounted, hidden dashboard).
 */
export function TabStoresProvider({ tabId, children }: { tabId: string; children: ReactNode }) {
  const parent = useStores();
  const tab = useStore(parent.tabs, (s) => s.getTab(tabId));
  const value = useMemo(() => (tab ? storesFor(parent, tab) : parent), [parent, tab]);
  return <TabContext value={value}>{children}</TabContext>;
}

/**
 * One tab's stores, and its selection scope as the default for every chart
 * and toolkit hook inside, so none of them can filter against another tab.
 */
function TabContext({ value, children }: { value: UDIChatStores; children: ReactNode }) {
  return (
    <UDIChatContext.Provider value={value}>
      <UDISelectionScope scope={tabScope(value.tabId)}>{children}</UDISelectionScope>
    </UDIChatContext.Provider>
  );
}

function useStores() {
  const stores = useContext(UDIChatContext);
  if (!stores) throw new Error('UDIChatProvider is missing');
  return stores;
}

export function useConversation<T>(selector: (state: ConversationState) => T): T {
  return useStore(useStores().conversation, selector);
}

export function useConversationStore(): StoreApi<ConversationState> {
  return useStores().conversation;
}

export function useDashboard<T>(selector: (state: DashboardState) => T): T {
  return useStore(useStores().dashboard, selector);
}

export function useDashboardStore(): StoreApi<DashboardState> {
  return useStores().dashboard;
}

export function useDataPackage<T>(selector: (state: DataPackageState) => T): T {
  return useStore(useStores().dataPackage, selector);
}

export function useDataPackageStore(): StoreApi<DataPackageState> {
  return useStores().dataPackage;
}

export function useDataFilters<T>(selector: (state: DataFiltersState) => T): T {
  return useStore(useStores().dataFilters, selector);
}

export function useDataFiltersStore(): StoreApi<DataFiltersState> {
  return useStores().dataFilters;
}

export function useMemoryBank<T>(selector: (state: MemoryBankState) => T): T {
  return useStore(useStores().memoryBank, selector);
}

export function useMemoryBankStore(): StoreApi<MemoryBankState> {
  return useStores().memoryBank;
}

export function useGlobal<T>(selector: (state: GlobalState) => T): T {
  return useStore(useStores().global, selector);
}

export function useGlobalStore(): StoreApi<GlobalState> {
  return useStores().global;
}

export function useTabs<T>(selector: (state: TabsState) => T): T {
  return useStore(useStores().tabs, selector);
}

export function useTabsStore(): StoreApi<TabsState> {
  return useStores().tabs;
}

/** The id of the tab these stores belong to. */
export function useTabId(): string {
  return useStores().tabId;
}

/**
 * The toolkit selection scope of this tab's charts and queries. Charts and
 * toolkit hooks get it from context; pass it to imperative toolkit calls
 * (`queryData`, `clearAllSelections`), which can't read context.
 */
export function useTabScope(): string {
  return tabScope(useStores().tabId);
}

// ---------------------------------------------------------------------------
// Consumer-provided download actions
// ---------------------------------------------------------------------------

const PluginsContext = createContext<readonly UDIPlugin[]>([]);

export function PluginsProvider({
  plugins,
  children,
}: {
  plugins: readonly UDIPlugin[] | undefined;
  children: ReactNode;
}) {
  return (
    <PluginsContext.Provider value={plugins ?? NO_PLUGINS}>{children}</PluginsContext.Provider>
  );
}
const NO_PLUGINS: readonly UDIPlugin[] = [];

export function usePlugins(): readonly UDIPlugin[] {
  return useContext(PluginsContext);
}

/** The plugin that declares the tool `name`, if any. */
export function usePluginForTool(name: string): UDIPlugin | undefined {
  const plugins = usePlugins();
  return useMemo(() => findPlugin(plugins, name), [plugins, name]);
}

const DownloadActionsContext = createContext<readonly DownloadAction[]>([]);

export function DownloadActionsProvider({
  actions,
  children,
}: {
  actions: readonly DownloadAction[] | undefined;
  children: ReactNode;
}) {
  const value = useMemo(() => actions ?? [], [actions]);
  return (
    <DownloadActionsContext.Provider value={value}>{children}</DownloadActionsContext.Provider>
  );
}

export function useDownloadActions(): readonly DownloadAction[] {
  return useContext(DownloadActionsContext);
}

// ---------------------------------------------------------------------------
// Agent API configuration
// ---------------------------------------------------------------------------

/**
 * Where the agent lives, for the few components that call it outside the chat
 * turn — re-binding a generated visualization, for one. A context rather than
 * props because those components render in two unrelated trees (a dashboard card
 * and a chat message), and neither owns the config.
 *
 * The default has no base URL, which reads as "the agent is not reachable from
 * here": callers then hide the controls that would need it, so a component under
 * test needs no provider.
 */
export interface ApiConfig {
  apiBaseUrl: string;
  authToken?: string;
}

const ApiConfigContext = createContext<ApiConfig>({ apiBaseUrl: '' });

export function ApiConfigProvider({
  apiBaseUrl,
  authToken,
  children,
}: {
  apiBaseUrl: string;
  authToken?: string | undefined;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ apiBaseUrl, authToken }), [apiBaseUrl, authToken]);
  return <ApiConfigContext.Provider value={value}>{children}</ApiConfigContext.Provider>;
}

export function useApiConfig(): ApiConfig {
  return useContext(ApiConfigContext);
}

// ---------------------------------------------------------------------------
// Issue reporting (opt-in)
// ---------------------------------------------------------------------------

/**
 * Whether the host switched on issue reporting (`issueReporting`). Off by
 * default, and so off in a component rendered without the provider: reports go
 * to the agent's LangFuse, which not every deployment has.
 */
const IssueReportingContext = createContext(false);

export const IssueReportingProvider = IssueReportingContext.Provider;

export function useIssueReporting(): boolean {
  return useContext(IssueReportingContext);
}

// ---------------------------------------------------------------------------
// Consumer-provided Download button label
// ---------------------------------------------------------------------------

const DEFAULT_DOWNLOAD_BUTTON_LABEL = 'Download Data';
const DownloadButtonLabelContext = createContext<string>(DEFAULT_DOWNLOAD_BUTTON_LABEL);

export function DownloadButtonLabelProvider({
  label,
  children,
}: {
  label: string | undefined;
  children: ReactNode;
}) {
  const value = label && label.length > 0 ? label : DEFAULT_DOWNLOAD_BUTTON_LABEL;
  return (
    <DownloadButtonLabelContext.Provider value={value}>
      {children}
    </DownloadButtonLabelContext.Provider>
  );
}

export function useDownloadButtonLabel(): string {
  return useContext(DownloadButtonLabelContext);
}

// ---------------------------------------------------------------------------
// Consumer-provided key for sessions saved in the browser
// ---------------------------------------------------------------------------

const SavedSessionsKeyContext = createContext<string | undefined>(undefined);

export function SavedSessionsKeyProvider({
  storageKey,
  children,
}: {
  storageKey: string | undefined;
  children: ReactNode;
}) {
  return (
    <SavedSessionsKeyContext.Provider value={storageKey || undefined}>
      {children}
    </SavedSessionsKeyContext.Provider>
  );
}

/** `undefined` when the consumer did not opt in to saved sessions. */
export function useSavedSessionsKey(): string | undefined {
  return useContext(SavedSessionsKeyContext);
}

// ---------------------------------------------------------------------------
// Consumer-provided entity icon overrides
// ---------------------------------------------------------------------------

const EMPTY_ICON_MAP: EntityIconMap = Object.freeze({});
const EntityIconsContext = createContext<EntityIconMap>(EMPTY_ICON_MAP);

export function EntityIconsProvider({
  icons,
  children,
}: {
  icons: EntityIconMap | undefined;
  children: ReactNode;
}) {
  const value = useMemo(() => icons ?? EMPTY_ICON_MAP, [icons]);
  return <EntityIconsContext.Provider value={value}>{children}</EntityIconsContext.Provider>;
}

export function useEntityIcons(): EntityIconMap {
  return useContext(EntityIconsContext);
}

// ---------------------------------------------------------------------------
// Consumer-provided color palette
// ---------------------------------------------------------------------------
// Consumer-provided mascot override
// ---------------------------------------------------------------------------
// Three-state so the default mascot is only rendered when the prop is
// omitted entirely:
//   - `undefined`: fall back to the built-in YAC mascot image
//   - `null`: explicitly hide — render nothing where the mascot would go
//   - any other ReactNode: render the consumer's node in place of the mascot

type MascotValue = ReactNode | null | undefined;

const MascotContext = createContext<MascotValue>(undefined);

export function MascotProvider({ mascot, children }: { mascot: MascotValue; children: ReactNode }) {
  return <MascotContext.Provider value={mascot}>{children}</MascotContext.Provider>;
}

export function useMascot(): MascotValue {
  return useContext(MascotContext);
}

// ---------------------------------------------------------------------------
// Consumer-provided splash messages
// ---------------------------------------------------------------------------
// `undefined` → use built-in defaults.
// Any array (including `[]`) → use exactly those; empty array hides the
// speech bubble entirely. That lets consumers opt out of the prompt without
// adding a separate flag.

const SplashMessagesContext = createContext<readonly string[] | undefined>(undefined);

export function SplashMessagesProvider({
  messages,
  children,
}: {
  messages: readonly string[] | undefined;
  children: ReactNode;
}) {
  return (
    <SplashMessagesContext.Provider value={messages}>{children}</SplashMessagesContext.Provider>
  );
}

export function useSplashMessages(): readonly string[] | undefined {
  return useContext(SplashMessagesContext);
}

// ---------------------------------------------------------------------------
// Consumer-provided analytics tracker
// ---------------------------------------------------------------------------
// The context always holds a callable so that call sites can write
// `tracker('event', {...})` unconditionally. When no `onEvent` is supplied
// on `UDIChatConfig`, the callable is a no-op. Exceptions thrown by the
// consumer's tracker are swallowed — an analytics failure must never
// break the chat.

const NOOP_TRACKER: TrackerFn = () => {};
const TrackerContext = createContext<TrackerFn>(NOOP_TRACKER);

export function TrackerProvider({
  onEvent,
  children,
}: {
  onEvent: TrackerFn | undefined;
  children: ReactNode;
}) {
  // Ref so event call sites keep a stable tracker identity across renders
  // (no invalidation of memoized downstream callbacks) while still picking
  // up the latest `onEvent` prop.
  const latest = useRef<TrackerFn | undefined>(onEvent);
  latest.current = onEvent;
  // One sessionId per `UDIChat` mount — stitches all events from a given
  // chat instance together and distinguishes two tabs apart. Injected into
  // every emitted event's properties bag automatically so call sites
  // never have to thread it through.
  const sessionIdRef = useRef<string | null>(null);
  if (sessionIdRef.current === null) {
    sessionIdRef.current = generateEventId();
  }
  const tracker = useMemo<TrackerFn>(
    () => (name, properties) => {
      const fn = latest.current;
      if (!fn) return;
      try {
        // Spread the caller's props first, then sessionId last so it
        // always wins if a call site happens to pass its own `sessionId`.
        fn(name, { ...properties, sessionId: sessionIdRef.current });
      } catch {
        /* never propagate tracker errors */
      }
    },
    [],
  );
  return <TrackerContext.Provider value={tracker}>{children}</TrackerContext.Provider>;
}

export function useTracker(): TrackerFn {
  return useContext(TrackerContext);
}
