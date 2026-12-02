import { describe, expect, it, vi } from 'vitest';
import { createDataPackageStore } from '@/features/data-package';
import type { DataPackage } from '@/types/dataPackage';
import { createDashboardStore } from '../stores/dashboardStore';
import { createDataFiltersStore } from '../stores/dataFiltersStore';
import { readSplitBy, resolveCohorts } from './pluginCohorts';

const queryData = vi.hoisted(() => vi.fn());
vi.mock('udi-toolkit/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('udi-toolkit/react')>()),
  queryData,
}));

const pkg = {
  name: 'pcx',
  'udi:path': './data/pcx/',
  resources: [
    { name: 'Patient', path: 'patient.csv', schema: { fields: [], primaryKey: ['research_id'] } },
    {
      name: 'Demographics',
      path: 'demographics.csv',
      schema: {
        fields: [],
        foreignKeys: [
          { fields: ['research_id'], reference: { resource: 'Patient', fields: ['research_id'] } },
        ],
      },
    },
  ],
} as unknown as DataPackage;

function stores() {
  const dataPackage = createDataPackageStore();
  dataPackage.setState({ dataPackage: pkg });
  return { dashboard: createDashboardStore(), dataFilters: createDataFiltersStore(), dataPackage };
}

const rows = (displayData: Record<string, unknown>[]) => ({
  displayData,
  allData: [],
  isSubset: false,
});

describe('resolveCohorts', () => {
  it('lists the kept subjects as one cohort without a split', async () => {
    queryData.mockReset().mockResolvedValueOnce(rows([{ research_id: 'C1' }, { research_id: 2 }]));
    const cohorts = await resolveCohorts(stores(), 'tab-1', 'Patient');
    expect(cohorts).toEqual([{ id: 'all', label: 'All', entity: 'Patient', keys: ['C1', '2'] }]);
    expect(queryData.mock.calls[0][2]).toEqual({ displayDataOnly: true, scope: 'tab-1' });
  });

  it('splits the kept subjects by a column of a linked table, grouped', async () => {
    queryData
      .mockReset()
      .mockResolvedValueOnce(
        rows([{ research_id: 'a' }, { research_id: 'b' }, { research_id: 'c' }]),
      )
      .mockResolvedValueOnce(
        rows([
          { research_id: 'a', gender: 'Female' },
          { research_id: 'b', gender: 'Male' },
          { research_id: 'c', gender: 'Male' },
          { research_id: 'z', gender: 'Female' }, // not kept by the filters
        ]),
      );
    const split = readSplitBy({ split_by: { entity: 'Demographics', field: 'gender' } });
    const cohorts = await resolveCohorts(stores(), '', 'Patient', split);
    expect(cohorts.map((c) => [c.label, c.keys])).toEqual([
      ['Female', ['a']],
      ['Male', ['b', 'c']],
    ]);
    const [spec] = queryData.mock.calls[1];
    expect(spec.source.name).toBe('Demographics');
    expect(spec.transformation[0]).toEqual({ groupby: ['research_id', 'gender'] });
  });

  it('reads split_by only when it names a table and a column', () => {
    expect(readSplitBy({})).toBeNull();
    expect(readSplitBy({ split_by: { entity: 'Demographics' } })).toBeNull();
  });
});
