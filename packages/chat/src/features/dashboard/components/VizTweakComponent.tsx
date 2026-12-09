import { useCallback, useId, useMemo } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  useApiConfig,
  useDataPackage,
  useDashboard,
  useDashboardStore,
  useDataFiltersStore,
  useDataPackageStore,
  useTracker,
} from '@/app/UDIChatContext';
import type { UDIGrammar } from 'udi-toolkit/react';
import { swapPlainField, swapDimensionField, swapMeasureField } from '@/utils/specMutations';
import { computeTweakableParams } from '../utils/tweakability';
import { useTemplateRebind } from '../hooks/useTemplateRebind';
import { StratifierGroupingControl } from './StratifierGroupingControl';
import type { TweakableParam } from './VizTweakComponent.types';

interface VizTweakComponentProps {
  spec: UDIGrammar;
  messageIndex: number;
  toolCallIndex: number;
  /** `inline` (the dashboard card): compact pickers in a row, each naming its
   *  field. `stacked` (the chat's chart card): the design's labelled inputs,
   *  one per row at full width. */
  layout?: 'inline' | 'stacked';
  /** The dashboard card splits a stratified chart's controls in two: `split`
   *  (the stratifier and its groups, the card's Split By row, drawn as chips)
   *  and `rest` (everything else, the card's tweak panel). Omitted: all. */
  only?: 'split' | 'rest';
}

