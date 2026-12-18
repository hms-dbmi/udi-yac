import { describe, it, expect } from 'vitest';
import { agentDashboardState } from './agentDashboardState';
import type { ActiveVisualization } from '../stores/dashboardStore';

const viz = {} as ActiveVisualization;

describe('agentDashboardState', () => {
  it('lists open charts in reading order with their view flags, then the memory bank', () => {
    const state = agentDashboardState(
      {
        // Stored out of order: the grid's order is by position, not by array index.
        layout: {
          items: [
            { i: '5-0', x: 0, y: 4, w: 1, h: 4 },
            { i: '3-0', x: 1, y: 0, w: 1, h: 4 },
            { i: '1-0', x: 0, y: 0, w: 1, h: 4 },
            // A layout item whose chart is gone is not on the dashboard.
            { i: '9-0', x: 1, y: 4, w: 1, h: 4 },
          ],
        },
        activeVisualizations: new Map([
          ['1-0', viz],
          ['3-0', viz],
          ['5-0', viz],
        ]),
        pluginCards: new Map(),
        tableViewKeys: new Set(['3-0']),
        sortedByTotalKeys: new Set(['5-0']),
      },
      { closedVisualizations: new Map([['7-1', viz]]) },
    );

    expect(state).toEqual({
      open: [{ key: '1-0' }, { key: '3-0', tableView: true }, { key: '5-0', sortByTotal: true }],
      closed: ['7-1'],
    });
  });

  it('lists plugin cards in place, with their plugin, tool, arguments and title', () => {
    const timeline = {
      id: 'chronicle',
      label: 'Patient timelines',
      subject: 'Patient',
      tools: [
        { name: 'chronicle_timeline', description: '', parameters: {} },
        { name: 'chronicle_event', description: '', parameters: {}, agent: false as const },
      ],
      Component: () => null,
    };
    const state = agentDashboardState(
      {
        layout: {
          items: [
            { i: '2-0', x: 0, y: 0, w: 2, h: 8 },
            { i: 'plugin-a', x: 0, y: 8, w: 1, h: 4 },
            { i: '4-0', x: 1, y: 8, w: 1, h: 4 },
            { i: '6-0', x: 0, y: 12, w: 1, h: 4 },
          ],
        },
        activeVisualizations: new Map([['4-0', viz]]),
        pluginCards: new Map([
          ['2-0', { tool: 'chronicle_timeline', args: { view: 'km' } }],
          [
            'plugin-a',
            {
              tool: 'chronicle_event',
              args: { patient_id: 'C1', event: 'e1' },
              title: 'C1 · Surgery',
              size: 'chart' as const,
            },
          ],
          // Its plugin is gone from this host: named by its tool.
          ['6-0', { tool: 'vitessce_view', args: {} }],
        ]),
        tableViewKeys: new Set(),
        sortedByTotalKeys: new Set(),
      },
      { closedVisualizations: new Map() },
      [timeline],
    );

    expect(state.open).toEqual([
      {
        key: '2-0',
        view: { plugin: 'Patient timelines', tool: 'chronicle_timeline', args: { view: 'km' } },
      },
      {
        key: 'plugin-a',
        view: {
          plugin: 'Patient timelines',
          tool: 'chronicle_event',
          args: { patient_id: 'C1', event: 'e1' },
          title: 'C1 · Surgery',
        },
      },
      { key: '4-0' },
      { key: '6-0', view: { plugin: 'vitessce_view', tool: 'vitessce_view', args: {} } },
    ]);
  });
});
