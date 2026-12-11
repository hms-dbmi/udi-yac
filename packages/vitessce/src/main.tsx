import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createVitesscePlugin, hubmapFetchConfig, type FetchConfig, type Row } from './index';
import demoConfig from './demo-config.json';

/*
 * The dev harness: the plugin's card without the chat. One row is Vitessce's
 * own demo (its data on data-1.vitessce.io); the rest are real HuBMAP
 * datasets, whose configs come from the portal (`?portal=http://localhost:5001`
 * for a local portal-ui). While HuBMAP's assets server is down, their views
 * open but load no data.
 */
const ROWS: Row[] = [
  { hubmap_id: 'DEMO', dataset_type: 'Vitessce demo (Codeluppi et al.)', has_visualization: true },
  {
    uuid: '0008a49ac06f4afd886be81491a5a926',
    hubmap_id: 'HBM626.KXRZ.238',
    dataset_type: 'CODEX [Cytokit + SPRM]',
    has_visualization: true,
  },
  {
    uuid: '033e675d841944ec819cb2e10812f949',
    hubmap_id: 'HBM764.DFKL.255',
    dataset_type: 'MIBI [DeepCell + SPRM]',
    has_visualization: true,
  },
  {
    uuid: '002e9747855eef1e69452b39713a7592',
    hubmap_id: 'HBM634.SWWN.788',
    dataset_type: 'Visium (no probes) [Salmon + Scanpy]',
    has_visualization: true,
  },
  {
    uuid: '00444415804e2174cc4a2f28bd4fe3f5',
    hubmap_id: 'HBM633.WLWR.887',
    dataset_type: 'ATACseq [BWA + MACS2]',
    has_visualization: true,
  },
  {
    uuid: '014fc8b01f3f895f577ac4691c4a7281',
    hubmap_id: 'HBM293.QGKG.996',
    dataset_type: 'ATACseq [SnapATAC]',
    has_visualization: false,
  },
];

const portal = new URLSearchParams(location.search).get('portal') ?? undefined;
const fromPortal = hubmapFetchConfig(portal);
const fetchConfig: FetchConfig = (input) =>
  input.id === 'DEMO' ? Promise.resolve(demoConfig) : fromPortal(input);

const plugin = createVitesscePlugin({
  subject: 'datasets',
  idField: 'hubmap_id',
  columns: ['hubmap_id', 'dataset_type'],
  hasVisualization: (row) => row.has_visualization === true,
  fetchConfig,
});
const query = () => Promise.resolve(ROWS);

interface Filter {
  entity: string;
  field: string;
  values?: string[];
}

function Harness() {
  const [args, setArgs] = useState<Record<string, unknown>>({});
  const [filters, setFilters] = useState<Filter[]>([]);
  const [hidden, setHidden] = useState(false);
  const [two, setTwo] = useState(false);
  const onFilter = (entity: string, field: string, keep: { values: string[] } | null) =>
    setFilters(keep ? [{ entity, field, values: keep.values }] : []);
  const card = (
    <plugin.Component
      args={args}
      query={query}
      filters={filters}
      onFilter={onFilter}
      setArgs={setArgs}
      hidden={hidden}
    />
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <p style={{ margin: 8, font: '12px system-ui' }}>
        <label>
          <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />{' '}
          hidden
        </label>{' '}
        <label>
          <input type="checkbox" checked={two} onChange={(e) => setTwo(e.target.checked)} /> two
          cards
        </label>{' '}
        args <code>{JSON.stringify(args)}</code> filters <code>{JSON.stringify(filters)}</code>
      </p>
      <div style={{ flex: 1, minHeight: 0 }}>{card}</div>
      {two && <div style={{ flex: 1, minHeight: 0 }}>{card}</div>}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Harness />
  </StrictMode>,
);
