import { describe, expect, it, vi } from 'vitest';
import {
  filteredValue,
  isFilteredTo,
  lockedValue,
  toggleFilter,
  type ColumnFilter,
  type HostFilter,
} from './filters';

const diagnosis = { entity: 'Demographics', field: 'diagnosis_type_cohort' };

describe('host filters', () => {
  // The host may spell the table its own way.
  const filters: ColumnFilter[] = [
    { entity: 'demographics', field: 'diagnosis_type_cohort', values: ['Medulloblastoma'] },
    { entity: 'Patient', field: 'research_id', values: ['C2', 'C1'] },
  ];

  it('reads the one value a column is filtered to', () => {
    expect(filteredValue(filters, diagnosis)).toBe('Medulloblastoma');
    expect(filteredValue(filters, { entity: 'Patient', field: 'research_id' })).toBeNull();
    expect(filteredValue(filters, null)).toBeNull();
  });

  it('matches a filter regardless of value order', () => {
    const pinned = { entity: 'Patient', field: 'research_id', values: ['C1', 'C2'] };
    expect(isFilteredTo(filters, pinned)).toBe(true);
    expect(isFilteredTo(filters, { ...pinned, values: ['C1'] })).toBe(false);
    expect(isFilteredTo(filters, { ...diagnosis, range: [0, 1] })).toBe(false);
  });

  it('sets a filter, or takes it off when it is already in place', () => {
    const onFilter = vi.fn();
    toggleFilter(filters, onFilter, { ...diagnosis, values: ['ATRT'] });
    expect(onFilter).toHaveBeenLastCalledWith('Demographics', 'diagnosis_type_cohort', {
      values: ['ATRT'],
    });
    toggleFilter(filters, onFilter, { ...diagnosis, values: ['Medulloblastoma'] });
    expect(onFilter).toHaveBeenLastCalledWith('Demographics', 'diagnosis_type_cohort', null);
  });
});

describe("the page's read-only filters", () => {
  const patient = { entity: 'Patient', field: 'research_id' };
  const page: HostFilter[] = [
    { ...diagnosis, values: ['ATRT'], readOnly: true },
    { ...patient, values: ['C1'], readOnly: true },
  ];

  it('locks a picker to the value the page set, never to an editable one', () => {
    expect(lockedValue(page, diagnosis)).toBe('ATRT');
    expect(filteredValue(page, diagnosis)).toBeNull();
    expect(lockedValue([{ ...patient, values: ['C1', 'C2'], readOnly: true }], patient)).toBe(
      '2 values',
    );
    expect(lockedValue([{ ...diagnosis, values: ['ATRT'] }], diagnosis)).toBeNull();
  });

  it('toggles only the filter onFilter set, on top of the page one', () => {
    const onFilter = vi.fn();
    const me = { ...patient, values: ['C1'] };
    expect(isFilteredTo(page, me)).toBe(false);
    toggleFilter(page, onFilter, me);
    expect(onFilter).toHaveBeenLastCalledWith('Patient', 'research_id', { values: ['C1'] });

    const both = [...page, me];
    expect(isFilteredTo(both, me)).toBe(true);
    toggleFilter(both, onFilter, me);
    expect(onFilter).toHaveBeenLastCalledWith('Patient', 'research_id', null);
  });
});
