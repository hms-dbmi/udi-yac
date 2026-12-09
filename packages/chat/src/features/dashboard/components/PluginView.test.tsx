/**
 * @vitest-environment jsdom
 */
import { describe, expect, it, vi } from 'vitest';
import { useLayoutEffect } from 'react';
import { render, screen } from '@testing-library/react';
import { PluginsProvider, UDIChatProvider, useDataPackageStore } from '@/app/UDIChatContext';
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

function renderView(p: UDIPlugin | null, args: Record<string, unknown> = {}) {
  return render(
    <UDIChatProvider>
      <Ready />
      <PluginsProvider plugins={p ? [p] : []}>
        <PluginView card={{ tool: 'chronicle_timeline', args }} />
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