export function VizTweakComponent({
  spec,
  messageIndex,
  toolCallIndex,
  layout = 'inline',
  only,
}: VizTweakComponentProps) {
  const labelPrefix = useId();
  const stacked = layout === 'stacked';
  const sourceFields = useDataPackage((s) => s.sourceFields);
  const cubeMeasureFields = useDataPackage((s) => s.cubeMeasureFields);
  const getFieldLabel = useDataPackage((s) => s.getFieldLabel);
  const quantitativeSourceFields = useDataPackage((s) => s.quantitativeSourceFields);
  const categoricalSourceFields = useDataPackage((s) => s.categoricalSourceFields);
  const dashboardStore = useDashboardStore();
  const dataFiltersStore = useDataFiltersStore();
  const dataPackageStore = useDataPackageStore();
  const trackEvent = useTracker();
  const apiConfig = useApiConfig();

  const vizKey = `${messageIndex}-${toolCallIndex}`;
  // Subscribed rather than passed in, so the panel reflects the bindings a
  // re-bind just accepted.
  const viz = useDashboard((s) => s.activeVisualizations.get(vizKey));
  const template = viz?.template;

  const { rebind, pendingParam, error } = useTemplateRebind(vizKey, template);

  const tweakableParams = useMemo<TweakableParam[]>(
    () =>
      computeTweakableParams(
        spec,
        sourceFields,
        quantitativeSourceFields,
        categoricalSourceFields,
        // Without a reachable agent a re-bind cannot happen, so don't offer one.
        apiConfig.apiBaseUrl ? template : undefined,
      ),
    [
      spec,
      sourceFields,
      quantitativeSourceFields,
      categoricalSourceFields,
      template,
      apiConfig.apiBaseUrl,
    ],
  );

  // Display only: the Select's value and every option value stay raw field
  // names, because that is what the spec mutations key on. Only the text the
  // user reads is relabelled, so the picker and the built title agree.
  const sourceName = useMemo(() => {
    const src = Array.isArray(spec.source)
      ? (spec.source as Array<{ name?: string }>)[0]
      : (spec.source as { name?: string } | undefined);
    return src?.name ?? null;
  }, [spec]);
  const fieldLabel = useCallback(
    (field: string) => (sourceName ? getFieldLabel(sourceName, field) : field),
    [sourceName, getFieldLabel],
  );
  // A choice's options are not columns, so they carry their own labels.
  const optionLabel = useCallback(
    (param: TweakableParam, option: string) =>
      param.kind === 'binding' && param.optionLabels
        ? (param.optionLabels[option] ?? option)
        : fieldLabel(option),
    [fieldLabel],
  );

  const handleFieldChange = useCallback(
    (param: TweakableParam, newField: string | null) => {
      if (!newField) return;
      if (param.kind === 'binding') {
        void rebind(param.param, newField);
        return;
      }
      // A grouping never reaches here — it has its own control, not a dropdown —
      // but the union includes it, and the spec-rewrite branches below are all
      // keyed on an `encoding` it does not have.
      if (param.kind === 'grouping') return;
      let updatedSpec: UDIGrammar;
      switch (param.kind) {
        case 'dimension':
          // Rewrite this encoding's mapping and keep the groupby in sync, so the
          // aggregation regroups on the new field without disturbing another
          // encoding bound to the same dimension.
          updatedSpec = swapDimensionField(spec, param.encoding, newField);
          break;
        case 'measure':
          // Rewrite the rollup's input field (+ its output column) so the
          // aggregation recomputes over the new measure.
          updatedSpec = param.outputKey ? swapMeasureField(spec, param.outputKey, newField) : spec;
          break;
        default:
          // Plain field swap: rewrite this encoding's mapping AND follow the
          // field through orderby/filter (e.g. a CDF orders by and drops nulls
          // of the plotted field), so it doesn't stay ordered/filtered by the old one.
          updatedSpec = swapPlainField(spec, param.encoding, newField);
      }
      // Reference-equal when the mutation was a no-op (unchanged field, encoding
      // not found, etc.). Skip the store update in that case.
      if (updatedSpec === spec) return;

      dashboardStore
        .getState()
        .updateActiveVisualizationSpec(vizKey, updatedSpec, sourceFields, cubeMeasureFields);
      // Reapply filter transformations to the updated spec (null filters, named filters)
      dashboardStore.getState().updateSpecFilters(dataFiltersStore, dataPackageStore);
      trackEvent('visualization_tweaked', { encoding: param.encoding, kind: param.kind });
    },
    [
      spec,
      dashboardStore,
      dataFiltersStore,
      dataPackageStore,
      rebind,
      vizKey,
      sourceFields,
      cubeMeasureFields,
      trackEvent,
    ],
  );

  const shownParams = useMemo(() => {
    if (!only) return tweakableParams;
    const stratifiers = new Set(
      tweakableParams.flatMap((p) => (p.kind === 'grouping' ? [p.stratifier] : [])),
    );
    const isSplit = (p: TweakableParam) =>
      p.kind === 'grouping' || (p.kind === 'binding' && stratifiers.has(p.field));
    return tweakableParams.filter((p) => isSplit(p) === (only === 'split'));
  }, [tweakableParams, only]);
  const chips = only === 'split';

  // A chart that isn't on the dashboard has nothing to update: the store keys
  // tweaks by viz, so offering controls here would be offering dead ones.
  if (!viz) return null;
  if (shownParams.length === 0) return null;

  return (
    <div className="udi:flex udi:flex-col udi:gap-1">
      <div
        className={
          stacked
            ? 'udi:flex udi:flex-col udi:gap-3'
            : 'udi:flex udi:items-center udi:gap-2 udi:flex-wrap'
        }
      >
        {shownParams.map((param, i) =>
          param.kind === 'grouping' ? (
            <StratifierGroupingControl
              key={param.param}
              param={param}
              disabled={pendingParam !== null}
              onApply={(serialized) => {
                void rebind(param.param, serialized);
                trackEvent('visualization_tweaked', {
                  encoding: param.param,
                  kind: 'grouping',
                });
              }}
            />
          ) : (
            <div
              key={param.kind === 'binding' ? param.param : param.encoding}
              className={stacked ? 'udi:flex udi:flex-col udi:gap-1' : 'udi:contents'}
            >
              {stacked && (
                <span
                  id={`${labelPrefix}-${i}`}
                  className="udi:text-xs udi:font-semibold udi:text-udi-text-secondary"
                >
                  {param.label}
                </span>
              )}
              <Select
                value={param.field}
                // A re-bind replaces the whole spec, so a second concurrent edit
                // would be applied to a chart that is about to be replaced.
                disabled={pendingParam !== null}
                onValueChange={(val) => handleFieldChange(param, val)}
              >
                <SelectTrigger
                  aria-labelledby={stacked ? `${labelPrefix}-${i}` : undefined}
                  aria-label={chips ? `Split by: ${param.label}` : undefined}
                  size={chips ? 'sm' : 'default'}
                  className={
                    stacked
                      ? 'udi:h-8 udi:w-full udi:text-sm'
                      : chips
                        ? // The design's field chip: grey, square-ish, no border.
                          'udi:data-[size=sm]:h-6 udi:w-auto udi:gap-0.5 udi:rounded-sm udi:border-0 udi:bg-secondary udi:px-1 udi:text-xs udi:font-medium'
                        : 'udi:h-7 udi:w-auto udi:min-w-[100px] udi:text-xs'
                  }
                >
                  {!stacked && !chips && (
                    <span className="udi:text-muted-foreground udi:mr-1">{param.label}:</span>
                  )}
                  <SelectValue>{optionLabel(param, param.field)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {param.options.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {optionLabel(param, opt)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ),
        )}
      </div>
      {error && (
        <p role="status" className="udi:text-xs udi:text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
