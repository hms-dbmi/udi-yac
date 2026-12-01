<script setup lang="ts">
// `defineEmits` is a compile-time macro in <script setup> — importing it
// from 'vue' shadows the macro and trips TS 6 with "Import declaration
// conflicts with local declaration of 'defineEmits'" because Vue's
// generated types ALSO declare it ambient. Drop the import; the macro is
// in scope automatically.
import type { CSSProperties } from 'vue';
import {
  ref,
  shallowRef,
  computed,
  watch,
  onMounted,
  useSlots,
  inject,
} from 'vue';
import VegaLite from './VegaLite.vue';
import TableComponent from './TableComponent.vue';
import { UDI_PALETTE_KEY } from './paletteInjectKey';

// The template root is a fragment (v-if/v-else templates), so Vue can't
// auto-inherit `class`/`style`/etc. onto a single child. When mounted as
// a custom element via defineCustomElement, those attributes already
// live on the `<udi-vis>` host — CSS targeting works as expected. Opt
// out of inheritance to silence the "extraneous non-props attributes"
// warning.
defineOptions({ inheritAttrs: false });
import { type ParsedUDIGrammar, parseSpecification } from './Parser';
import type {
  DataSelection,
  UDIGrammar,
  VisualizationLayer,
} from './GrammarTypes';
import { DEFAULT_PALETTE, type UDIPalette } from './Palette';
import { RECORD_URL_FIELD, recordLink, type RecordUrlFn } from './recordUrl';
import type { DataSelections, RangeSelection } from './DataSourcesStore';
import { useDataSourcesStore } from './DataSourcesStore';
import { useSelectionStore } from './SelectionStore';
import { getQueryBackend } from './queryBackend';
import { orderCategories } from './domainCompute';
import { scaleLinear } from 'd3-scale';
import {
  timeColumns,
  isEpochMs,
  timeFormatOf,
  withBinUnits,
  binEdgeFormat,
  DAYS_PER_YEAR,
} from './temporal';
import { spreadLabels, DEFAULT_LABEL_GAP_FRACTION } from './labelLayout';
import { PICK_SIGNAL, pickDimTest, selectFields } from './pointSelect';
import { withArcLabels } from './arcLabels';
const dataSourcesStore = useDataSourcesStore();
// Declared up here rather than beside the template: performDataTransformation
// reads it to decide whether allData is needed, and a later declaration would
// sit in the temporal dead zone if a watcher ever gained `immediate: true`.
const slots = useSlots();
import { storeToRefs } from 'pinia';
import { debounce } from 'lodash';

const { loading, tablesVersion } = storeToRefs(dataSourcesStore);

export interface ParserProps {
  spec: UDIGrammar;
  // Optional props use `?: T | undefined` so callers under
  // `exactOptionalPropertyTypes: true` (e.g. host apps with strict
  // tsconfigs) can pass an explicit undefined without the compiler
  // rejecting it. Vue treats both forms the same at runtime.
  selections?: DataSelections | undefined;
  /** Map entity names to canonical data URLs, overriding whatever the spec contains. */
  sourceResolver?: Record<string, string> | undefined;
  /**
   * Make the chart fill its parent container (both width and height) and
   * resize when the container changes. Sets Vega-Lite `width: 'container'`,
   * `height: 'container'`, and `autosize: { type: 'fit', contains: 'padding' }`.
   *
   * Requires the parent to have a definite height. Default: false (chart
   * renders at its natural height).
   */
  fillContainer?: boolean | undefined;
  /**
   * Consumer-supplied default color palette for charts and tables. Sets the
   * categorical colors, ordinal colors, single mark color, and continuous
   * (numeric) color ramp. A spec-level per-encoding `range` still overrides
   * it. Passed as a separate prop — not part of the spec — so a function-
   * valued ramp survives (the spec is JSON-cloned internally).
   */
  palette?: UDIPalette | undefined;
  /**
   * Multiplier on every text size the chart or table draws — axis and legend
   * labels, titles, table cells. 1 (the default) keeps Vega's and ag-grid's
   * stock sizes; raise it for a projector.
   */
  fontScale?: number | undefined;
  /**
   * Maps a row to the URL of that record's own page. Tables gain a leading
   * link column and point marks open the link on a plain click (a modifier
   * click still picks). Rows it returns nothing for — aggregates — get no
   * link. A separate prop, like `palette`, because the spec is JSON-cloned.
   */
  recordUrl?: RecordUrlFn | undefined;
  /**
   * The selection scope this chart reads its filters from and writes its
   * brushes to (see `useSelectionStore`). Charts in different scopes share the
   * loaded tables but never each other's selections, so a host can run
   * several independent dashboards on one page. Read once, when the chart
   * mounts. Default `''`, the scope every host that never names one shares.
   */
  scope?: string | undefined;
}

// Expose data selections to parent component
const emit = defineEmits<{
  (e: 'selectionChange', selection: DataSelections): void;
  (
    e: 'dataReady',
    payload: {
      data: object[] | null;
      allData: object[] | null;
      isSubset: boolean;
      /** Non-null when a remote row-level result was capped server-side. */
      truncated: { cap: number; sampled: boolean } | null;
    },
  ): void;
  /** The data step failed (local transformation or remote query); null once
   *  a later run succeeds. */
  (e: 'renderError', error: { message: string } | null): void;
}>();

const props = defineProps<ParserProps>();
// A computed, not a constant: a host may set `scope` after the element mounts
// (React sets custom-element props in a layout effect), and the chart must then
// follow it to that scope's selections.
const selectionStore = computed(() => useSelectionStore(props.scope ?? ''));
const selectionHash = computed(() => selectionStore.value.selectionHash);

// Palette fallback chain: own prop → UDIToolkitProvider's injected palette →
// undefined (VegaLite/TableComponent fall back to DEFAULT_PALETTE per channel
// internally). The injected value is a Ref so prop swaps at the provider
// propagate without a manual re-render here.
const injectedPalette = inject(UDI_PALETTE_KEY, null);
const effectivePalette = computed(
  () => props.palette ?? injectedPalette?.value,
);

// The truncation notice's grey is fixed in the scoped stylesheet and disappears
// on a dark surface. Hand the palette's muted color to CSS rather than restyling
// per element; unset, the stylesheet keeps its original value.
const chromeVars = computed<CSSProperties>(() => {
  const muted = effectivePalette.value?.mutedText;
  return {
    ...(muted != null ? { '--udi-vis-muted': muted } : {}),
    ...(props.fontScale != null ? { '--udi-font-scale': props.fontScale } : {}),
  };
});

const parsedSpec = ref<ParsedUDIGrammar | null>(null);
// Per-instance flag: true once this instance's own data sources have been
// loaded via initDataSources.  The shared [loading, selectionHash] watcher
// must not trigger buildVisualization before this — other UDIVis instances
// sharing the same Pinia store can flip `loading` before our data is ready.
const instanceReady = ref(false);

