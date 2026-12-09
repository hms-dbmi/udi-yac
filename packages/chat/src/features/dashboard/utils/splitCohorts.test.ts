import { describe, expect, it } from 'vitest';
import { stratumLabel, type Grouping } from './grouping';
import { splitCohorts } from './splitCohorts';

const cuts: Grouping = { type: 'quantitative', cuts: [5, 10] };
const nominal = (other: string | null): Grouping => ({
  type: 'nominal',
  groups: [{ label: 'White', values: ['White'] }],
  other,
});

describe('stratumLabel', () => {
  it('cuts half-open on the right, like udiagent.stratify', () => {
    expect(stratumLabel(cuts, 4.9)).toBe('< 5');
    expect(stratumLabel(cuts, 5)).toBe('5–10');
    expect(stratumLabel(cuts, 10)).toBe('≥ 10');
    expect(stratumLabel(cuts, '7')).toBe('5–10');
    expect(stratumLabel(cuts, 'n/a')).toBeNull();
  });

  it('puts unclaimed values in other, or nowhere when other is null', () => {
    expect(stratumLabel(nominal('Other'), 'White')).toBe('White');
    expect(stratumLabel(nominal('Other'), 'Asian')).toBe('Other');
    expect(stratumLabel(nominal(null), 'Asian')).toBeNull();
  });

  it('drops missing values, and uses the value itself without a grouping', () => {
    expect(stratumLabel(null, null)).toBeNull();
    expect(stratumLabel(nominal('Other'), '')).toBeNull();
    expect(stratumLabel(null, 'Male')).toBe('Male');
  });
});

describe('splitCohorts', () => {
  const pairs = [
    { key: 'a', value: 'Female' },
    { key: 'b', value: 'Male' },
    { key: 'c', value: 'Male' },
    { key: 'd', value: 'Female' },
    { key: 'e', value: null },
  ];

  it('makes one cohort per value, keeping only the subjects the filters keep', () => {
    const cohorts = splitCohorts(pairs, null, new Set(['a', 'b', 'c', 'e']), 'Patient');
    expect(cohorts).toEqual([
      { id: 'Female', label: 'Female', entity: 'Patient', keys: ['a'] },
      { id: 'Male', label: 'Male', entity: 'Patient', keys: ['b', 'c'] },
    ]);
  });

  it('orders values as the charts do, whatever order the rows come in', () => {
    const rows = ['Unknown', 'Male', 'Stage 10', 'Female', 'Stage 2'].map((value, i) => ({
      key: String(i),
      value,
    }));
    const cohorts = splitCohorts(rows, null, new Set(['0', '1', '2', '3', '4']), 'Patient');
    expect(cohorts.map((c) => c.label)).toEqual([
      'Female',
      'Male',
      'Stage 2',
      'Stage 10',
      'Unknown',
    ]);
  });

  it('follows the grouping order and drops empty strata', () => {
    const grouping: Grouping = {
      type: 'nominal',
      groups: [
        { label: 'Men', values: ['Male'] },
        { label: 'Nobody', values: ['Other'] },
      ],
      other: 'Everyone else',
    };
    const cohorts = splitCohorts(pairs, grouping, new Set(['a', 'b', 'c', 'd']), 'Patient');
    expect(cohorts.map((c) => [c.label, c.keys])).toEqual([
      ['Men', ['b', 'c']],
      ['Everyone else', ['a', 'd']],
    ]);
  });

  it('gives each cohort the filter that selects its stratum', () => {
    const column = { entity: 'Demographics', field: 'race' };
    const grouped = splitCohorts(
      [
        { key: 'a', value: 'White' },
        { key: 'b', value: 'Asian' },
        { key: 'c', value: 'Black' }, // not kept, but Other still names it
      ],
      nominal('Other'),
      new Set(['a', 'b']),
      'Patient',
      column,
    );
    expect(grouped.map((c) => c.filter)).toEqual([
      { ...column, values: ['White'] },
      { ...column, values: ['Asian', 'Black'] },
    ]);

    const age = { entity: 'Demographics', field: 'age' };
    const ranges = splitCohorts(
      [3, 4.5, 5, 9, 12].map((value, i) => ({ key: String(i), value })),
      cuts,
      new Set(['0', '1', '2', '3', '4']),
      'Patient',
      age,
    );
    // Closed ranges of what was seen: 5 belongs to 5–10, never to < 5.
    expect(ranges.map((c) => [c.label, c.filter])).toEqual([
      ['< 5', { ...age, range: [3, 4.5] }],
      ['5–10', { ...age, range: [5, 9] }],
      ['≥ 10', { ...age, range: [12, 12] }],
    ]);
    expect(splitCohorts(pairs, null, new Set(['a']), 'Patient')[0].filter).toBeUndefined();
  });
});
