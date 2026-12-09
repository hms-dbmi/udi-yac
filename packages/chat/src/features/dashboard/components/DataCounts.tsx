import { useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { useQueryData, type QueryDataSpec } from 'udi-toolkit/react';
import type { DataTransformation } from 'udi-toolkit';
import {
  useDataPackage,
  useDashboard,
  useDashboardStore,
  useDataFilters,
  useDataFiltersStore,
  useDataPackageStore,
  useEntityIcons,
  useGlobalStore,
} from '@/app/UDIChatContext';
import { buildCubeCountTransformation } from '../utils/cubeFilters';
import { useToolkitSelections } from '../hooks/useToolkitSelections';
import { joinDataPath } from '@/features/data-package';
import { DEFAULT_ENTITY_ICONS, FALLBACK_ENTITY_ICON } from '@/utils/entityIcons';
import type { EntityIconMap } from '../types';

interface EntityChip {
  id: string;
  label: string;
  totalCount: number;
  /** `udi:hide_count`: no chip drawn, but its specs still run — the filtered
   *  download reads the export spec. */
  hidden: boolean;
  Icon: React.ComponentType<{ className?: string }>;
}

export function DataCounts() {
  const dataPackage = useDataPackage((s) => s.dataPackage);
  const entityNames = useDataPackage((s) => s.entityNames);
  const loadingPhase = useDataPackage((s) => s.loadingPhase);
  const loadError = useDataPackage((s) => s.error);
  const dataSelections = useDataFilters((s) => s.dataSelections);
  const toolkitSelections = useToolkitSelections();
  const filterScopes = useDataFilters((s) => s.filterScopes);
  const activeVisualizations = useDashboard((s) => s.activeVisualizations);
  const dashboardStore = useDashboardStore();
  const dataFiltersStore = useDataFiltersStore();
  const dataPackageStore = useDataPackageStore();
  const globalStore = useGlobalStore();

  const [filteredCounts, setFilteredCounts] = useState<Record<string, number>>({});
  // Cube entities have no meaningful row count — their total is the measure
  // on the grand-total marginal, which has to be queried for.
  const [cubeTotals, setCubeTotals] = useState<Record<string, number>>({});

  const consumerIcons = useEntityIcons();
  const mergedIcons = useMemo<EntityIconMap>(
    () => ({ ...DEFAULT_ENTITY_ICONS, ...consumerIcons }),
    [consumerIcons],
  );

  const chips = useMemo<EntityChip[]>(() => {
    if (!dataPackage?.resources) return [];
    const dpState = dataPackageStore.getState();
    return entityNames
      .map((name) => {
        const resource = dataPackage.resources.find((r) => r.name === name);
        // A cube's row count is the number of pre-aggregated cells, not a
        // count of anything a user asked about — the real total is the
        // grand-total marginal's measure, which `cubeTotals` queries for.
        const isCube = dpState.isCube(name);
        const totalCount = isCube ? (cubeTotals[name] ?? 0) : (resource?.['udi:row_count'] ?? 0);
        if (!isCube && totalCount <= 1) return null;
        if (isCube && !resource) return null;
        return {
          id: name,
          // The package's `title` for the table, so a cube named `Efs` can
          // read "Patients".
          label: dpState.getEntityLabel(name),
          totalCount,
          hidden: resource?.['udi:hide_count'] === true,
          Icon: mergedIcons[name] ?? FALLBACK_ENTITY_ICON,
        };
      })
      .filter((c): c is NonNullable<typeof c> => c !== null);
  }, [dataPackage, entityNames, mergedIcons, dataPackageStore, cubeTotals]);

  // `dataSelections` is a change trigger: the filters are read out of the
  // store via getState(), which the linter cannot see.
  const filterIds = useMemo(
    () => dashboardStore.getState().getFilterIds(dataFiltersStore, dataPackageStore),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dataSelections, dashboardStore, dataFiltersStore, dataPackageStore],
  );

  // Build a count spec per entity (with named filters + rollup)
  const countSpecs = useMemo(() => {
    if (!dataPackage) return {};
    const dpState = dataPackageStore.getState();
    const activeFilters = dashboardStore
      .getState()
      .getActiveFilters(filterIds, dataFiltersStore, dataPackageStore);
    const specs: Record<string, QueryDataSpec> = {};
    for (const chip of chips) {
      const resource = dataPackage.resources.find((r) => r.name === chip.id);
      if (!resource) continue;
      const source = {
        name: chip.id,
        source: joinDataPath(dataPackage['udi:path'], resource.path),
      };
      const cube = dpState.getCubeInfo(chip.id);
      if (cube) {
        // Same expand -> filter -> contract pipeline the charts use, with no
        // visualization dimensions, so it contracts to a single total.
        const { transformation } = buildCubeCountTransformation({
          cube,
          sourceName: chip.id,
          filters: activeFilters,
          measureOp: (measure) => dpState.getCubeMeasureOp(chip.id, measure),
          as: 'count',
        });
        specs[chip.id] = { source, transformation };
        continue;
      }
      // The dashboard's own builder, so a count filters exactly as a chart
      // of the same table does — subject scopes included.
      const namedFilters = dashboardStore
        .getState()
        .getNamedFilters(
          filterIds,
          chip.id,
          dataFiltersStore,
          dataPackageStore,
        ) as DataTransformation[];
      specs[chip.id] = {
        source,
        transformation: [...namedFilters, { rollup: { count: { op: 'count' } } }],
      };
    }
    return specs;
    // activeVisualizations / filterScopes are change triggers: getNamedFilters
    // reads them out of the stores via getState(), which the linter cannot see.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    chips,
    filterIds,
    dataPackage,
    activeVisualizations,
    filterScopes,
    dashboardStore,
    dataFiltersStore,
    dataPackageStore,
  ]);

  // Unfiltered grand total per cube entity — the denominator in the chip's
  // "filtered / total". Row-level entities read it from udi:row_count.
  const cubeTotalSpecs = useMemo(() => {
    if (!dataPackage) return {};
    const dpState = dataPackageStore.getState();
    const specs: Record<string, QueryDataSpec> = {};
    for (const name of entityNames) {
      const cube = dpState.getCubeInfo(name);
      if (!cube) continue;
      const resource = dataPackage.resources.find((r) => r.name === name);
      if (!resource) continue;
      const { transformation } = buildCubeCountTransformation({
        cube,
        sourceName: name,
        filters: [],
        measureOp: (measure) => dpState.getCubeMeasureOp(name, measure),
        as: 'count',
      });
      specs[name] = {
        source: { name, source: joinDataPath(dataPackage['udi:path'], resource.path) },
        transformation,
      };
    }
    return specs;
  }, [dataPackage, entityNames, dataPackageStore]);

  // Build a filtered-data spec per entity (same filters, no rollup) for download export
  const exportSpecs = useMemo(() => {
    if (!dataPackage) return {};
    const specs: Record<string, QueryDataSpec> = {};
    for (const chip of chips) {
      const resource = dataPackage.resources.find((r) => r.name === chip.id);
      if (!resource) continue;
      const countSpec = countSpecs[chip.id];
      if (!countSpec) continue;
      const transformation = ((countSpec.transformation ?? []) as DataTransformation[]).filter(
        (t) => !('rollup' in t),
      );
      specs[chip.id] = {
        source: countSpec.source,
        transformation,
      };
    }
    return specs;
  }, [chips, countSpecs, dataPackage]);

  const domainsReady = loadingPhase === 'ready';

  // Brushes live in the shared Pinia DataSourcesStore already — UDIVis's
  // signal listeners write them directly. We only forward LLM-originated
  // dataSelections through queryData; brush state is read from Pinia.
  // useQueryData (multi-spec + onResult mode) owns the self-rescheduling
  // pump, the subscribeToSelections wiring, and sequential queueing
  // across the spec map. Supplying `onResult` routes per-entity results
  // straight into the dashboard's stores without re-rendering DataCounts.
  useQueryData(countSpecs, {
    selections: toolkitSelections,
    enabled: domainsReady,
    // displayDataOnly auto-defaults to true (count specs end with rollup).
    onResult: (entityName, result) => {
      const rows = result?.displayData;
      if (
        rows &&
        rows.length > 0 &&
        typeof (rows[0] as Record<string, unknown>).count === 'number'
      ) {
        const count = (rows[0] as Record<string, unknown>).count as number;
        setFilteredCounts((prev) => {
          if (prev[entityName] === count) return prev;
          return { ...prev, [entityName]: count };
        });
      }
    },
  });

  useQueryData(cubeTotalSpecs, {
    enabled: domainsReady,
    onResult: (entityName, result) => {
      const total = (result?.displayData?.[0] as Record<string, unknown> | undefined)?.count;
      if (typeof total !== 'number') return;
      setCubeTotals((prev) =>
        prev[entityName] === total ? prev : { ...prev, [entityName]: total },
      );
    },
  });

  useQueryData(exportSpecs, {
    selections: toolkitSelections,
    enabled: domainsReady,
    // Export specs have no rollup, so opt in explicitly — we only read
    // displayData; the unfiltered allData pass would be wasted work.
    displayDataOnly: true,
    onResult: (entityName, result) => {
      if (result) {
        dataPackageStore.getState().setFilteredData(entityName, {
          displayRows: result.displayData as Record<string, unknown>[],
        });
      }
    },
  });

  // Surface DataPackage load failures instead of silently rendering nothing.
  if (loadingPhase === 'error') {
    return (
      <div
        className="udi:inline-flex udi:items-center udi:gap-1.5 udi:rounded-md udi:border udi:border-destructive/40 udi:bg-destructive/5 udi:px-2.5 udi:py-1.5 udi:text-xs udi:text-destructive"
        title={loadError ?? undefined}
      >
        <AlertCircle className="udi:h-4 udi:w-4 udi:shrink-0" />
        <span>Couldn't load data package{loadError ? `: ${loadError}` : '.'}</span>
      </div>
    );
  }

  // Skeleton placeholders while fetching the data package manifest
  if (loadingPhase === 'fetching' || loadingPhase === 'idle') {
    if (loadingPhase === 'idle') return null;
    return (
      <div className="udi:flex udi:items-center udi:gap-3">
        {[1, 2].map((i) => (
          <div key={i} className="udi:flex udi:h-9.5 udi:items-center udi:gap-2 udi:px-2">
            <div className="udi:size-6 udi:animate-pulse udi:rounded-sm udi:bg-secondary" />
            <div className="udi:h-4 udi:w-28 udi:animate-pulse udi:rounded-sm udi:bg-secondary" />
          </div>
        ))}
      </div>
    );
  }

  const shownChips = chips.filter((chip) => !chip.hidden);
  if (shownChips.length === 0) return null;

  const hasFilters = filterIds.length > 0;

  // "29/102 Patients": the count the filters keep in bold, then the total. One
  // line that scrolls sideways when there are more entities than fit: wrapping
  // would take the charts' height.
  return (
    <div className="udi:flex udi:items-center udi:gap-x-3 udi:overflow-x-auto udi:[scrollbar-width:thin]">
      {shownChips.map((chip) => {
        const filtered = filteredCounts[chip.id];
        const isFiltered =
          domainsReady && hasFilters && filtered != null && filtered !== chip.totalCount;
        return (
          <button
            key={chip.id}
            type="button"
            onClick={() => globalStore.getState().setOverview(true, chip.id)}
            title={`${chip.label} — open data overview`}
            aria-label={`${chip.label}: ${chip.totalCount.toLocaleString()} rows. Open data overview.`}
            className="udi:inline-flex udi:h-9.5 udi:cursor-pointer udi:items-center udi:gap-2 udi:whitespace-nowrap udi:rounded-lg udi:px-2 udi:text-sm udi:tabular-nums udi:hover:bg-udi-surface-hover udi:focus-visible:shadow-udi-focus udi:focus-visible:outline-none"
          >
            <chip.Icon className="udi:size-6 udi:shrink-0" />
            <span>
              {isFiltered ? (
                <>
                  <b>{filtered.toLocaleString()}/</b>
                  {chip.totalCount.toLocaleString()}
                </>
              ) : (
                <b>{chip.totalCount.toLocaleString()}</b>
              )}{' '}
              {chip.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