const isVegaLiteComponent = ref<boolean>(false);
const vegaLiteSpec = ref<string>('');
onMounted(() => {
  render();
});

/** The sources the mounted chart was built from (see render). */
let loadedSourcesKey: string | null = null;

async function render() {
  // console.log('udivis render');
  if (!props.spec) return; // CE may mount before spec prop is set
  // Deep clone props.spec so internal mutations (e.g. setDefaultDomains
  // adding mapping.domain) don't leak back through the CE props to the
  // host (React) — which would otherwise trigger a re-mount and lose
  // the brush/selection state.
  // withBinUnits: a time column's histogram bins fall on whole years.
  const nextSpec = withBinUnits(
    parseSpecification(JSON.parse(JSON.stringify(props.spec))),
  );
  // Only a spec reading other sources has anything to wait for. Dropping the
  // ready flag unmounts the chart, and a host rewrites the spec whenever its
  // filters change — on a brush's first move, too: the chart was torn down
  // under the user's drag.
  const sourcesKey = JSON.stringify(nextSpec.source);
  if (sourcesKey !== loadedSourcesKey) instanceReady.value = false;
  loadedSourcesKey = sourcesKey;
  parsedSpec.value = nextSpec;
  // Load data sources BEFORE binding selections — binding can change
  // selectionHash which triggers the [loading, selectionHash] watcher.
  // If data isn't loaded yet that watcher would hit empty dataSources.
  // Remote backend: no local tables — the server owns the data.
  if (getQueryBackend().kind === 'local') {
    await dataSourcesStore.initDataSources(
      parsedSpec.value.source,
      props.sourceResolver,
    );
  }
  instanceReady.value = true;
  if (props.selections) {
    selectionStore.value.bindExternalDataSelections(props.selections);
  }
  buildVisualization();
}

watch(
  () => props.spec,
  () => {
    render();
  },
);

// Re-run render() if the host swaps in a new sourceResolver — e.g. if the
// consumer's data package finishes loading after this UDIVis has already
// mounted, or points at a different set of URLs. Without this watcher, the
// resolver's URLs only take effect on the next spec change, and the initial
// fetch has already gone out against the URL baked in the spec, which
// sometimes mismatches during local development.
watch(
  () => props.sourceResolver,
  () => {
    render();
  },
  { deep: true },
);

watch(
  () => props.selections,
  () => {
    if (props.selections) {
      selectionStore.value.bindExternalDataSelections(props.selections);
    }
  },
  { deep: true },
);

// Rebuild the Vega-Lite spec when `fillContainer` toggles so the
// height/autosize entries get added or removed accordingly.
watch(
  () => props.fillContainer,
  () => buildVisualization(),
);

watch(selectionHash, () => {
  // console.log('UDI-VIS: SelectionHash changed');
  const currentDataSelections = selectionStore.value.dataSelections;
  // console.log('emit selection change');
  // console.log(currentDataSelections);
  emit('selectionChange', currentDataSelections);
});

const debounceValue = computed(() => {
  return props.spec?.config?.debounce ?? 0;
});

const debouncedBuildVisualization = debounce(
  () => buildVisualization(),
  debounceValue.value,
);

// Also watch `tablesVersion` — bumped every time a source's parsed table
// is installed in the store. Catches the case where loading.value has
// already flipped false (because another instance's cached-source call
// raced ahead) but THIS instance's required source has only just arrived.
// Without this, getDataObject would return null on first buildVisualization
// and there'd be no trigger for the retry, leaving the chart stuck on
// "Loading..." until the user toggles table-view.
watch([loading, selectionHash, tablesVersion], () => {
  // Don't react to store-wide loading changes until this instance's own
  // data sources have been loaded (see instanceReady above).
  if (!instanceReady.value) return;
  if (debounceValue.value === 0) {
    buildVisualization();
    return;
  }
  debouncedBuildVisualization();
});

// Guards remote responses against out-of-order arrival: only the latest
// in-flight query may write results.
let remoteQueryEpoch = 0;

function buildVisualization(): void {
  if (!props.spec) {
    return;
  }
  // Re-parse from a fresh clone so any prior domain mutations (from
  // setDefaultDomains during a previous subset state) don't persist
  // when the filter is cleared.
  // withBinUnits: a time column's histogram bins fall on whole years.
  parsedSpec.value = withBinUnits(
    parseSpecification(JSON.parse(JSON.stringify(props.spec))),
  );
  const backend = getQueryBackend();
  if (backend.kind === 'remote') {
    const epoch = ++remoteQueryEpoch;
    transformError.value = null;
    void backend
      .query({
        source: parsedSpec.value.source,
        transformation: parsedSpec.value.transformation,
        // The local path reads brush state implicitly from the shared
        // store; the remote path forwards it explicitly. The STORE spreads
        // last: props.selections may include a React-side snapshot of this
        // viz's own brush that lags the store by a render — the store is
        // the source of truth for brush state.
        selections: {
          ...props.selections,
          ...selectionStore.value.dataSelections,
        },
        displayDataOnly: !needsAllData(parsedSpec.value),
      })
      .then((result) => {
        if (epoch !== remoteQueryEpoch) return; // stale response
        // Keep previous data visible while null — same as the local path.
        if (result == null) return;
        transformedData.value = result.displayData;
        transformedDataFull.value = result.allData;
        isTransformedDataSubset.value = result.isSubset;
        truncatedInfo.value = result.truncated ?? null;
        finishBuildVisualization();
      })
      .catch((error) => {
        if (epoch !== remoteQueryEpoch) return;
        console.error('Remote data query failed', error);
        transformError.value = error;
        transformedData.value = [];
        transformedDataFull.value = [];
        truncatedInfo.value = null;
        // Still finish: the error message renders inside the
        // visualizationBuilt-gated template — without this the card shows
        // "Loading..." forever instead of the failure.
        finishBuildVisualization();
      });
    return;
  }

  performDataTransformation(parsedSpec.value);
  if (transformedData.value == null) {
    return;
  }
  finishBuildVisualization();
}

// The render tail shared by the sync (local) and async (remote) query paths.
function finishBuildVisualization(): void {
  if (!parsedSpec.value) {
    return;
  }
  // Always lock axis domains to the full data extent. If we only did this
  // when isTransformedDataSubset is true, the initial chart would have a
  // dynamic scale, and when a filter later shrinks the data the scale
  // would recalculate — mismapping the brush pixel coordinates so the
  // brush rectangle appears to disappear / jump around.
  setDefaultDomains(parsedSpec.value, transformedDataFull.value);

  if (isVegaLiteCompatible(parsedSpec.value)) {
    vegaLiteSpec.value = convertToVegaSpec(parsedSpec.value);
    isVegaLiteComponent.value = true;
  } else {
    isVegaLiteComponent.value = false;
  }
  visualizationBuilt.value = true;

  if (!slots.default) {
    emit('dataReady', {
      data: transformedData.value,
      allData: transformedDataFull.value,
      isSubset: isTransformedDataSubset.value,
      truncated: truncatedInfo.value,
    });
  }
}

