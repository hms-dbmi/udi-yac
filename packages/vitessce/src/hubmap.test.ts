import { afterEach, describe, expect, it, vi } from 'vitest';
import { hubmapFetchConfig, hubmapHasVisualization, hubmapVitessce } from './hubmap';

const answer = (body: unknown, status = 200) =>
  vi.fn(() => Promise.resolve(new Response(JSON.stringify(body), { status })));
const input = (row: Record<string, unknown>) => ({
  id: 'HBM1',
  row,
  signal: new AbortController().signal,
});

afterEach(() => vi.unstubAllGlobals());

describe('hubmapFetchConfig', () => {
  it("asks the portal for the dataset's config by uuid", async () => {
    const fetch = answer({ layout: [] });
    vi.stubGlobal('fetch', fetch);
    const config = await hubmapFetchConfig('http://localhost:5001/')(input({ uuid: 'abc' }));
    expect(config).toEqual({ layout: [] });
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:5001/browse/dataset/abc.vitessce.json',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it('passes on null, which the portal answers for a dataset without one', async () => {
    vi.stubGlobal('fetch', answer(null));
    expect(await hubmapFetchConfig()(input({ uuid: 'abc' }))).toBeNull();
  });

  it('shows the first of a multi-dataset list', async () => {
    vi.stubGlobal('fetch', answer([{ name: 'one' }, { name: 'two' }]));
    expect(await hubmapFetchConfig()(input({ uuid: 'abc' }))).toEqual({ name: 'one' });
  });

  it('fails on an error status or a row without a uuid', async () => {
    vi.stubGlobal('fetch', answer({}, 500));
    await expect(hubmapFetchConfig()(input({ uuid: 'abc' }))).rejects.toThrow('500');
    await expect(hubmapFetchConfig()(input({}))).rejects.toThrow('no uuid');
  });
});

describe('hubmapHasVisualization', () => {
  it('reads has_visualization, and lists every dataset of a table without it', () => {
    expect(hubmapHasVisualization({ has_visualization: true })).toBe(true);
    expect(hubmapHasVisualization({ has_visualization: 'True' })).toBe(true);
    expect(hubmapHasVisualization({ has_visualization: false })).toBe(false);
    expect(hubmapHasVisualization({ has_visualization: 'False' })).toBe(false);
    expect(hubmapHasVisualization({})).toBe(true);
  });
});

it("hubmapVitessce reads the HuBMAP package's datasets table", () => {
  expect(hubmapVitessce()).toMatchObject({
    subject: 'datasets',
    idField: 'hubmap_id',
    columns: ['hubmap_id', 'dataset_type'],
  });
});
