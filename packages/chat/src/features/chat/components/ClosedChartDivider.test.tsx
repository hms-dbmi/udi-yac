/**
 * @vitest-environment jsdom
 *
 * The chat's "You closed …" divider: Undo puts the chart back, and the
 * divider goes once the chart is open again, however it was reopened.
 */
import { useEffect } from 'react';
import type { StoreApi } from 'zustand/vanilla';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UDIChatProvider, useDashboardStore, useMemoryBankStore } from '@/app/UDIChatContext';
import type { DashboardState } from '@/features/dashboard';
import type { UDIGrammar } from 'udi-toolkit/react';
import { ClosedChartDivider } from './ClosedChartDivider';

const spec = {
  source: { name: 'donors', source: 'donors.csv' },
  transformation: [{ groupby: 'sex' }, { rollup: { donor_count: { op: 'count' } } }],
  representation: {
    mark: 'bar',
    mapping: [
      { encoding: 'x', field: 'sex', type: 'nominal' },
      { encoding: 'y', field: 'donor_count', type: 'quantitative' },
    ],
  },
} as unknown as UDIGrammar;

let dashboard: StoreApi<DashboardState>;

function Harness() {
  const store = useDashboardStore();
  const memoryBank = useMemoryBankStore();
  useEffect(() => {
    dashboard = store;
    store.getState().addActiveVisualization(0, 0, spec, 'prompt', null, 'Donor Count by Sex');
    store.getState().closeVisualization('0-0', memoryBank, { at: 1, time: 0 });
  }, [store, memoryBank]);
  return <ClosedChartDivider vizKey="0-0" />;
}

describe('ClosedChartDivider', () => {
  it('names the chart, and Undo reopens it and removes the divider', async () => {
    const user = userEvent.setup();
    render(
      <UDIChatProvider>
        <Harness />
      </UDIChatProvider>,
    );
    expect(await screen.findByText(/You closed .+ by Sex/)).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Undo' }));

    expect(dashboard.getState().activeVisualizations.has('0-0')).toBe(true);
    expect(screen.queryByText(/You closed/)).toBeNull();
  });
});
