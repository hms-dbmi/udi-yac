/**
 * Selection scopes: independent selections over shared tables.
 *
 * Run with: node test/selection-scope.mjs   (after pnpm build:toolkit)
 *
 * A host with several dashboards (udi-yac's tabs) gives each its own scope, so
 * the same named filter can hold a different value in each. A selection bound
 * in one scope must not change another scope's results or its selectionHash,
 * which is what charts watch: a brush in one tab must recompute nothing in the
 * others. The default scope '' is what hosts that never name a scope use, so
 * the store's own selection API still reads and writes it.
 */
import assert from 'node:assert/strict';
import { createPinia, setActivePinia } from 'pinia';
import { watch } from 'vue';
import {
  disposeSelectionScope,
  useDataSourcesStore,
  useSelectionStore,
} from '../dist/index.js';

const pinia = createPinia();
setActivePinia(pinia);
const aq = await import('arquero');
const store = useDataSourcesStore();
store.seedDataSource(
  'donors',
  'donors',
  aq.fromCSV('sex,age\nFemale,30\nMale,50\nMale,70\nFemale,10'),
);

const sexFilter = (values) => ({
  'col:donors.sex': {
    dataSourceKey: 'donors',
    type: 'point',
    selection: { sex: values },
  },
});
const rows = (scope) =>
  store.getDataObject(['donors'], [{ filter: { name: 'col:donors.sex' } }], {
    scope,
  }).displayData.length;

const a = useSelectionStore('tab-a');
const b = useSelectionStore('tab-b');
a.bindExternalDataSelections(sexFilter(['Female']));
b.bindExternalDataSelections(sexFilter(['Male']));

// Each scope filters by its own value, through the shared table.
assert.equal(rows('tab-a'), 2);
assert.equal(rows('tab-b'), 2);
assert.deepEqual(
  store
    .getDataObject(['donors'], [{ filter: { name: 'col:donors.sex' } }], {
      scope: 'tab-b',
    })
    .displayData.map((r) => r.age),
  [50, 70],
);
// A scope that never bound the filter is unfiltered; so is the default.
assert.equal(rows('tab-c'), 4);
assert.equal(rows(undefined), 4);

// A change in one scope leaves the other's hash, and its watchers, alone.
let bFired = 0;
const stop = watch(
  () => b.selectionHash,
  () => bFired++,
  { flush: 'sync' },
);
const bHash = b.selectionHash;
a.bindExternalDataSelections(sexFilter(['Male']));
assert.equal(rows('tab-a'), 2);
assert.equal(b.selectionHash, bHash);
assert.equal(bFired, 0);
stop();

// The store's own selection API is the default scope's.
store.bindExternalDataSelections(sexFilter(['Female']));
assert.equal(rows(undefined), 2);
assert.equal(
  useSelectionStore('').dataSelections['col:donors.sex'].selection.sex[0],
  'Female',
);
assert.equal(store.selectionHash, useSelectionStore('').selectionHash);
assert.equal(rows('tab-c'), 4);

// Disposing a scope drops its selections; using it again starts it afresh.
disposeSelectionScope('tab-b', pinia);
assert.equal(pinia.state.value['udi-selections:tab-b'], undefined);
assert.equal(rows('tab-b'), 4);
assert.deepEqual(useSelectionStore('tab-b').dataSelections, {});
// The default scope cannot be disposed.
disposeSelectionScope('', pinia);
assert.equal(rows(undefined), 2);

console.log('selection-scope: all assertions passed');
