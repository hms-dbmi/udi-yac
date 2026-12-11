import { Component, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { usePalette } from 'udi-toolkit/react';
import {
  useConversationStore,
  useDashboardStore,
  useDataFilters,
  useDataFiltersStore,
  useDataPackage,
  useDataPackageStore,
  useGlobal,
  usePluginForTool,
  useTabId,
  useTabs,
  useTabScope,
} from '@/app/UDIChatContext';
import { Button } from '@/components/ui/button';
import { generateEventId } from '@/lib/utils';
import type { UDIPluginCohort, UDIPluginFilterValue, UDIPluginQuery } from '@/types/plugins';
import type { PluginCard } from '../stores/dashboardStore';
import {
  applyPluginFilter,
  pluginFilters,
  pluginQuery,
  readSplitBy,
  resolveCohorts,
} from '../utils/pluginCohorts';

/**
 * A plugin's component, given what the agent asked for, the tab's cohorts and
 * a way to read the tables. The cohorts follow the tab's filters.
 */
export function PluginView({ cardKey, card }: { cardKey: string; card: PluginCard }) {
  const plugin = usePluginForTool(card.tool);
  const readOnly = useGlobal((s) => s.readOnly);
  const hidden = useTabs((s) => s.activeTabId) !== useTabId();
  const scope = useTabScope();
  const dashboardStore = useDashboardStore();
  const dataFiltersStore = useDataFiltersStore();
  const dataPackageStore = useDataPackageStore();
  const conversationStore = useConversationStore();
  const loadingPhase = useDataPackage((s) => s.loadingPhase);
  // Change triggers: the cohort query reads the filters out of the stores.
  const dataSelections = useDataFilters((s) => s.dataSelections);
  const filterScopes = useDataFilters((s) => s.filterScopes);
  const filterOrigins = useDataFilters((s) => s.filterOrigins);
  const removedFilters = useDataFilters((s) => s.removedFilters);
  const palette = usePalette() ?? {};
  const [cohorts, setCohorts] = useState<UDIPluginCohort[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const subject = plugin?.subject;
  // Keyed by value, so a new args object with the same split reuses the cohorts.
  const splitKey = JSON.stringify(readSplitBy(card.args));

  useEffect(() => {
    if (!subject || loadingPhase !== 'ready') return;
    let stale = false;
    // ponytail: a fixed 300ms debounce, as for the host cohort report
    const timer = setTimeout(() => {
      resolveCohorts(
        { dashboard: dashboardStore, dataFilters: dataFiltersStore, dataPackage: dataPackageStore },
        scope,
        subject,
        JSON.parse(splitKey),
      )
        .then((next) => {
          if (stale) return;
          // The same cohorts keep their identity, so a filter edit that
          // changes nobody's membership doesn't make the plugin recompute.
          setCohorts((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
          setError(null);
        })
        .catch((e: unknown) => !stale && setError(e instanceof Error ? e.message : String(e)));
    }, 300);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [
    subject,
    splitKey,
    loadingPhase,
    scope,
    dataSelections,
    filterScopes,
    dashboardStore,
    dataFiltersStore,
    dataPackageStore,
  ]);

  // A new `query` whenever the cohorts change, so a plugin that reads its
  // tables in an effect on `query` reads them again for the new subjects.
  const query = useCallback(
    (spec: UDIPluginQuery) =>
      subject
        ? pluginQuery(
            {
              dashboard: dashboardStore,
              dataFilters: dataFiltersStore,
              dataPackage: dataPackageStore,
            },
            scope,
            subject,
            cohorts ?? [],
            spec,
          )
        : Promise.resolve([]),
    [dashboardStore, dataFiltersStore, dataPackageStore, scope, subject, cohorts],
  );
  const filters = useMemo(
    () =>
      pluginFilters({
        dashboard: dashboardStore,
        dataFilters: dataFiltersStore,
        dataPackage: dataPackageStore,
      }),
    // The store values are the change triggers; the stores are read inside.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dataSelections, filterScopes, filterOrigins, removedFilters, loadingPhase],
  );
  const onFilter = useCallback(
    (entity: string, field: string, keep: UDIPluginFilterValue | null) =>
      applyPluginFilter(
        { dashboard: dashboardStore, dataFilters: dataFiltersStore, dataPackage: dataPackageStore },
        entity,
        field,
        keep,
        conversationStore.getState().messages.length,
      ),
    [dashboardStore, dataFiltersStore, dataPackageStore, conversationStore],
  );
  const openCard = useCallback(
    (tool: string, args: Record<string, unknown>, title?: string) => {
      if (!plugin?.tools.some((t) => t.name === tool)) {
        console.warn(`UDIChat: "${plugin?.label}" can't open "${tool}", not one of its tools.`);
        return;
      }
      const dashboard = dashboardStore.getState();
      const same = JSON.stringify(args);
      const open = [...dashboard.pluginCards].find(
        ([, c]) => c.tool === tool && JSON.stringify(c.args) === same,
      );
      if (open) return dashboard.requestJumpToVisualization(open[0]);
      dashboard.addPluginCard(
        `plugin-${generateEventId()}`,
        { tool, args, ...(title ? { title } : {}), size: 'chart' },
        cardKey,
      );
    },
    [plugin, dashboardStore, cardKey],
  );
  const setArgs = useCallback(
    (next: Record<string, unknown>) => {
      const dashboard = dashboardStore.getState();
      const split = dashboard.pluginCards.get(cardKey)?.args.split_by;
      const rest = { ...next };
      delete rest.split_by;
      dashboard.setPluginCardArgs(
        cardKey,
        split === undefined ? rest : { ...rest, split_by: split },
      );
    },
    [dashboardStore, cardKey],
  );
  const args = useMemo(() => {
    const rest = { ...card.args };
    delete rest.split_by;
    return rest;
  }, [card.args]);

  if (!plugin) {
    return <Notice>“{card.tool}” isn’t available in this app.</Notice>;
  }
  if (error) return <Notice>{error}</Notice>;
  if (!cohorts) return <Notice>Loading…</Notice>;
  const View = plugin.Component;
  return (
    <PluginErrorBoundary label={plugin.label}>
      <View
        tool={card.tool}
        args={args}
        cohorts={cohorts}
        query={query}
        palette={palette}
        filters={filters}
        onFilter={onFilter}
        {...(readOnly ? {} : { openCard })}
        setArgs={setArgs}
        hidden={hidden}
      />
    </PluginErrorBoundary>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="udi:flex udi:h-full udi:items-center udi:justify-center udi:p-4 udi:text-sm udi:text-muted-foreground">
      {children}
    </div>
  );
}

/** One plugin failing shows in its card, not across the whole chat. */
class PluginErrorBoundary extends Component<
  { label: string; children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error(`UDIChat: plugin "${this.props.label}" failed`, error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="udi:flex udi:h-full udi:flex-col udi:items-center udi:justify-center udi:gap-2 udi:p-4 udi:text-sm">
        <p>
          {this.props.label} failed: {this.state.error.message}
        </p>
        <Button variant="outline" size="sm" onClick={() => this.setState({ error: null })}>
          Retry
        </Button>
      </div>
    );
  }
}
