/**
 * @vitest-environment jsdom
 *
 * The Filters bar: each chip opens a popover holding its filter's controls,
 * with the entity/field fixed (shown as text), a "Clear all" that keeps the
 * filter in place (its chip reads "All"), and a "Remove filter" that takes the
 * chip away.
 */
import { describe, it, expect } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect, type ReactNode } from 'react';
import {
  UDIChatProvider,
  useDataFiltersStore,
  useDataPackage,
  useDataPackageStore,
} from '@/app/UDIChatContext';
import type { DataPackage, DataFieldDomain } from '@/types/dataPackage';
import type { StoreApi } from 'zustand/vanilla';
import type { DataFiltersState } from '../stores/dataFiltersStore';
import { FilterToolbar } from './FilterToolbar';
import { FilterControls } from './FilterControls';

const pkg = {
  'udi:path': 'data',
  resources: [
    {
      name: 'datasets',
      path: 'datasets.csv',
      schema: {
        fields: [
          { name: 'assay_type', 'udi:data_type': 'nominal' },
          { name: 'file_size', 'udi:data_type': 'quantitative' },
        ],
      },
    },
  ],
} as unknown as DataPackage;

const domains: DataFieldDomain[] = [
  {
    entity: 'datasets',
    field: 'assay_type',
    type: 'point',
    fieldDescription: '',
    domain: { values: ['AF', 'CODEX', 'MIBI'] },
  },
  {
    entity: 'datasets',
    field: 'file_size',
    type: 'interval',
    fieldDescription: '',
    domain: { min: 0, max: 100 },
  },
];

let filters: StoreApi<DataFiltersState>;

function Harness({ children }: { children: ReactNode }) {
  const dataPackageStore = useDataPackageStore();
  const dataFiltersStore = useDataFiltersStore();
  const loadingPhase = useDataPackage((s) => s.loadingPhase);
  useEffect(() => {
    filters = dataFiltersStore;
    dataPackageStore.setState({
      dataPackage: pkg,
      dataFieldDomains: domains,
      sourceFields: { datasets: ['assay_type', 'file_size'] },
      categoricalSourceFields: { datasets: ['assay_type'] },
      quantitativeSourceFields: { datasets: ['file_size'] },
      entityNames: ['datasets'],
      loadingPhase: 'ready',
    });
    const store = dataFiltersStore.getState();
    store.setDataSelection('col:datasets.assay_type', {
      dataSourceKey: 'datasets',
      type: 'point',
      selection: { assay_type: ['CODEX', 'MIBI'] },
    });
    store.setDataSelection('col:datasets.file_size', {
      dataSourceKey: 'datasets',
      type: 'interval',
      selection: { file_size: [10, 50] },
    });
  }, [dataPackageStore, dataFiltersStore]);
  return loadingPhase === 'ready' ? <>{children}</> : null;
}

function renderToolbar({
  readOnly = false,
  children,
}: { readOnly?: boolean; children?: ReactNode } = {}) {
  return render(
    <UDIChatProvider readOnly={readOnly}>
      <Harness>
        <FilterToolbar />
        {children}
      </Harness>
    </UDIChatProvider>,
  );
}

const assayChip = () => screen.getByRole('button', { name: /Assay Type/ });

