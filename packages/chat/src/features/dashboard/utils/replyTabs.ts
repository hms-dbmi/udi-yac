import type { StoreApi } from 'zustand';
import type { UDIPlugin } from '@/types/plugins';
import { findPlugin } from '@/utils/plugins';
import type { TabsState } from '../stores/tabsStore';

interface ReplyToolCall {
  name: string;
  arguments: Record<string, unknown>;
}

/**
 * Open the tab a reply asks for, if any, and return its id.
 *
 * A reply asks for a tab with an `OpenTab` call (the agent keeps at most one,
 * and puts it first), or by calling a plugin whose placement is `tab`. Either
 * way the new tab is a fork of the tab the question was asked from —
 * conversation and filters included, so the cohort carries over — and the
 * whole reply then belongs there. One tab per reply.
 */
export function openReplyTab(
  tabs: StoreApi<TabsState>,
  sourceTabId: string,
  toolCalls: readonly ReplyToolCall[],
  plugins: readonly UDIPlugin[],
): { tabId: string; title: string } | null {
  const source = tabs.getState().getTab(sourceTabId);
  if (!source) return null;
  const openTab = toolCalls.find((tc) => tc.name === 'OpenTab');
  let title = typeof openTab?.arguments.title === 'string' ? openTab.arguments.title.trim() : '';
  if (!openTab) {
    const tabPlugin = toolCalls
      .map((tc) => findPlugin(plugins, tc.name))
      .find((p) => p?.placement === 'tab');
    if (!tabPlugin) return null;
    // Asked from that plugin's own tab: the new view lands there instead.
    const shown = [...source.dashboard.getState().pluginCards.values()];
    if (shown.some((card) => findPlugin([tabPlugin], card.tool))) return null;
    title = tabPlugin.label;
  }
  const tabId = tabs.getState().addTab({ forkFrom: sourceTabId, name: title || 'New tab' });
  return { tabId, title: tabs.getState().getTab(tabId)?.name ?? title };
}
