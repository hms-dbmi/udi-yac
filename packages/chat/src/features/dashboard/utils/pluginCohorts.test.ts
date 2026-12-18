import { describe, expect, it, vi } from 'vitest';
import { createDataPackageStore } from '@/features/data-package';
import type { DataPackage } from '@/types/dataPackage';
import { createDashboardStore } from '../stores/dashboardStore';
import { createDataFiltersStore } from '../stores/dataFiltersStore';
import {
  PLUGIN_ROW_CAP,
  applyPluginFilter,
  pluginFilters,
  pluginQuery,
  readSplitBy,
  resolveCohorts,
} from './pluginCohorts';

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
        fields: [
          { name: 'research_id', type: 'string' },
          { name: 'gender', type: 'string' },
        ],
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

describe('pluginQuery', () => {
  const all = [{ id: 'all', label: 'All', entity: 'Patient', keys: ['a'] }];

  it('lifts the tab filters to the subject and asks for the plugin row cap', async () => {
    queryData.mockReset().mockResolvedValueOnce(rows([{ research_id: 'a' }]));
    const s = stores();
    s.dataFilters.getState().setFilter('col:Demographics.gender', {
      dataSourceKey: 'Demographics',
      type: 'point',
      selection: { gender: ['Female'] },
    });
    // Named as another package might spell it.
    await expect(
      pluginQuery(s, 'tab-1', 'patient', all, { source: 'demographics' }),
    ).resolves.toEqual([{ research_id: 'a' }]);
    const [spec, selections, options] = queryData.mock.calls[0];
    expect(spec.source).toEqual([{ name: 'Demographics', source: './data/pcx/demographics.csv' }]);
    // A row-level filter on the plugin's own table still keeps every row of
    // a matching patient: it reaches the table through the subject.
    expect(spec.transformation[0].filter).toMatchObject({
      name: 'col:Demographics.gender',
      match: 'any',
    });
    expect(spec.transformation[0].filter.entityRelationship).toBeTruthy();
    expect(selections['col:Demographics.gender']).toBeTruthy();
    expect(options).toEqual({ displayDataOnly: true, scope: 'tab-1', rowCap: PLUGIN_ROW_CAP });
  });

  it("keeps a filter on the subject's own table", async () => {
    queryData.mockReset().mockResolvedValueOnce(rows([{ research_id: 'a' }]));
    const s = stores();
    s.dataFilters.getState().setFilter('col:Patient.research_id', {
      dataSourceKey: 'Patient',
      type: 'point',
      selection: { research_id: ['a'] },
    });
    await pluginQuery(s, '', 'Patient', all, { source: ['Patient', 'Demographics'] });
    const [spec] = queryData.mock.calls[0];
    expect(spec.transformation.map((t: { in: string }) => t.in)).toEqual([
      'Patient',
      'Demographics',
    ]);
    expect(spec.transformation[0].filter.entityRelationship).toEqual({
      originKey: 'research_id',
      targetKey: 'research_id',
    });
  });

  it('fails rather than return part of a table the server cut', async () => {
    queryData.mockReset().mockResolvedValueOnce({
      ...rows([{ research_id: 'a' }]),
      truncated: { cap: 50000, sampled: false },
    });
    await expect(pluginQuery(stores(), '', 'Patient', all, { source: 'Patient' })).rejects.toThrow(
      /more rows for these subjects than the server returns at once \(50000\)/,
    );
  });

  it('reads nothing when the filters keep no one', async () => {
    queryData.mockReset();
    const none = [{ ...all[0], keys: [] }];
    await expect(
      pluginQuery(stores(), '', 'Patient', none, { source: 'Patient' }),
    ).resolves.toEqual([]);
    expect(queryData).not.toHaveBeenCalled();
  });
});

describe('applyPluginFilter', () => {
  it('sets a column filter the plugin reads back, and removes it', () => {
    const s = stores();
    applyPluginFilter(s, 'demographics', 'gender', { values: ['Female'] }, 4);
    const df = s.dataFilters.getState();
    expect(df.dataSelections['col:Demographics.gender']).toEqual({
      dataSourceKey: 'Demographics',
      type: 'point',
      selection: { gender: ['Female'] },
    });
    expect(df.filterOrigins['col:Demographics.gender']).toBe('plugin');
    expect(df.brushAnchors['col:Demographics.gender']).toBe(4);
    expect(pluginFilters(s)).toEqual([
      { entity: 'Demographics', field: 'gender', values: ['Female'], origin: 'plugin' },
    ]);

    applyPluginFilter(s, 'Demographics', 'gender', null, 5);
    expect(pluginFilters(s)).toEqual([]);
  });

  const hostGender = { id: 'g', dataSourceKey: 'Demographics', type: 'point' as const };
  const male = { ...hostGender, selection: { gender: ['Male'] } };

  it('works on top of a separate host filter on the same column, never on it', () => {
    const s = stores();
    s.dataFilters.getState().applyExternalFilters([male]);
    const host = {
      entity: 'Demographics',
      field: 'gender',
      values: ['Male'],
      origin: 'host',
      readOnly: true,
    };
    expect(pluginFilters(s)).toEqual([host]);

    applyPluginFilter(s, 'Demographics', 'gender', { values: ['Female'] }, 1);
    expect(pluginFilters(s)).toEqual([
      host,
      { entity: 'Demographics', field: 'gender', values: ['Female'], origin: 'plugin' },
    ]);

    // Taking the plugin's filter off leaves the host's in place.
    applyPluginFilter(s, 'Demographics', 'gender', null, 2);
    expect(pluginFilters(s)).toEqual([host]);
    applyPluginFilter(s, 'Demographics', 'gender', null, 3);
    expect(pluginFilters(s)).toEqual([host]);
  });

  it('replaces or clears a shared host filter, which reads as writable', () => {
    const s = stores();
    s.dataFilters.getState().applyExternalFilters([male], 'shared');
    expect(pluginFilters(s)).toEqual([
      { entity: 'Demographics', field: 'gender', values: ['Male'], origin: 'host' },
    ]);

    applyPluginFilter(s, 'Demographics', 'gender', { values: ['Female'] }, 1);
    expect(pluginFilters(s)).toEqual([
      { entity: 'Demographics', field: 'gender', values: ['Female'], origin: 'plugin' },
    ]);

    const t = stores();
    t.dataFilters.getState().applyExternalFilters([male], 'shared');
    applyPluginFilter(t, 'Demographics', 'gender', null, 1);
    expect(pluginFilters(t)).toEqual([]);
  });

  it('clears a chat filter on the column, leaving its chip as All', () => {
    const s = stores();
    s.dataFilters.getState().setFilter('col:Demographics.gender', {
      dataSourceKey: 'Demographics',
      type: 'point',
      selection: { gender: ['Male'] },
    });
    expect(pluginFilters(s)).toEqual([
      { entity: 'Demographics', field: 'gender', values: ['Male'], origin: 'chat' },
    ]);

    applyPluginFilter(s, 'Demographics', 'gender', null, 1);
    expect(pluginFilters(s)).toEqual([]);
    expect(s.dataFilters.getState().dataSelections['col:Demographics.gender']).toEqual({
      dataSourceKey: 'Demographics',
      type: 'point',
      selection: { gender: [] },
    });
  });

  it('ignores a column the package lacks', () => {
    const s = stores();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    applyPluginFilter(s, 'Demographics', 'shoe_size', { values: ['9'] }, 0);
    applyPluginFilter(s, 'Shoes', 'size', { values: ['9'] }, 0);
    expect(s.dataFilters.getState().dataSelections).toEqual({});
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });
});