describe('FilterToolbar', () => {
  it('opens a filter popover whose entity and field are fixed', async () => {
    renderToolbar();
    await userEvent.click(assayChip());

    // Shown as text, not as disabled pickers.
    expect(screen.queryByRole('combobox')).toBeNull();
    expect(screen.getByRole('dialog')).toHaveTextContent('Filtering Datasets › Assay Type');
    // The values are still editable.
    expect(screen.getByRole('checkbox', { name: 'CODEX' })).toBeChecked();
  });

  it('selects every value, then none, from the select-all row; both read All', async () => {
    renderToolbar();
    await userEvent.click(assayChip());
    const selectAll = screen.getByRole('checkbox', { name: '2 of 3 selected' });
    expect(selectAll).toHaveAttribute('aria-checked', 'mixed');
    const assay = () => filters.getState().dataSelections['col:datasets.assay_type'].selection;

    // From mixed, a click checks the rest.
    await userEvent.click(selectAll);
    expect(assay()).toEqual({ assay_type: ['AF', 'CODEX', 'MIBI'] });
    expect(screen.getByRole('checkbox', { name: '3 of 3 selected' })).toBeChecked();
    expect(assayChip()).toHaveTextContent('All');
    expect(assayChip()).not.toHaveTextContent('CODEX');

    // From all, none: the filter stays, all-inclusive.
    await userEvent.click(screen.getByRole('checkbox', { name: '3 of 3 selected' }));
    expect(assay()).toEqual({ assay_type: [] });
    expect(screen.getByRole('checkbox', { name: '0 of 3 selected' })).not.toBeChecked();
    expect(assayChip()).toHaveTextContent('All');
  });

  it('asks before Remove filter takes the chip away', async () => {
    renderToolbar();
    await userEvent.click(assayChip());
    await userEvent.click(screen.getByRole('button', { name: 'Remove filter' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(assayChip()).toBeTruthy();
    expect(filters.getState().removedFilters['col:datasets.assay_type']).toBeUndefined();

    await userEvent.click(assayChip());
    await userEvent.click(screen.getByRole('button', { name: 'Remove filter' }));
    expect(screen.getByText('Remove the Assay Type filter?')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(screen.queryByRole('button', { name: /Assay Type/ })).toBeNull();
    expect(filters.getState().removedFilters['col:datasets.assay_type']).toBe(true);
  });

  it('Clear All clears every filter and keeps every chip', async () => {
    renderToolbar();
    await userEvent.click(screen.getByRole('button', { name: 'Clear All' }));

    expect(assayChip()).toHaveTextContent('All');
    expect(screen.getByRole('button', { name: /File Size/ })).toHaveTextContent('All');
  });

  it("strikes through the agent's value once the filter moves off it", () => {
    renderToolbar();
    const agentValue = (values: string[]) => ({
      dataSourceKey: 'datasets',
      type: 'point' as const,
      selection: { assay_type: values },
    });
    act(() =>
      filters.setState({ agentSelections: { 'col:datasets.assay_type': agentValue(['AF']) } }),
    );
    expect(assayChip()).toHaveAttribute('data-changed');
    expect(assayChip().querySelector('s')).toHaveTextContent('changed from AF');

    // Back on the agent's value, in any order: no longer changed.
    act(() =>
      filters.setState({
        agentSelections: { 'col:datasets.assay_type': agentValue(['MIBI', 'CODEX']) },
      }),
    );
    expect(assayChip()).not.toHaveAttribute('data-changed');
    expect(assayChip().querySelector('s')).toBeNull();
  });

  it('links a chip and its chat widget on hover, each lighting the other', async () => {
    renderToolbar();
    await userEvent.hover(assayChip());
    expect(filters.getState().hoveredFilter).toEqual({
      id: 'col:datasets.assay_type',
      from: 'toolbar',
    });
    // Hovering from the toolbar lights the chat widget, not the chip itself.
    expect(assayChip()).not.toHaveAttribute('data-linked');
    await userEvent.unhover(assayChip());
    expect(filters.getState().hoveredFilter).toBeNull();

    // The chat widget hovered: its chip lights.
    act(() => filters.getState().setHoveredFilter({ id: 'col:datasets.assay_type', from: 'chat' }));
    expect(assayChip()).toHaveAttribute('data-linked');
    expect(screen.getByRole('button', { name: /File Size/ })).not.toHaveAttribute('data-linked');
  });

  it('edits a range by typing its bounds, with no Clear all beside its reset', async () => {
    renderToolbar();
    await userEvent.click(screen.getByRole('button', { name: /File Size/ }));
    expect(screen.queryByRole('button', { name: 'Clear all' })).toBeNull();

    const range = () => filters.getState().dataSelections['col:datasets.file_size'].selection;
    const min = screen.getByRole('spinbutton', { name: 'Minimum file_size' });
    const max = screen.getByRole('spinbutton', { name: 'Maximum file_size' });
    await userEvent.clear(min);
    await userEvent.type(min, '20{Enter}');
    expect(range()).toEqual({ file_size: [20, 50] });

    // Past the other bound: stops at it.
    await userEvent.clear(max);
    await userEvent.type(max, '5{Enter}');
    expect(range()).toEqual({ file_size: [20, 20] });
    expect(max).toHaveValue(20);

    // Past the extent: the extent's end.
    await userEvent.clear(max);
    await userEvent.type(max, '500{Enter}');
    expect(range()).toEqual({ file_size: [20, 100] });
    expect(max).toHaveValue(100);

    // The field spans 0–100, so bounds are whole numbers, as a stratifier's
    // cut points are (cutPrecision).
    await userEvent.clear(min);
    await userEvent.type(min, '30.6{Enter}');
    expect(range()).toEqual({ file_size: [31, 100] });

    // A step (spinner or arrow key) applies at once, without Enter or blur.
    // Browsers report one with no inputType, as fireEvent.change does here.
    fireEvent.change(max, { target: { value: '99' } });
    expect(range()).toEqual({ file_size: [31, 99] });
    // Stepping past the extent stops at it, and the box says so.
    fireEvent.change(max, { target: { value: '101' } });
    fireEvent.change(max, { target: { value: '102' } });
    expect(range()).toEqual({ file_size: [31, 100] });
    expect(max).toHaveValue(100);

    // Emptied, or Escape: the edit is dropped.
    await userEvent.clear(min);
    await userEvent.tab();
    expect(range()).toEqual({ file_size: [31, 100] });
    expect(min).toHaveValue(31);
    await userEvent.type(min, '5{Escape}');
    expect(range()).toEqual({ file_size: [31, 100] });
  });

  // The chat widget renders the same filter at the same time. A label whose id
  // matched the widget's checkbox toggled that one: a click outside the
  // popover, which closed it.
  it('toggles from a value label without closing, beside the chat widget', async () => {
    const assay = {
      dataSourceKey: 'datasets',
      type: 'point' as const,
      selection: { assay_type: ['CODEX', 'MIBI'] },
    };
    renderToolbar({
      children: (
        <FilterControls filterId="col:datasets.assay_type" selection={assay} tweakable={false} />
      ),
    });
    await userEvent.click(assayChip());
    const popover = screen.getByRole('dialog');
    // Each label points into its own popover, not at the widget's checkbox.
    for (const label of popover.querySelectorAll('label')) {
      expect(popover.contains(document.getElementById(label.htmlFor))).toBe(true);
    }
    await userEvent.click(within(popover).getByText('AF'));

    expect(screen.getByRole('dialog')).toBe(popover);
    expect(filters.getState().dataSelections['col:datasets.assay_type'].selection).toEqual({
      assay_type: ['CODEX', 'MIBI', 'AF'],
    });
  });

  it('offers Remove in read-only too', async () => {
    renderToolbar({ readOnly: true });
    await userEvent.click(assayChip());
    await userEvent.click(screen.getByRole('button', { name: 'Remove filter' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(screen.queryByRole('button', { name: /Assay Type/ })).toBeNull();
    expect(filters.getState().removedFilters['col:datasets.assay_type']).toBe(true);
  });
});
