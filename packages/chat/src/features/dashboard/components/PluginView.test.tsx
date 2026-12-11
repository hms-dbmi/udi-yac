/**
 * @vitest-environment jsdom
 */
import { describe, expect, it, vi } from 'vitest';
import { useLayoutEffect } from 'react';
import { act, render, screen } from '@testing-library/react';
import type { StoreApi } from 'zustand';
import {
  PluginsProvider,
  TabStoresProvider,
  UDIChatProvider,
  useDashboardStore,
  useDataPackageStore,
  useTabsStore,
} from '@/app/UDIChatContext';
import { MAIN_TAB_ID, type TabsState } from '../stores/tabsStore';
import type { DashboardState } from '../stores/dashboardStore';
import type { UDIPlugin, UDIPluginProps } from '@/types/plugins';
import { PluginView } from './PluginView';

vi.mock('../utils/pluginCohorts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../utils/pluginCohorts')>()),
  resolveCohorts: vi.fn(async () => [{ id: 'all', label: 'All', entity: 'Patient', keys: ['C1'] }]),
  pluginQuery: vi.fn(async () => [{ research_id: 'C1' }]),
}));
const plugin = (Component: UDIPlugin['Component']): UDIPlugin => ({
  id: 'chronicle',
  label: 'Patient timelines',
  subject: 'Patient',
  tools: [{ name: 'chronicle_timeline', description: 'x', parameters: { type: 'object' } }],
  Component,
});

/** The package is "ready" without loading anything. */
function Ready() {
  const store = useDataPackageStore();
  useLayoutEffect(() => store.setState({ loadingPhase: 'ready' }), [store]);
  return null;
}

const grabbed = vi.fn<(store: StoreApi<DashboardState>) => void>();
function GrabDashboard() {
  grabbed(useDashboardStore());
  return null;
}
const dashboard = () => grabbed.mock.calls.at(-1)![0];
const grabbedTabs = vi.fn<(store: StoreApi<TabsState>) => void>();
function GrabTabs() {
  grabbedTabs(useTabsStore());
  return null;
}

function renderView(p: UDIPlugin | null, args: Record<string, unknown> = {}, readOnly = false) {
  return render(
    <UDIChatProvider readOnly={readOnly}>
      <Ready />
      <GrabDashboard />
      <GrabTabs />
      <PluginsProvider plugins={p ? [p] : []}>
        <TabStoresProvider tabId={MAIN_TAB_ID}>
          <PluginView cardKey="k" card={{ tool: 'chronicle_timeline', args }} />
        </TabStoresProvider>
      </PluginsProvider>
    </UDIChatProvider>,
  );
}

describe('PluginView', () => {
  it('says so when the host has no plugin for the call', () => {
    renderView(null);
    expect(screen.getByText(/isn’t available in this app/)).toBeTruthy();
  });

  it('gives the plugin its args (without split_by), its cohorts and a query', async () => {
    const seen = vi.fn();
    const View = (props: UDIPluginProps) => {
      seen(props);
      return <p>timeline for {props.cohorts[0].keys.join(',')}</p>;
    };
    renderView(plugin(View), { view: 'km', split_by: { entity: 'Demographics', field: 'gender' } });
    expect(await screen.findByText('timeline for C1')).toBeTruthy();
    const props = seen.mock.calls.at(-1)![0] as UDIPluginProps;
    expect(props.tool).toBe('chronicle_timeline');
    expect(props.args).toEqual({ view: 'km' });
    expect(await props.query({ source: 'Patient' })).toEqual([{ research_id: 'C1' }]);
    expect(props.filters).toEqual([]);
    expect(typeof props.onFilter).toBe('function');
  });

  it('opens a chart-sized card after its own, once per tool and arguments', async () => {
    const seen = vi.fn<(p: UDIPluginProps) => void>();
    const View = (p: UDIPluginProps) => {
      seen(p);
      return <p>ready</p>;
    };
    const props = () => seen.mock.calls.at(-1)![0];
    const twoTools: UDIPlugin = {
      ...plugin(View),
      tools: [
        ...plugin(View).tools,
        { name: 'chronicle_event', description: 'x', parameters: { type: 'object' }, agent: false },
      ],
    };
    renderView(twoTools);
    await screen.findByText('ready');
    act(() => {
      dashboard().getState().addPluginCard('first', { tool: 'chronicle_timeline', args: {} });
      dashboard()
        .getState()
        .addPluginCard('k', { tool: 'chronicle_timeline', args: { view: 'km' } });
    });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    act(() => {
      props().openCard!(
        'chronicle_event',
        { patient_id: 'C1', event: 'surgery:abc' },
        'C1 · Surgery',
      );
      props().openCard!('chronicle_event', { patient_id: 'C1', event: 'surgery:abc' });
      props().openCard!('other_plugin_tool', {});
    });
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
    const { pluginCards, layout, jumpToVisualization } = dashboard().getState();
    const opened = [...pluginCards].filter(([, c]) => c.tool === 'chronicle_event');
    expect(opened).toHaveLength(1);
    const [key, card] = opened[0];
    expect(card).toEqual({
      tool: 'chronicle_event',
      args: { patient_id: 'C1', event: 'surgery:abc' },
      title: 'C1 · Surgery',
      size: 'chart',
    });
    // Placed right after the card that opened it; the second call jumped to it.
    const order = [...layout.items].sort((a, b) => a.y - b.y || a.x - b.x).map((it) => it.i);
    expect(order.indexOf(key)).toBe(order.indexOf('k') + 1);
    expect(jumpToVisualization?.key).toBe(key);
  });

  it('offers no openCard when the chat is read-only', async () => {
    const seen = vi.fn<(p: UDIPluginProps) => void>();
    const View = (p: UDIPluginProps) => {
      seen(p);
      return <p>ready</p>;
    };
    const props = () => seen.mock.calls.at(-1)![0];
    renderView(plugin(View), {}, true);
    await screen.findByText('ready');
    expect(props().openCard).toBeUndefined();
  });

  it("replaces the card's args, keeping split_by", async () => {
    const seen = vi.fn<(p: UDIPluginProps) => void>();
    const View = (p: UDIPluginProps) => {
      seen(p);
      return <p>ready</p>;
    };
    const split = { entity: 'Demographics', field: 'gender' };
    renderView(plugin(View), { view: 'km', split_by: split });
    await screen.findByText('ready');
    act(() =>
      dashboard()
        .getState()
        .addPluginCard('k', { tool: 'chronicle_timeline', args: { view: 'km', split_by: split } }),
    );
    act(() => seen.mock.calls.at(-1)![0].setArgs({ view: 'single', split_by: 'ignored' }));
    expect(dashboard().getState().pluginCards.get('k')?.args).toEqual({
      view: 'single',
      split_by: split,
    });
  });

  it('tells the view when its tab is off screen', async () => {
    const seen = vi.fn<(p: UDIPluginProps) => void>();
    const View = (p: UDIPluginProps) => {
      seen(p);
      return <p>ready</p>;
    };
    renderView(plugin(View));
    await screen.findByText('ready');
    expect(seen.mock.calls.at(-1)![0].hidden).toBe(false);
    act(() => {
      grabbedTabs.mock.calls.at(-1)![0].getState().addTab();
    });
    expect(seen.mock.calls.at(-1)![0].hidden).toBe(true);
  });

  it('keeps a failing plugin inside its card', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('boom');
    };
    renderView(plugin(Broken));
    expect(await screen.findByText('Patient timelines failed: boom')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
    spy.mockRestore();
  });
});