const visualizationBuilt = ref(false);

// Collect quantitative fields used on x/y/size by any bar or rect layer.
// Both rely on a zero-inclusive baseline (and rect additionally unions
// x with x2 automatically when no explicit domain is set). In layered
// specs those scales are shared, so sibling layers must not inject
// scale.zero=false or scale.domain on the same field — doing so would
// push the zero baseline off the scale and collapse mark widths.
function getZeroBaselineFields(spec: ParsedUDIGrammar): Set<string> {
  const out = new Set<string>();
  for (const representation of spec.representation) {
    if (representation.mark !== 'bar' && representation.mark !== 'rect')
      continue;
    if (!representation.mapping) continue;
    const mappings = Array.isArray(representation.mapping)
      ? representation.mapping
      : [representation.mapping];
    for (const m of mappings as Array<{
      encoding: string;
      field?: string;
      type?: string;
    }>) {
      if (m.encoding !== 'x' && m.encoding !== 'y' && m.encoding !== 'size')
        continue;
      if (!m.field || m.type !== 'quantitative') continue;
      out.add(m.field);
    }
  }
  return out;
}

function setDefaultDomains(
  spec: ParsedUDIGrammar,
  data: object[] | null,
): void {
  if (!data || data.length === 0) return;
  const firstObject = data[0] ?? {};
  const fields = Object.keys(firstObject);
  const numberDomainCache = new Map<string, [number, number]>();
  const catDomainCache = new Map<string, unknown[]>();
  const zeroBaselineFields = getZeroBaselineFields(spec);

  for (const representation of spec.representation) {
    const mark = representation.mark;
    if (!representation.mapping) continue;
    // Arc marks (pie/donut) rely on Vega-Lite's implicit theta stacking,
    // which requires the scale to start at 0. Computing a padded domain
    // here would override that and collapse small slices — notably
    // regressed with the vega-lite v5 → v6 bump.
    if (mark === 'arc') continue;
    const mappingList = Array.isArray(representation.mapping)
      ? representation.mapping
      : [representation.mapping];
    for (const mapping of mappingList) {
      // @ts-expect-error: I'm checking if domain exists, don't give me a type checking saying domain might not exist.
      if (mapping.domain) continue;
      // @ts-expect-error: I'm checking if domainWhenFiltered exists
      if (mapping.domainWhenFiltered === 'filtered') continue;
      // @ts-expect-error: same, but for field.
      if (!mapping.field) continue;
      // @ts-expect-error: Again...
      const field: string = mapping.field;
      if (!fields.includes(field)) continue;
      // @ts-expect-error: Again...
      if (!mapping.type) continue;
      // @ts-expect-error: Again...
      const type: DataTypes = mapping.type;
      // @ts-expect-error: checking domainWhenFiltered
      const domainWhenFiltered: string | undefined = mapping.domainWhenFiltered;
      if (type === 'quantitative') {
        // A bar spanning x..x2 is a histogram's bin (convertToVegaSpec marks
        // it pre-binned), so its x is anchored like a rect histogram's below,
        // or brushing it shrinks the axis to the bins that are left. Its y
        // stays with Vega-Lite, which sizes stacked bins by their totals.
        const channel: string = mapping.encoding;
        const binnedBarX =
          mark === 'bar' &&
          (channel === 'x' || channel === 'x2') &&
          (mappingList as Array<{ encoding: string }>).some(
            (m) => m.encoding === 'x2',
          );
        if (mark === 'bar' && !binnedBarX && domainWhenFiltered !== 'full')
          continue;
        // Rect marks (histograms) pair x with x2 and y with y2 on the
        // same scale. Without an explicit domain, vega-lite auto-fits
        // the scale to the *filtered* values flowing into the chart,
        // which collapses the x-axis as the brush narrows. Compute a
        // domain that unions both ends from allData so bin edges stay
        // anchored. Skip the partner encoding (x2/y2) — it shares the
        // x/y scale and doesn't need its own domain.
        if (mark === 'rect' || binnedBarX) {
          // TS 6 can infer `encoding` here without the previous
          // `@ts-expect-error: encoding is statically known` escape; the
          // unused directive was tripping TS2578 under the upgrade.
          const encoding: string = mapping.encoding;
          if (encoding === 'x2' || encoding === 'y2') continue;
          const partnerEncoding =
            encoding === 'x' ? 'x2' : encoding === 'y' ? 'y2' : null;
          const partner = partnerEncoding
            ? (mappingList as Array<{ encoding: string; field?: string }>).find(
                (m) => m.encoding === partnerEncoding,
              )
            : undefined;
          const partnerField = partner?.field;
          const valuesPrimary = data
            // @ts-expect-error: dynamic field access
            .map((d) => Number(d[field]))
            .filter((v: number) => isFinite(v));
          const valuesPartner = partnerField
            ? data
                // @ts-expect-error: dynamic field access
                .map((d) => Number(d[partnerField]))
                .filter((v: number) => isFinite(v))
            : [];
          const combined = [...valuesPrimary, ...valuesPartner];
          if (combined.length === 0) continue;
          let rectMin = Math.min(...combined);
          const rectMax = Math.max(...combined);
          // y on rect (histogram count) should include zero so bars
          // don't float off the baseline.
          if (encoding === 'y') rectMin = Math.min(rectMin, 0);
          // @ts-expect-error: mapping.domain assignment
          mapping.domain = [rectMin, rectMax];
          continue;
        }
        // In layered specs, sibling layers share a scale with any bar
        // or rect layer using this field — overriding that scale
        // pushes the zero baseline off-screen.
        if (zeroBaselineFields.has(field)) continue;
        if (numberDomainCache.has(field)) {
          // @ts-expect-error: Again...
          const [min, max] = numberDomainCache.get(field);
          if (mark === 'row') {
            // @ts-expect-error: Again...
            mapping.domain = { min, max };
          } else {
            // @ts-expect-error: Again...
            mapping.domain = [min, max];
          }
        } else {
          const values = data
            // @ts-expect-error: Again...
            .map((d) => Number(d[field]))
            .filter((v: number) => isFinite(v));
          if (values.length === 0) continue;
          let min = Math.min(...values);
          if (mark === 'bar') {
            min = Math.min(min, 0);
          }
          // const min = Math.min(...values, 0);
          const max = Math.max(...values);
          const extent = max - min;
          const padding = extent * 0.05;
          const paddedMin = min === 0 ? 0 : min - padding;
          const paddedMax = max + padding;
          if (mark === 'row') {
            // @ts-expect-error: Again...
            mapping.domain = { min: paddedMin, max: paddedMax };
          } else {
            // @ts-expect-error: Again...
            mapping.domain = [paddedMin, paddedMax];
          }
          numberDomainCache.set(field, [paddedMin, paddedMax]);
        }
      } else {
        // TODO, check if row categorical fields work here.
        // Ordered by value (or by total, for `sort: '-x' | '-y'`) rather than
        // by which row mentions a value first: row order changes with every
        // filter, and the domain order is both the axis order and the color
        // assignment.
        // @ts-expect-error: checking sort
        const sort: string | undefined = mapping.sort;
        const totalField =
          sort === '-x' || sort === '-y'
            ? (mappingList as Array<{ encoding: string; field?: string }>).find(
                (m) => m.encoding === sort.slice(1),
              )?.field
            : undefined;
        const cacheKey = `${field}|${totalField ?? ''}`;
        let domain = catDomainCache.get(cacheKey);
        if (!domain) {
          domain = orderCategories(data, field, totalField);
          catDomainCache.set(cacheKey, domain);
        }
        // @ts-expect-error: mapping.domain assignment
        mapping.domain = domain;
      }
    }
  }
}

