import type { UDIPlugin } from '@/types/plugins';
import { findPlugin } from '@/utils/plugins';
import type { DashboardState } from '../stores/dashboardStore';
import type { MemoryBankState } from '../stores/memoryBankStore';
import { sortRowMajor } from './gridPacking';

/** A plugin card, as the agent reads it: it may see one, but not act on it. */
export interface AgentPluginView {
  /** The plugin's label (the tool's name when the plugin is missing). */
  plugin: string;
  tool: string;
  args: Record<string, unknown>;
  /** The card's own title, for a card a plugin opened (`openCard`). */
  title?: string;
}

/**
 * The dashboard as the agent reads it (`udiagent.dashboard`). The completions
 * request carries it because the transcript can't: it echoes every chart the
 * agent ever made, including the ones since closed, and none of the cards a
 * plugin opened itself.
 *
 * Charts are named by their `vizKey` (`{message index}-{tool call index}`),
 * which the agent maps to the ids it shows the model. A plugin card carries
 * `view`, which an agent that predates them skips, as it does any key that
 * names no chart.
 */
export interface AgentDashboardCard {
  key: string;
  tableView?: true;
  sortByTotal?: true;
  view?: AgentPluginView;
}

export interface AgentDashboardState {
  /** Open cards in dashboard order: top to bottom, then left to right. */
  open: AgentDashboardCard[];
  /** Closed charts, in the memory bank. */
  closed: string[];
}

export function agentDashboardState(
  dashboard: Pick<
    DashboardState,
    'layout' | 'activeVisualizations' | 'pluginCards' | 'tableViewKeys' | 'sortedByTotalKeys'
  >,
  memoryBank: Pick<MemoryBankState, 'closedVisualizations'>,
  plugins: readonly UDIPlugin[] = [],
): AgentDashboardState {
  const open = sortRowMajor(dashboard.layout.items).flatMap(({ i: key }): AgentDashboardCard[] => {
    const card = dashboard.pluginCards.get(key);
    if (card) {
      const { tool, args, title } = card;
      const plugin = findPlugin(plugins, tool)?.label ?? tool;
      return [{ key, view: { plugin, tool, args, ...(title ? { title } : {}) } }];
    }
    if (!dashboard.activeVisualizations.has(key)) return [];
    return [
      {
        key,
        ...(dashboard.tableViewKeys.has(key) ? { tableView: true as const } : {}),
        ...(dashboard.sortedByTotalKeys.has(key) ? { sortByTotal: true as const } : {}),
      },
    ];
  });
  return { open, closed: [...memoryBank.closedVisualizations.keys()] };
}
