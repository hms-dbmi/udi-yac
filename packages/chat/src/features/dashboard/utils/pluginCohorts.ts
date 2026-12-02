import type { StoreApi } from 'zustand';
import { queryData } from 'udi-toolkit/react';
import type { DataTransformation } from 'udi-toolkit';
import { joinDataPath, type DataPackageState } from '@/features/data-package';
import type { Row } from '@/types/dataPackage';
import type { UDIPluginCohort, UDIPluginQuery } from '@/types/plugins';
import type { DashboardState } from '../stores/dashboardStore';
import type { DataFiltersState } from '../stores/dataFiltersStore';
import { withLinkedSelections } from './linkedSelections';

export interface TabStores {
  dashboard: StoreApi<DashboardState>;
  dataFilters: StoreApi<DataFiltersState>;
  dataPackage: StoreApi<DataPackageState>;
}

/** A data package resource as a toolkit source, by entity name. */
function sourceOf(dataPackage: StoreApi<DataPackageState>, name: string) {
  const pkg = dataPackage.getState().dataPackage;
  const resource = pkg?.resources.find((r) => r.name === name);
  if (!pkg || !resource) throw new Error(`No table "${name}" in this data package.`);
  return { name, source: joinDataPath(pkg['udi:path'], resource.path), resource };
}

/**
 * A plugin's `query`: rows from the loaded tables, without the tab's filters.
 * In the default scope, since it reads no selections: one cached result
 * serves every tab, whatever their filters.
 */
// ponytail: row-level, so in remote mode it hits the 5000-row cap; push the
// cohort's keys down as a filter when plugins run against a remote package
export async function pluginQuery(
  dataPackage: StoreApi<DataPackageState>,
  spec: UDIPluginQuery,
): Promise<Row[]> {
  const names = Array.isArray(spec.source) ? spec.source : [spec.source];
  const result = await queryData(
    {
      source: names.map((n) => {
        const { name, source } = sourceOf(dataPackage, n);
        return { name, source };
      }),
      transformation: spec.transformation,
    },
    undefined,
    { displayDataOnly: true },
  );
  return (result?.displayData as Row[] | undefined) ?? [];
}

/** The tab's filters that reach `entity`, as transformations; empty when none do. */
export function tabFilters(stores: TabStores, entity: string): DataTransformation[] {
  const dashboard = stores.dashboard.getState();
  return dashboard.getNamedFilters(
    dashboard.getFilterIds(stores.dataFilters, stores.dataPackage),
    entity,
    stores.dataFilters,
    stores.dataPackage,
  ) as DataTransformation[];
}

/**
 * The distinct `fields` of the `entity` rows the tab's filters keep, by the
 * dashboard's own filter builder, so they are what a chart of that table
 * shows. Grouped, so a remote package returns every key rather than its row
 * cap. `null` while the toolkit has no result yet.
 */
export async function filteredKeys(
  stores: TabStores,
  scope: string,
  entity: string,
  fields: string[],
  filters: DataTransformation[] = tabFilters(stores, entity),
): Promise<Row[] | null> {
  const { name, source } = sourceOf(stores.dataPackage, entity);
  const dataFilters = stores.dataFilters.getState();
  const result = await queryData(
    {
      source: { name, source },
      transformation: [...filters, { groupby: fields }, { rollup: { n: { op: 'count' } } }],
    },
    withLinkedSelections(
      dataFilters.dataSelections,
      stores.dataPackage.getState().dimensionLinks,
      dataFilters.filterScopes,
    ),
    // Explicit: left out, it runs the unfiltered pass as well.
    { displayDataOnly: true, scope },
  );
  return result ? (result.displayData as Row[]) : null;
}

/**
 * The subjects the tab's filters keep, as one `all` cohort: the subject
 * entity's primary keys, by the dashboard's own filter builder (as the host
 * cohort report does). Grouped, so a remote package returns every key.
 */
// ponytail: single-column subject keys; composite keys would need `keys`
// to become records
export async function resolveCohorts(
  stores: TabStores,
  scope: string,
  subject: string,
): Promise<UDIPluginCohort[]> {
  const { resource } = sourceOf(stores.dataPackage, subject);
  const key = resource.schema.primaryKey?.[0];
  if (!key) throw new Error(`Table "${subject}" needs a primary key to list its subjects.`);
  const keys = ((await filteredKeys(stores, scope, subject, [key])) ?? [])
    .map((row) => row[key])
    .filter((v) => v != null)
    .map(String);
  return [{ id: 'all', label: 'All', entity: subject, keys }];
}