// Read the numeric ends off a `Domain`, in either the `{min, max}` or the
// `[min, max]` form. Categorical domains have no bounds to report.
function numericDomainBounds(domain: unknown): {
  min?: number | undefined;
  max?: number | undefined;
} {
  if (Array.isArray(domain)) {
    const [min, max] = domain;
    return typeof min === 'number' && typeof max === 'number'
      ? { min, max }
      : {};
  }
  if (typeof domain === 'object' && domain !== null) {
    const { min, max } = domain as { min?: unknown; max?: unknown };
    return {
      ...(typeof min === 'number' ? { min } : {}),
      ...(typeof max === 'number' ? { max } : {}),
    };
  }
  return {};
}

// [min, max] of a field's numeric values in `rows`, or null when it has none.
function fieldRange(
  rows: unknown,
  field: string | undefined,
): [number, number] | null {
  if (!Array.isArray(rows) || !field) return null;
  let min = Infinity;
  let max = -Infinity;
  for (const row of rows) {
    const value = (row as Record<string, unknown>)[field];
    if (typeof value !== 'number' || !Number.isFinite(value)) continue;
    if (value < min) min = value;
    if (value > max) max = value;
  }
  return min <= max ? [min, max] : null;
}

/**
 * Compile a raw→label map into a Vega `labelExpr`: a chain of equality tests
 * ending in the raw label, so an unmapped value renders unchanged.
 *
 *   { "Children's Hospital of Philadelphia": "CHOP" }
 *   → datum.label === 'Children\'s Hospital of Philadelphia' ? 'CHOP' : datum.label
 *
 * Returns '' for an empty map so the caller can skip the axis override entirely.
 */
