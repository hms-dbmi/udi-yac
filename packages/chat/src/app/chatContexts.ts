import { createContext, type ReactNode } from 'react';
import type { StoreApi } from 'zustand';
import type { DownloadAction, EntityIconMap } from '@/features/dashboard';
import type { TrackerFn } from '@/app/UDIChatConfig';
import type { UDIPlugin } from '@/types/plugins';
import type { ConversationState } from '@/features/chat/stores/conversationStore';
import type { DashboardState } from '@/features/dashboard/stores/dashboardStore';
import type { DataPackageState } from '@/features/data-package/stores/dataPackageStore';
import type { DataFiltersState } from '@/features/dashboard/stores/dataFiltersStore';
import type { MemoryBankState } from '@/features/dashboard/stores/memoryBankStore';
import type { TabsState } from '@/features/dashboard/stores/tabsStore';
import type { GlobalState } from '@/stores/globalStore';

/*
 * The chat's React contexts, apart from UDIChatContext.tsx so they keep their
 * identity when that module runs again.
 *
 * UDIChatContext.tsx exports hooks beside its providers, so it can't be a Fast
 * Refresh boundary, and it imports the store factories, so a dev edit to any
 * store runs it again. Fast Refresh then renders the mounted providers from the
 * new run while components in modules that did not run again still read the
 * contexts of the old one, and `useStores` throws "UDIChatProvider is missing".
 * This module imports only React and types, so nothing an edit touches runs it
 * again.
 */

export interface UDIChatStores {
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

export interface ApiConfig {
  apiBaseUrl: string;
  authToken?: string;
}

// Three-state so the default mascot is only rendered when the prop is
// omitted entirely:
//   - `undefined`: fall back to the built-in YAC mascot image
//   - `null`: explicitly hide — render nothing where the mascot would go
//   - any other ReactNode: render the consumer's node in place of the mascot
export type MascotValue = ReactNode | null | undefined;

export const DEFAULT_DOWNLOAD_BUTTON_LABEL = 'Download Data';
export const EMPTY_ICON_MAP: EntityIconMap = Object.freeze({});
export const NOOP_TRACKER: TrackerFn = () => {};

export const UDIChatContext = createContext<UDIChatStores | null>(null);
export const PluginsContext = createContext<readonly UDIPlugin[]>([]);
export const DownloadActionsContext = createContext<readonly DownloadAction[]>([]);
export const ApiConfigContext = createContext<ApiConfig>({ apiBaseUrl: '' });
export const IssueReportingContext = createContext(false);
export const DownloadButtonLabelContext = createContext<string>(DEFAULT_DOWNLOAD_BUTTON_LABEL);
export const SavedSessionsKeyContext = createContext<string | undefined>(undefined);
export const EntityIconsContext = createContext<EntityIconMap>(EMPTY_ICON_MAP);
export const MascotContext = createContext<MascotValue>(undefined);
export const SplashMessagesContext = createContext<readonly string[] | undefined>(undefined);
export const TrackerContext = createContext<TrackerFn>(NOOP_TRACKER);
