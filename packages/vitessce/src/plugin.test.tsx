// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createVitesscePlugin, type FetchConfig, type Row } from './plugin';

vi.mock('vitessce', () => ({
  Vitessce: ({ height }: { height: number }) => <div data-testid="vitessce">{height}</div>,
}));

// jsdom lays nothing out: every stage measures 400px.
class FixedResizeObserver {
  callback: ResizeObserverCallback;
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }
  observe() {
    this.callback([{ contentRect: { height: 400 } }] as never, this as never);
  }
  unobserve() {}
  disconnect() {}
}

const ROWS: Row[] = [
  { hubmap_id: 'HBM1', dataset_type: 'CODEX', vis: true },
  { hubmap_id: 'HBM2', dataset_type: 'Visium', vis: true },
  { hubmap_id: 'HBM3', dataset_type: 'RNAseq', vis: false },
];

function setup(
  props: Partial<{
    args: Record<string, unknown>;
    rows: Row[];
    fetchConfig: FetchConfig;
    filters: { entity: string; field: string; values?: string[]; readOnly?: boolean }[];
    hidden: boolean;
  }> = {},
) {
  const fetchConfig = vi.fn<FetchConfig>(props.fetchConfig ?? (() => Promise.resolve({})));
  const plugin = createVitesscePlugin({
    subject: 'datasets',
    idField: 'hubmap_id',
    columns: ['hubmap_id', 'dataset_type'],
    hasVisualization: (r) => r.vis === true,
    fetchConfig,
  });
  const setArgs = vi.fn();
  const onFilter = vi.fn();
  const rows = props.rows ?? ROWS;
  const element = (hidden = props.hidden ?? false) => (
    <plugin.Component
      args={props.args ?? {}}
      query={() => Promise.resolve(rows)}
      filters={props.filters ?? []}
      onFilter={onFilter}
      setArgs={setArgs}
      hidden={hidden}
    />
  );
  const view = render(element());
  return { plugin, fetchConfig, setArgs, onFilter, element, view };
}

beforeEach(() => vi.stubGlobal('ResizeObserver', FixedResizeObserver));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('createVitesscePlugin', () => {
  it('declares a tool the agent accepts', () => {
    const { plugin } = setup();
    const [tool] = plugin.tools;
    expect(plugin).toMatchObject({ id: 'vitessce', subject: 'datasets' });
    expect(tool.name).toMatch(/^[A-Za-z][A-Za-z0-9_-]{0,63}$/);
    expect(tool.description.length).toBeLessThanOrEqual(1000);
    expect(JSON.stringify(tool.parameters)).not.toMatch(/split_by|"pattern"|"\$id"|"\$ref"/);
  });
});

describe('the datasets card', () => {
  it('lists the datasets the host says have a visualization, and searches them', async () => {
    setup();
    expect(await screen.findByText('HBM1')).toBeTruthy();
    expect(screen.getByText('Visium')).toBeTruthy();
    expect(screen.queryByText('HBM3')).toBeNull();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'visium' } });
    expect(screen.queryByText('HBM1')).toBeNull();
    expect(screen.getByText('1 of 2')).toBeTruthy();
  });

  it("saves the pick in the card's args and shows its visualization", async () => {
    const { fetchConfig, setArgs } = setup({ args: { other: 1 } });
    fireEvent.click(await screen.findByText('HBM2'));
    expect(setArgs).toHaveBeenCalledWith({ other: 1, dataset_id: 'HBM2' });
    expect(fetchConfig).toHaveBeenCalledWith({
      id: 'HBM2',
      row: ROWS[1],
      signal: expect.any(AbortSignal),
    });
    expect((await screen.findByTestId('vitessce')).textContent).toBe('400');
  });

  it('opens on the dataset the args name', async () => {
    setup({ args: { dataset_id: 'HBM1' } });
    expect(await screen.findByTestId('vitessce')).toBeTruthy();
    expect(screen.getByRole('button', { pressed: true }).textContent).toContain('HBM1');
  });

  it('says when a dataset has no visualization, or fetching it failed', async () => {
    setup({ args: { dataset_id: 'HBM1' }, fetchConfig: () => Promise.resolve(null) });
    expect(await screen.findByText('HBM1 has no visualization.')).toBeTruthy();
    cleanup();
    setup({ args: { dataset_id: 'HBM1' }, fetchConfig: () => Promise.reject(new Error('down')) });
    expect(await screen.findByText('down')).toBeTruthy();
  });

  it("says when the tab's filters drop the picked dataset", async () => {
    setup({ args: { dataset_id: 'HBM9' } });
    expect(await screen.findByText(/HBM9 isn’t among the datasets/)).toBeTruthy();
  });

  it('filters the tab to the picked dataset, and back', async () => {
    const { onFilter } = setup({ args: { dataset_id: 'HBM1' } });
    fireEvent.click(await screen.findByText('filter to this dataset'));
    expect(onFilter).toHaveBeenCalledWith('datasets', 'hubmap_id', { values: ['HBM1'] });
    cleanup();
    const filtered = setup({
      args: { dataset_id: 'HBM1' },
      filters: [{ entity: 'datasets', field: 'hubmap_id', values: ['HBM1'] }],
    });
    fireEvent.click(await screen.findByText('stop filtering to this dataset'));
    expect(filtered.onFilter).toHaveBeenCalledWith('datasets', 'hubmap_id', null);
  });

  it("filters on top of the page's own filter, which it can't take off", async () => {
    const { onFilter } = setup({
      args: { dataset_id: 'HBM1' },
      filters: [{ entity: 'datasets', field: 'hubmap_id', values: ['HBM1'], readOnly: true }],
    });
    fireEvent.click(await screen.findByText('filter to this dataset'));
    expect(onFilter).toHaveBeenCalledWith('datasets', 'hubmap_id', { values: ['HBM1'] });
  });

  it('warns while more than one view is open, until dismissed', async () => {
    setup({ args: { dataset_id: 'HBM1' } });
    await screen.findByTestId('vitessce');
    expect(screen.queryByRole('status')).toBeNull();
    setup({ args: { dataset_id: 'HBM2' } });
    expect(await screen.findAllByRole('status')).toHaveLength(2);
    fireEvent.click(screen.getAllByLabelText('Dismiss')[0]);
    expect(screen.getAllByRole('status')).toHaveLength(1);
  });

  it('lets go of the viewer in a hidden tab, keeping the list and the pick', async () => {
    const { view, element } = setup({ args: { dataset_id: 'HBM1' } });
    await screen.findByTestId('vitessce');
    await act(async () => view.rerender(element(true)));
    expect(screen.queryByTestId('vitessce')).toBeNull();
    expect(screen.getByRole('button', { pressed: true }).textContent).toContain('HBM1');
    await act(async () => view.rerender(element(false)));
    expect(await screen.findByTestId('vitessce')).toBeTruthy();
  });
});
