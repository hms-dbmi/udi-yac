import type { StoreApi } from 'zustand';
import type { UDIPlugin } from '@/types/plugins';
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
  if (!tabs.getState().getTab(sourceTabId)) return null;
  const openTab = toolCalls.find((tc) => tc.name === 'OpenTab');
  let title = typeof openTab?.arguments.title === 'string' ? openTab.arguments.title.trim() : '';
  if (!openTab) {
    const tabPlugin = toolCalls
      .map((tc) =>
        plugins.find((p) => p.placement === 'tab' && p.tools.some((t) => t.name === tc.name)),
      )
      .find(Boolean);
    if (!tabPlugin) return null;
    title = tabPlugin.label;
  }
  const tabId = tabs.getState().addTab({ forkFrom: sourceTabId, name: title || 'New tab' });
  return { tabId, title: tabs.getState().getTab(tabId)?.name ?? title };
}
