import type { StoreApi } from 'zustand';
import { MAIN_TAB_NAME, type TabsState } from '@/features/dashboard/stores/tabsStore';
import {
  currentTabsExport,
  type SessionExport,
} from '@/features/dashboard/utils/dashboardSerialization';

let registered: StoreApi<TabsState> | null = null;

export function registerSnapshotSource(tabs: StoreApi<TabsState>): void {
  if (typeof document === 'undefined') return;
  registered = tabs;
}

/** Every tab's session, as *Export session* writes it. */
export function captureCurrentSession(): SessionExport | null {
  const tabs = registered;
  if (!tabs) return null;
  try {
    return currentTabsExport(tabs.getState(), MAIN_TAB_NAME);
  } catch {
    return null;
  }
}

export function currentConversationId(): string | null {
  try {
    return registered?.getState().getActiveTab().conversation.getState().conversationId ?? null;
  } catch {
    return null;
  }
}

/** Testing helper — drops the singleton between specs. */
export function __resetSnapshotRegistryForTests(): void {
  registered = null;
}
