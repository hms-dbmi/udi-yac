import { ref } from 'vue';
import { isEqual } from 'lodash';
import { defineStore, getActivePinia, type Pinia } from 'pinia';

export interface ActiveDataSelection {
  dataSourceKey: string;
  selection: null | RangeSelection | PointSelection;
  type: 'interval' | 'point';
}

export interface DataSelections {
  [key: string]: ActiveDataSelection;
}

export interface RangeSelection {
  [field: string]: [min: number, max: number];
}

export interface PointSelection {
  // the field is the name of thing selected, e.g. "species"
  // and the values are the selected values, e.g. ["setosa", "versicolor"]
  [field: string]: string[];
}

/**
 * The brush and filter selections of one scope.
 *
 * A scope is an independent set of named selections over the shared tables in
 * `DataSourcesStore`: a host with several dashboards (udi-yac's tabs) gives each
 * one a scope, so `col:Demographics.sex` can hold different values in each.
 * Charts and headless queries read only their own scope's selections and watch
 * only its `selectionHash`, so a brush in one scope recomputes nothing in
 * another. The default scope `''` is what every host that never names one uses.
 */
function setupSelections() {
  const dataSelections = ref<DataSelections>({});
  const selectionHash = ref<string>('');

  // Serialize only the selection payloads (not the full ActiveDataSelection
  // objects which may reference reactive proxies) to avoid cyclic-object
  // errors and to keep the hash lightweight.
  function rehashSelections(): void {
    const hashObj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(dataSelections.value)) {
      hashObj[k] = v?.selection ?? null;
    }
    selectionHash.value = JSON.stringify(hashObj);
  }

  function bindExternalDataSelections(
    externalSelections: DataSelections,
  ): void {
    let changed = false;
    for (const [selectionName, selection] of Object.entries(
      externalSelections,
    )) {
      if (
        selectionName in dataSelections.value &&
        isEqual(dataSelections.value[selectionName], selection)
      ) {
        continue; // identical — skip to avoid reactive churn
      }
      dataSelections.value[selectionName] = selection;
      changed = true;
    }
    if (changed) {
      rehashSelections();
    }
  }

  function watchDataSelection(
    dataSourceKey: string,
    selectionName: string,
    type: 'point' | 'interval',
  ): { alreadyExists: boolean } {
    const existing = dataSelections.value[selectionName];
    if (existing?.type === type) {
      return { alreadyExists: true };
    }
    // A tweak that rebinds x from a number to a category keeps the chart's id,
    // so its name can come back with the other type. Keeping the old entry would
    // store the next click as a range over category values.
    dataSelections.value[selectionName] = {
      dataSourceKey,
      selection: null,
      type,
    };
    if (existing?.selection != null) rehashSelections();
    return { alreadyExists: false };
  }

  function updateDataSelection(
    selectionName: string,
    selection: RangeSelection | PointSelection | null,
  ) {
    if (!(selectionName in dataSelections.value)) {
      throw new Error(`Selection name ${selectionName} not found`);
    }
    // Vega emits degenerate ranges like [Infinity, -Infinity] at the start of
    // a brush interaction before the user has dragged.  Treat these as "no
    // selection" so they don't propagate as filters that wipe all data.
    if (
      selection != null &&
      dataSelections.value[selectionName].type === 'interval'
    ) {
      for (const range of Object.values(selection)) {
        if (
          Array.isArray(range) &&
          range.some((v) => typeof v === 'number' && !isFinite(v))
        ) {
          selection = null;
          break;
        }
      }
    }
    const current = dataSelections.value[selectionName].selection;
    if (isEqual(current, selection)) return; // no change — skip reactive churn
    dataSelections.value[selectionName].selection = selection;
    rehashSelections();
  }

  function clearDataSelection(selectionName: string): void {
    updateDataSelection(selectionName, null);
  }

  /**
   * Wipe every active selection. Used by consumers' "reset session"
   * flows so stale entries from closed visualizations don't accumulate
   * across resets. Bumps selectionHash exactly once so downstream
   * watchers fire a single change notification.
   */
  function clearAllSelections(): void {
    if (Object.keys(dataSelections.value).length === 0) return;
    dataSelections.value = {};
    selectionHash.value = '{}';
  }

  function getDataSelection(
    selectionName: string,
  ): RangeSelection | PointSelection | null {
    if (!(selectionName in dataSelections.value)) {
      throw new Error(`Selection name ${selectionName} not found`);
    }
    return dataSelections.value[selectionName].selection;
  }

  return {
    dataSelections,
    selectionHash,
    bindExternalDataSelections,
    watchDataSelection,
    updateDataSelection,
    clearDataSelection,
    clearAllSelections,
    getDataSelection,
  };
}

const definitions = new Map<string, ReturnType<typeof defineSelectionStore>>();
function defineSelectionStore(scope: string) {
  return defineStore(`udi-selections:${scope}`, setupSelections);
}

/** The selection store of `scope`, created on first use. */
export function useSelectionStore(scope = '', pinia?: Pinia) {
  let useStore = definitions.get(scope);
  if (!useStore) {
    useStore = defineSelectionStore(scope);
    definitions.set(scope, useStore);
  }
  return useStore(pinia);
}

export type SelectionStore = ReturnType<typeof useSelectionStore>;

/**
 * Drop a scope's selections and its store, for a host closing a dashboard. A
 * later `useSelectionStore(scope)` starts it afresh. The default scope cannot
 * be disposed.
 */
export function disposeSelectionScope(scope: string, pinia?: Pinia): void {
  if (scope === '' || !definitions.has(scope)) return;
  const active = pinia ?? getActivePinia();
  const store = useSelectionStore(scope, active);
  store.$dispose();
  if (active) delete active.state.value[store.$id];
  definitions.delete(scope);
}