function buildLabelExpr(labels: Record<string, string>): string {
  const quote = (v: string) =>
    `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  const entries = Object.entries(labels).filter(
    ([raw, label]) => raw !== label,
  );
  if (entries.length === 0) return '';
  return entries.reduce(
    (fallback, [raw, label]) =>
      `datum.label === ${quote(raw)} ? ${quote(label)} : ${fallback}`,
    'datum.label',
  );
}

// Axis ticks for an age in days, in days, falling on whole years (or nice
// fractions of one): a days scale's own ticks (2000, 4000) read 5.5 y, 11.0 y.
// ponytail: a span under a few months ticks finer than the label's one
// decimal, so neighbouring labels can repeat.
function wholeYearTicks([minDays, maxDays]: [number, number], count: number) {
  return scaleLinear()
    .domain([minDays / DAYS_PER_YEAR, maxDays / DAYS_PER_YEAR])
    .ticks(count)
    .map((years) => years * DAYS_PER_YEAR);
}

// Pin axis tick values to the union of the two paired bin-boundary fields
// (e.g. x=start, x2=end for a histogram) so vega-lite's default "nice" step
// can't land ticks mid-bar. Reads from transformedDataFull so ticks reflect
// all bins, not just the filtered subset. No-op if data isn't ready or the
// fields aren't numeric.
function alignAxisToBinBoundaries(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  vegaEncoding: any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mapping: any[],
  primary: 'x' | 'y',
  partner: 'x2' | 'y2',
): void {
  const fullData = transformedDataFull.value;
  if (!fullData || fullData.length === 0) return;
  const primaryMap = mapping.find((m) => m.encoding === primary);
  const partnerMap = mapping.find((m) => m.encoding === partner);
  if (!primaryMap?.field || !partnerMap?.field) return;
  const boundaries = new Set<number>();
  for (const row of fullData) {
    const a = Number((row as Record<string, unknown>)[primaryMap.field]);
    const b = Number((row as Record<string, unknown>)[partnerMap.field]);
    if (Number.isFinite(a)) boundaries.add(a);
    if (Number.isFinite(b)) boundaries.add(b);
  }
  if (boundaries.size === 0) return;
  const observed = Array.from(boundaries).sort((a, b) => a - b);
  // Fill in boundaries for empty bins: rows for empty bins are absent from
  // the rollup output, so consecutive-boundary gaps in `observed` that are
  // larger than the smallest gap represent skipped bins. Infer the bin
  // width from the smallest positive gap (bins are uniform) and emit a
  // tick at every multiple-of-step inside the full range.
  let step = Infinity;
  for (let i = 1; i < observed.length; i++) {
    const diff = observed[i] - observed[i - 1];
    if (diff > 0 && diff < step) step = diff;
  }
  let values = observed;
  if (Number.isFinite(step) && step > 0 && observed.length >= 2) {
    const first = observed[0];
    const last = observed[observed.length - 1];
    const filled: number[] = [];
    // Accumulate by step count to avoid float drift from repeated +step.
    const n = Math.round((last - first) / step);
    for (let i = 0; i <= n; i++) filled.push(first + i * step);
    values = filled;
  }
  if (vegaEncoding[primary].axis == null) {
    vegaEncoding[primary].axis = {};
  }
  vegaEncoding[primary].axis.values = values;
  vegaEncoding[primary].axis.labelOverlap = 'parity';
}

function isVegaLiteCompatible(spec: ParsedUDIGrammar): boolean {
  return !spec.representation.map((x) => x.mark).includes('row');
}

const transformError = ref();
watch(transformError, (error) =>
  emit(
    'renderError',
    error ? { message: String(error.message ?? error) } : null,
  ),
);

// shallowRef, not ref: these hold query results — up to 9474 x 258 for HuBMAP
// `datasets` — and a deep ref would lazily wrap every row in a reactive Proxy.
// TableComponent's fieldDomains scans a whole column per mapping, so those
// reads went through millions of get traps plus dependency tracking: measured
// 7223ms for a 258-field table, 742ms with shallowRef. Safe because both are
// only ever *replaced* (performDataTransformation, the remote branch, and
// loadMoreRows all assign a fresh array) — never mutated in place.
const transformedData = shallowRef<object[] | null>(null);
const transformedDataFull = shallowRef<object[] | null>(null);
const isTransformedDataSubset = ref<boolean>(false);
// Set when a remote row-level result was capped server-side (the browser
// only has the first `cap` rows). Always null in local mode.
const truncatedInfo = ref<{ cap: number; sampled: boolean } | null>(null);
const loadingMore = ref(false);

/** Fetch the next window of a capped row-level result and append it.
 *  Guarded by the epoch: a selection change mid-request restarts from
 *  offset 0 and discards this append. */
async function loadMoreRows(): Promise<void> {
  const backend = getQueryBackend();
  if (backend.kind !== 'remote' || !parsedSpec.value || loadingMore.value) {
    return;
  }
  const epoch = remoteQueryEpoch;
  loadingMore.value = true;
  try {
    const result = await backend.query({
      source: parsedSpec.value.source,
      transformation: parsedSpec.value.transformation,
      // Store last — same precedence rationale as buildVisualization.
      selections: {
        ...props.selections,
        ...selectionStore.value.dataSelections,
      },
      offset: transformedData.value?.length ?? 0,
    });
    if (epoch !== remoteQueryEpoch || result == null) return;
    transformedData.value = [
      ...(transformedData.value ?? []),
      ...result.displayData,
    ];
    truncatedInfo.value = result.truncated ?? null;
    finishBuildVisualization();
  } catch (error) {
    console.error('Loading more rows failed', error);
  } finally {
    loadingMore.value = false;
  }
}

// Whether to run the second, unfiltered pipeline pass (allData / extent).
// Charts need it even when the pipeline ends in a rollup, which the store would
// otherwise skip: setDefaultDomains builds every scale domain from it, so a
// filter can't drop categories off the axis or shift their colors.
// TableComponent takes `data` only — it never reads allData, so for a row/table
// spec that pass is another full materialization of the source (259ms for
// HuBMAP's 9474 x 258 `datasets`) computed and thrown away. Skip it, unless a
// default slot is present: that branch renders instead of TableComponent and
// does expose allData to the consumer.
function needsAllData(spec: ParsedUDIGrammar): boolean {
  return isVegaLiteCompatible(spec) || !!slots.default;
}

function performDataTransformation(spec: ParsedUDIGrammar) {
  try {
    transformError.value = null;
    truncatedInfo.value = null;
    const dataObjects = dataSourcesStore.getDataObject(
      spec.source.map((x) => x.name),
      spec.transformation,
      { displayDataOnly: !needsAllData(spec), scope: props.scope ?? '' },
    );
    // Keep previous data visible while loading/null — avoids "Loading..." flash
    if (dataObjects == null) return;
    const { allData, displayData, isDisplayDataSubset } = dataObjects;

    transformedData.value = displayData;
    transformedDataFull.value = allData;
    isTransformedDataSubset.value = isDisplayDataSubset;
  } catch (error) {
    console.error('Failed to complete data transformation', error);
    transformError.value = error;
    // Clear stale data so the chart renders empty instead of keeping
    // the last successful state.
    transformedData.value = [];
    transformedDataFull.value = [];
  }
}

function convertToVegaSpec(spec: ParsedUDIGrammar): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const vegaSpec: any = {
    $schema: 'https://vega.github.io/schema/vega-lite/v6.json',
    // data: { url: './data/penguins.csv' },
    width: 'container',
    // fit-x makes the `width` signal mean the TOTAL width (axes included),
    // so scheduleVegaResize writing offsetWidth into it lines up exactly with
    // the container. Without this, Vega-Lite defaults to autosize 'pad' where
    // `width` is only the data area and axis padding is added outside it — the
    // signal write then overshoots, the SVG overflows the container, and tick
    // labels lay out for the wrong width (irregular spacing + flicker on resize).
    autosize: { type: 'fit-x', contains: 'padding' },
    data: { name: 'udi_data', values: [] },
  };
  if (props.fillContainer) {
    // Make the chart resize to fit BOTH dimensions of its container. The
    // `fit` autosize type instructs Vega-Lite to shrink the plot area so
    // axes/title/legend fit inside the given width × height.
    vegaSpec.height = 'container';
    vegaSpec.autosize = { type: 'fit', contains: 'padding' };
  }

  // add data. Don't reset transformError here — performDataTransformation
  // owns it, and resetting would swallow an error set earlier in this
  // same buildVisualization cycle.
  // Shallow-copied, for two independent reasons.
  //
  // Vega tags every datum it ingests with an internal id. A changeset that
  // removes all rows and re-inserts the SAME object identities — which the
  // store's memoized `getDataObject` hands back on a repeat query — cancels out
  // in its dataflow, so the encoding is never recomputed and marks keep their
  // previous positions while `view.data()` reports the new values. That is the
  // "chart is wrong until I toggle table view and back" failure: a re-embed
  // ingests fresh tuples and the picture corrects itself.
  //
  // And the rows below are about to be written to (label layout adds a column),
  // which must not reach into the store's cache: that data is shared with every
  // other consumer of the same query.
  vegaSpec.data!.values = (transformedData.value ?? []).map((row) => ({
    ...row,
  }));
  // Each row carries its record's link, for VegaLite's click handler.
  let hasRecordLinks = false;
  if (props.recordUrl) {
    const source = spec.source[0]?.name ?? '';
    for (const row of vegaSpec.data.values) {
      const url = recordLink(props.recordUrl, row, source);
      if (url) {
        row[RECORD_URL_FIELD] = url;
        hasRecordLinks = true;
      }
    }
  }

  debugVegaData.value = vegaSpec.data.values;

  // add layers
  const inputLayers = spec.representation as VisualizationLayer[];
  if (!Array.isArray(inputLayers)) {
    throw new Error('invalid spec passed to vega conversion');
  }

  const zeroBaselineFields = getZeroBaselineFields(spec);
  // Epoch-ms date columns go to Vega-Lite as `temporal`, which formats the
  // axis, tooltip and legend as dates. Only the Vega-Lite type changes: the
  // spec's own type stays `quantitative`, so domains and brushes still work on
  // the stored numbers.
  const dateColumns = timeColumns(spec);

  const outputLayers = inputLayers.flatMap((layer, layerIndex) => {
    const mapping = Array.isArray(layer.mapping)
      ? layer.mapping
      : [layer.mapping];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const vegaEncoding: any = {};
    for (const map of mapping) {
      const { encoding } = map;
      const isTime =
        !('value' in map) &&
        map.type === 'quantitative' &&
        isEpochMs(dateColumns, map.field);
      if ('value' in map) {
        vegaEncoding[encoding] = {
          value: map.value,
        };
      } else {
        // escape "." in field names. e.g. "species.name" becomes "species\\.name"
        const escapedField = map.field.replace(/\./g, '\\.');
        vegaEncoding[encoding] = {
          field: escapedField,
          type: isTime ? 'temporal' : map.type,
        };
        // Vega-Lite's default of a tick per 40px puts a time axis on quarters,
        // then drops every other label to stop overlaps — on a range starting
        // after January that drops every January, the ticks that print the
        // year. A tick per 100px lands multi-year ranges on whole years.
        if (isTime && encoding === 'x') {
          vegaEncoding[encoding].axis = {
            tickCount: { expr: 'ceil(width / 100)' },
          };
        }
        // The tooltip reads the field's format, as tables and filter chips
        // do; the axis keeps its own calendar labels. Without it a binned
        // bar's range (start – end) is formatted as a plain number, even on a
        // time scale: 1.76e+12 – 1.78e+12.
        if (isTime) {
          Object.assign(vegaEncoding[encoding], {
            format: 'epoch_ms',
            formatType: 'udiTime',
          });
        }
        // The other time formats (a year, an age in days, epoch seconds) keep
        // their quantitative scale in stored units, so domains, brushes and
        // filters are untouched; only the labels go through formatTime. A
        // field-level formatType reaches the tooltip but not the guides, so
        // the axis and legend each get it too.
        const labelFormat =
          !isTime && map.type === 'quantitative'
            ? timeFormatOf(dateColumns, map.field)
            : undefined;
        if (labelFormat) {
          const format = { format: labelFormat, formatType: 'udiTime' };
          Object.assign(vegaEncoding[encoding], format);
          if (encoding === 'x' || encoding === 'y') {
            // From all rows, so the ticks hold still as filters change.
            // A binned age (x paired with x2) ticks at its bar edges instead,
            // which withBinUnits puts on whole years.
            const binned = mapping.some((m) => m.encoding === `${encoding}2`);
            const extent =
              labelFormat === 'days' &&
              !binned &&
              fieldRange(transformedDataFull.value, map.field);
            vegaEncoding[encoding].axis = extent
              ? {
                  ...format,
                  values: wholeYearTicks(extent, encoding === 'x' ? 8 : 5),
                }
              : format;
          } else if (encoding === 'color' || encoding === 'size') {
            vegaEncoding[encoding].legend = format;
          }
        }
      }
      if (
        (encoding === 'x' || encoding === 'y' || encoding === 'size') &&
        !('value' in map) &&
        map.type === 'quantitative' &&
        // A time scale has no zero; Vega-Lite drops it with a warning.
        !isTime &&
        layer.mark !== 'bar' &&
        layer.mark !== 'rect' &&
        !zeroBaselineFields.has(map.field)
      ) {
        if (vegaEncoding[encoding].scale == null) {
          vegaEncoding[encoding].scale = {};
        }
        // scale.zero only applies to continuous scales; setting it on a
        // band (nominal) scale triggers "zero is dropped" in Vega-Lite v6
        // and breaks layered specs that mix quantitative + nominal axes.
        // Bar marks also need zero in their scale so the bar baseline
        // maps correctly — otherwise bars collapse to zero width when
        // the data range excludes 0. The shared-scale check via
        // zeroBaselineFields extends that to sibling layers in layered specs.
        vegaEncoding[encoding].scale['zero'] = false;
        // Note: no scale.padding here. setDefaultDomains already adds 5% padding
        // on each side for non-bar quantitative encodings. Adding scale.padding
        // on top of that caused axis ranges to extend well beyond the data
        // (e.g., a count axis starting at -20 for all-positive data).
      }
      if (layer.mark === 'area' && encoding === 'y') {
        vegaEncoding[encoding].stack = false;
      }
      // TODO: map our domain/range to vega format domain/range
      if ('domain' in map) {
        if (vegaEncoding[encoding].scale == null) {
          vegaEncoding[encoding].scale = {};
        }
        // `NumberDomain` is the documented `{min, max}` form, but vega-lite reads
        // an object domain as a *data reference* ({data, field}) and dies with
        // "Undefined data set name: undefined". Translate it to the array (or
        // one-sided domainMin/domainMax) form vega-lite actually wants. The table
        // renderer consumes {min,max} itself — row marks never reach here, they
        // are handled by TableComponent.
        const domain = map.domain as unknown;
        const isNumberDomain =
          typeof domain === 'object' &&
          domain !== null &&
          !Array.isArray(domain) &&
          ('min' in domain || 'max' in domain);
        if (isNumberDomain) {
          const { min, max } = domain as { min?: number; max?: number };
          if (min != null && max != null) {
            vegaEncoding[encoding].scale['domain'] = [min, max];
          } else if (min != null) {
            vegaEncoding[encoding].scale['domainMin'] = min;
          } else if (max != null) {
            vegaEncoding[encoding].scale['domainMax'] = max;
          }
        } else {
          vegaEncoding[encoding].scale['domain'] = domain;
        }
      }
      if ('range' in map) {
        if (vegaEncoding[encoding].scale == null) {
          vegaEncoding[encoding].scale = {};
        }
        vegaEncoding[encoding].scale['range'] = map.range;
      }
      if ('omitLegend' in map && map.omitLegend) {
        vegaEncoding[encoding].legend = null;
      }
      if ('title' in map && map.title != null) {
        vegaEncoding[encoding].title = map.title;
      }
      if ('labels' in map && map.labels != null) {
        const labelExpr = buildLabelExpr(map.labels);
        if (labelExpr) {
          // Relabel the axis/legend text only. Vega evaluates labelExpr against
          // `datum.label` at render time, so the data keeps its raw values and
          // selections, filters and tooltips are untouched.
          const target =
            encoding === 'color' || encoding === 'size' ? 'legend' : 'axis';
          if (vegaEncoding[encoding][target] == null) {
            vegaEncoding[encoding][target] = {};
          }
          if (vegaEncoding[encoding][target] !== null) {
            vegaEncoding[encoding][target].labelExpr = labelExpr;
          }
        }
      }
    }

    let selectParam: {
      name: string;
      select: { type: 'point' | 'interval'; encodings?: string[]; on?: string };
      value?: RangeSelection | null;
    } | null = null;
    if (layer.select) {
      selectParam = {
        name: layer.select.name,
        select: {
          type: layer.select.how.type,
        },
      };
      if (layer.select.how.type === 'interval') {
        selectParam.select['encodings'] = layer.select.how.on.split('');
      }
      // else {
      //   // selectParam.select['on'] = 'click';
      //   // selectParam.select['encodings'] = 'sex';
      // }

      // `DataSelection` doesn't carry a `source` field — the spec author
      // doesn't bind a selection to a specific data source directly. We
      // associate it with the spec's primary source (the first entry of
      // `spec.source`, which is guaranteed by `parseSpecification` to be
      // an array). Previously this read `layer.select.source` which was
      // always `undefined` at runtime; using the spec's source gives the
      // store a meaningful key for selection bookkeeping.
      selectionStore.value.watchDataSelection(
        spec.source[0]?.name ?? '',
        layer.select.name,
        layer.select.how.type, // TODO: set point if needed
      );
      if (selectParam.select.type === 'interval') {
        signalKeys.value = [layer.select.name];
        if (layer.select.how.type === 'interval' && layer.select.how.field) {
          const axes = layer.select.how.on.split('');
          const overrideField = layer.select.how.field;
          const fieldRemap: Record<string, string> = {};
          for (let i = 0; i < axes.length; i++) {
            const encodingMatch = mapping.find(
              (m) => m.encoding === axes[i] && 'field' in m,
            );
            if (encodingMatch && 'field' in encodingMatch) {
              const target = Array.isArray(overrideField)
                ? overrideField[i]
                : overrideField;
              if (target) {
                fieldRemap[encodingMatch.field] = target;
              }
            }
          }
          signalFieldMap.value[layer.select.name] = fieldRemap;
        }
      } else {
        pointSelect.value = layer.select;
        // Dim the marks a Shift gesture hasn't picked. The signal is null
        // outside a gesture, and the condition has no default branch, so
        // the mark keeps its own opacity then.
        const pickFields = selectFields(layer.select.fields);
        if (pickFields.length > 0 && vegaEncoding.opacity == null) {
          vegaEncoding.opacity = {
            condition: { test: pickDimTest(pickFields), value: 0.25 },
          };
          vegaSpec.params = [{ name: PICK_SIGNAL, value: null }];
        }
      }
    }
    // For rect histograms (x/x2 or y/y2 pair), inset both anchors by a pixel
    // so adjacent bars have a symmetric 2px gap rather than touching or being
    // trimmed from one side only. Mirrors (and doubles) the default bin
    // spacing that vega-lite's `bar + bin: true` applies for free — rect
    // + explicit binby doesn't get it otherwise.
    // Also pin axis ticks to every bin boundary so tick marks line up with
    // bar edges instead of vega-lite's default "nice" step (which lands in
    // the middle of bars at coarse steps or oversamples at fine steps).
    // labelOverlap: 'parity' lets vega-lite drop crowded labels while
    // keeping all boundary ticks visible.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const markConfig: any = { type: layer.mark, tooltip: true };
    // A brushable chart shows a crosshair over its plot and marks, so it reads
    // as draggable; the brush rect keeps Vega-Lite's own `move` cursor.
    if (selectParam?.select.type === 'interval') {
      markConfig.cursor = 'crosshair';
      vegaSpec.view = { ...vegaSpec.view, cursor: 'crosshair' };
    }
    // A point opens its record (VegaLite's click handler); say so on hover.
    if (hasRecordLinks && layer.mark === 'point') markConfig.cursor = 'pointer';
    // Dashed strokes distinguish annotation layers (reference lines) from data.
    if (Array.isArray(layer.strokeDash) && layer.strokeDash.length > 0) {
      markConfig.strokeDash = layer.strokeDash;
    }
    // Step interpolation for quantities that hold between observations.
    if (layer.interpolate) markConfig.interpolate = layer.interpolate;
    // Text placement. Without these a label is centred on its anchor, so half of
    // it lands on top of whatever it is annotating.
    if (layer.align) markConfig.align = layer.align;
    if (typeof layer.dx === 'number') markConfig.dx = layer.dx;
    if (typeof layer.dy === 'number') markConfig.dy = layer.dy;
    if (layer.stroke) markConfig.stroke = layer.stroke;
    if (typeof layer.strokeWidth === 'number')
      markConfig.strokeWidth = layer.strokeWidth;
    if (typeof layer.strokeOpacity === 'number')
      markConfig.strokeOpacity = layer.strokeOpacity;
    if (layer.mark === 'rect' || layer.mark === 'bar') {
      const hasXPair =
        mapping.some((m) => m.encoding === 'x') &&
        mapping.some((m) => m.encoding === 'x2');
      const hasYPair =
        mapping.some((m) => m.encoding === 'y') &&
        mapping.some((m) => m.encoding === 'y2');
      // A bar spanning x..x2 with a quantitative height is a histogram's bin.
      // Vega-Lite reads such a bar as a horizontal range (a thin line at each
      // height) unless x is marked pre-binned; marked, the bins stand
      // upright and a colour stacks them, as it stacks a plain bar chart.
      if (
        layer.mark === 'bar' &&
        hasXPair &&
        vegaEncoding.y?.type === 'quantitative'
      ) {
        vegaEncoding.x.bin = { binned: true };
      }
      // Whole-year date bins read their edges as years: an edge lands up to
      // 18 hours from 1 January (withBinUnits), so as a date it reads 12/31
      // west of UTC. An epoch_ms axis keeps Vega's calendar ticks, so only its
      // tooltip changes; an epoch_s axis ticks at the edges and changes too.
      if (hasXPair) {
        const fieldOf = (encoding: string) =>
          (mapping as Array<{ encoding: string; field?: string }>).find(
            (m) => m.encoding === encoding,
          )?.field;
        const [start, end] = [fieldOf('x'), fieldOf('x2')];
        const row = transformedDataFull.value?.[0] as
          Record<string, unknown> | undefined;
        const edgeFormat =
          start && end && row
            ? binEdgeFormat(dateColumns.get(start), row[start], row[end])
            : undefined;
        if (edgeFormat) {
          // x2 too: a rect's tooltip lists the end as its own row, where a
          // pre-binned bar's folds it into x's range.
          for (const channel of ['x', 'x2'])
            Object.assign(vegaEncoding[channel], {
              format: edgeFormat,
              formatType: 'udiTime',
            });
          if (vegaEncoding.x.axis?.formatType === 'udiTime')
            vegaEncoding.x.axis.format = edgeFormat;
        }
      }
      // Bin-boundary ticks are raw numbers, which a time axis labels as
      // minutes; its own ticks land on calendar boundaries instead. An axis
      // that already has explicit ticks keeps them.
      if (hasXPair) {
        markConfig.xOffset = 1;
        markConfig.x2Offset = -1;
        if (
          vegaEncoding.x?.type !== 'temporal' &&
          vegaEncoding.x?.axis?.values == null
        )
          alignAxisToBinBoundaries(vegaEncoding, mapping, 'x', 'x2');
      }
      if (hasYPair) {
        markConfig.yOffset = 1;
        markConfig.y2Offset = -1;
        if (
          vegaEncoding.y?.type !== 'temporal' &&
          vegaEncoding.y?.axis?.values == null
        )
          alignAxisToBinBoundaries(vegaEncoding, mapping, 'y', 'y2');
      }
    }
    // Nudge apart marks that would land on the same spot — two labels sharing a
    // value are both unreadable. The adjusted positions go into a column of their
    // own on the shared dataset (rather than a per-layer copy of the data, which
    // the runtime's changeset would not keep up to date) and this layer alone
    // reads from it.
    if (layer.avoidOverlap) {
      const axis = vegaEncoding.y ? 'y' : 'x';
      const otherAxis = axis === 'y' ? 'x' : 'y';
      // Field names are read straight off the mapping, not off vegaEncoding,
      // whose copies have their dots escaped for vega-lite.
      const fieldOf = (encoding: string) => {
        const map = mapping.find((m) => m.encoding === encoding);
        return map && !('value' in map) ? map.field : undefined;
      };
      const positionField = fieldOf(axis);
      // `domain` lives on field mappings only — a value mapping has none — so it
      // has to be narrowed before it is read, exactly as `field` is above.
      const domainOf = (encoding: string) => {
        const map = mapping.find((m) => m.encoding === encoding);
        return map && 'domain' in map ? map.domain : undefined;
      };
      const bounds = numericDomainBounds(domainOf(axis));
      // How far the field spans: the fallback scale for a layer that wants its
      // labels separated but declares no explicit domain.
      const range = fieldRange(vegaSpec.data.values, positionField);
      const span =
        bounds.min !== undefined && bounds.max !== undefined
          ? bounds.max - bounds.min
          : range
            ? range[1] - range[0]
            : 0;
      const minGap =
        typeof layer.avoidOverlap === 'number'
          ? layer.avoidOverlap
          : span * DEFAULT_LABEL_GAP_FRACTION;
      // A zero span means every mark is at the same position and there is no
      // scale to express a separation on; leave them stacked rather than
      // inventing a distance.
      if (positionField && minGap > 0) {
        const spreadField = `__spread_${layerIndex}_${axis}`;
        spreadLabels(vegaSpec.data.values, {
          positionField,
          outField: spreadField,
          minGap,
          // Only the marks the layer actually draws take part: a template
          // suppresses one by nulling its *other* axis, not its position.
          requiredField: fieldOf(otherAxis),
          limit: bounds,
        });
        vegaEncoding[axis] = { ...vegaEncoding[axis], field: spreadField };
      }
    }

    const outputLayer: {
      mark: { type: VisualizationLayer['mark']; tooltip: boolean };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      encoding: any;
      params?: (typeof selectParam)[];
    } = {
      // tooltip: true shows a tooltip with all encoded field values on hover
      mark: markConfig,
      encoding: vegaEncoding,
    };
    if (selectParam && selectParam.select.type === 'interval') {
      outputLayer.params = [selectParam];
    }

    // An outlined text mark has to be drawn twice. SVG paints stroke over fill,
    // and vega emits no paint-order, so a single pass with a 3px white stroke
    // hollows out 11px glyphs. Drawing the outline pass first and the same text
    // again unstroked on top leaves the halo showing only outside the letters.
    if (layer.mark === 'text' && layer.stroke) {
      const fillOnly = { ...markConfig };
      delete fillOnly.stroke;
      delete fillOnly.strokeWidth;
      delete fillOnly.strokeOpacity;
      return [outputLayer, { ...outputLayer, mark: fillOnly }];
    }

    return outputLayer;
  });
  vegaSpec['layer'] = withArcLabels(outputLayers, {
    textColor: effectivePalette.value?.text ?? DEFAULT_PALETTE.text,
    // VegaLite's config sizes text marks at 11px times the font scale.
    fontSize: 11 * (props.fontScale ?? 1),
    rows: vegaSpec.data.values,
  });

  const titleSpec =
    typeof spec.title === 'string' ? { text: spec.title } : spec.title;
  if (titleSpec?.text) {
    // Vega anchors a title across the plot width. Left is the default because a
    // centred heading reads as a chart caption rather than as a key.
    const anchor = { left: 'start', center: 'middle', right: 'end' }[
      titleSpec.align ?? 'left'
    ];
    vegaSpec['title'] = { text: titleSpec.text, anchor };
  }

  return JSON.stringify(vegaSpec);
}
const signalKeys = ref<string[]>([]);
const signalFieldMap = ref<Record<string, Record<string, string>>>({});
const pointSelect = ref<DataSelection>();

const debugVegaData = ref();
</script>

<template>
  <!-- Gate on per-instance readiness, not the shared dataSourcesStore.loading
       flag. Other consumers (e.g. queryData from a React host) can flip
       loading=true mid-session for their own fetches, which would otherwise
       make every mounted UDIVis flash back to "Loading..." even though its
       own data is already cached. -->
  <template v-if="instanceReady && visualizationBuilt">
    <div class="error-message" v-if="transformError">
      {{ transformError.message }}
    </div>
    <div class="truncation-note" v-if="truncatedInfo" :style="chromeVars">
      Showing first
      {{ (transformedData?.length ?? truncatedInfo.cap).toLocaleString() }}
      rows (result truncated server-side)
      <button
        class="load-more-button"
        :disabled="loadingMore"
        @click="loadMoreRows"
      >
        {{
          loadingMore
            ? 'Loading…'
            : `Load ${truncatedInfo.cap.toLocaleString()} more`
        }}
      </button>
    </div>
    <template v-if="slots.default">
      <slot
        :data="transformedData"
        :allData="transformedDataFull"
        :isSubset="isTransformedDataSubset"
      />
    </template>
    <template v-else-if="isVegaLiteComponent">
      <VegaLite
        :spec="vegaLiteSpec"
        :hide-actions="props.spec.config?.hideActions"
        :signal-keys="signalKeys"
        :signal-field-map="signalFieldMap"
        :point-select="pointSelect"
        :selections="props.selections"
        :scope="props.scope ?? ''"
        :palette="effectivePalette"
        :font-scale="props.fontScale"
      />
    </template>
    <template v-else>
      <TableComponent
        :data="transformedData"
        :spec="parsedSpec"
        :palette="effectivePalette"
        :fill-container="props.fillContainer"
        :font-scale="props.fontScale"
        :record-url="props.recordUrl"
      />
    </template>
  </template>
  <template v-else>
    <p>Loading...</p>
  </template>
</template>

<style scoped lang="scss">
.error-message {
  color: #e53935; // $negative, but don't want quasar vars in component
  margin: 6px;
}
.truncation-note {
  // The fallback is the value this carried before the palette gained chrome
  // colors; on a dark surface the grey is unreadable, so a themed palette
  // overrides it through `--udi-vis-muted` (see `chromeVars`).
  color: var(--udi-vis-muted, #757575);
  font-size: calc(0.75rem * var(--udi-font-scale, 1));
  margin: 2px 6px;
}
.load-more-button {
  margin-left: 6px;
  font-size: calc(0.75rem * var(--udi-font-scale, 1));
  color: #1976d2;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  text-decoration: underline;
  &:disabled {
    color: var(--udi-vis-muted, #9e9e9e);
    cursor: default;
    text-decoration: none;
  }
}
</style>

<style>
/* The custom element's own box (ce-entry.ts). Unscoped, since no scope
   attribute reaches the host element; :where() keeps it at zero specificity,
   so any rule a host page writes for udi-vis wins. */
:where(udi-vis) {
  display: block;
  width: 100%;
}
</style>
