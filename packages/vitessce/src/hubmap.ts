import type { FetchConfig, Row, VitessceOptions } from './plugin';

const PORTAL = 'https://portal.hubmapconsortium.org';

/**
 * The HuBMAP portal's Vitessce config for a dataset, by its `uuid`: the
 * portal builds one per dataset (`/browse/dataset/<uuid>.vitessce.json`,
 * open to any origin), or answers `null` when there is none. Public datasets
 * only: the request carries no Globus token.
 */
export function hubmapFetchConfig(portalUrl = PORTAL): FetchConfig {
  const base = portalUrl.replace(/\/+$/, '');
  return async ({ row, signal }) => {
    const uuid = typeof row.uuid === 'string' ? row.uuid : '';
    if (!uuid) throw new Error('This dataset has no uuid to ask the HuBMAP portal for.');
    const response = await fetch(
      `${base}/browse/dataset/${encodeURIComponent(uuid)}.vitessce.json`,
      {
        signal,
      },
    );
    if (!response.ok) throw new Error(`The HuBMAP portal answered ${response.status} for ${uuid}.`);
    const conf: unknown = await response.json();
    // ponytail: a multi-dataset answer is a list, which the portal offers as a picker; this shows the first
    const first = Array.isArray(conf) ? conf[0] : conf;
    return first && typeof first === 'object' ? (first as Record<string, unknown>) : null;
  };
}

/**
 * Whether HuBMAP says a dataset has a visualization (`has_visualization`). A
 * table without the column lists every dataset, and `fetchConfig` tells.
 */
export function hubmapHasVisualization(row: Row): boolean {
  const flag = row.has_visualization;
  if (flag === undefined) return true;
  return flag === true || String(flag).toLowerCase() === 'true';
}

/** `createVitesscePlugin` options for HuBMAP's UDI data package (its `datasets` table). */
export function hubmapVitessce(portalUrl?: string): VitessceOptions {
  return {
    subject: 'datasets',
    idField: 'hubmap_id',
    columns: ['hubmap_id', 'dataset_type'],
    hasVisualization: hubmapHasVisualization,
    fetchConfig: hubmapFetchConfig(portalUrl),
    label: 'HuBMAP datasets in Vitessce',
  };
}
