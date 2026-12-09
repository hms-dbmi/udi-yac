import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { UDIVis, describeTransformations } from 'udi-toolkit/react';
import type { DataSelection, DataSelections } from 'udi-toolkit/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  X,
  Code2,
  Copy,
  Check,
  Table2,
  BarChart3,
  Database,
  Ellipsis,
  ExternalLink,
  GripVertical,
  Layers,
  Loader2,
  Columns3,
  Crosshair,
  ArrowDownWideNarrow,
  SlidersHorizontal,
} from 'lucide-react';
import { compressToEncodedURIComponent } from 'lz-string';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { normalizeToolCalls, type ActiveVisualization } from '../stores/dashboardStore';
import type { Message } from '@/types/messages';
import {
  chartCoversFilter,
  chartSelectFields,
  composeChartSelection,
} from '../utils/chartSelection';
import { usePalette } from 'udi-toolkit/react';
import {
  useApiConfig,
  useConversation,
  useConversationStore,
  useDashboard,
  useDashboardStore,
  useMemoryBankStore,
  useDataPackage,
  useDataFilters,
  useDataFiltersStore,
  useGlobal,
  useTracker,
} from '@/app/UDIChatContext';
import { VizTweakComponent } from './VizTweakComponent';
import { EditableCardTitle } from './EditableCardTitle';
import { applyFieldLabels, resolveVizSummary, resolveVizTitle } from '../utils/vizTitle';
import { useVizTitleLabels } from '../hooks/useVizTitleLabels';
import { cn } from '@/lib/utils';
import { DRAG_HANDLE_CLASS } from '../utils/gridDefaults';
import { hasTweakableFields } from '../utils/tweakability';
import { buildRelevantRowMapping } from '../utils/relevantTableMapping';
import { sortCategoriesByTotal } from '../utils/categorySort';
import { useJumpTarget } from '@/hooks/useJumpTarget';

/** Whether the spec already draws a table: no representation (the toolkit then
 *  lists every column) or only row layers. Such a card has no chart to toggle
 *  away from, so it gets no table toggle. */
function isTableSpec(spec: ActiveVisualization['spec']): boolean {
  const representation: unknown = spec.representation;
  const layers = representation == null ? [] : [representation].flat();
  return layers.every((layer) => (layer as { mark?: unknown } | null)?.mark === 'row');
}

/** The id the agent knows a chart by: `chart_N`, counting RenderVisualization
 *  calls through the transcript (see `udiagent.messages.visualization_calls`). */
function chartIdOf(messages: Message[], index: number, toolCallIndex: number): string | null {
  let count = 0;
  for (const [i, message] of messages.slice(0, index + 1).entries()) {
    if (message.role !== 'assistant') continue;
    for (const call of normalizeToolCalls(message)) {
      if (call.name !== 'RenderVisualization') continue;
      count++;
      if (i === index && call.originalIndex === toolCallIndex) return `chart_${count}`;
    }
  }
  return null;
}

interface DashboardCardProps {
  vizKey: string;
  viz: ActiveVisualization;
  selections: DataSelections;
}

export function DashboardCard({ vizKey, viz, selections }: DashboardCardProps) {
  const dashboardStore = useDashboardStore();
  const dataFiltersStore = useDataFiltersStore();
  const conversationStore = useConversationStore();
  const memoryBankStore = useMemoryBankStore();
  const sourceResolver = useDataPackage((s) => s.sourceResolver);
  const sourceFields = useDataPackage((s) => s.sourceFields);
  const dimensionLinks = useDataPackage((s) => s.dimensionLinks);
  // Remote (non-interactive) mode: true while a batched server round-trip is
  // updating the dashboard — drives the per-card loading overlay.
  const remoteQueryPending = useDataPackage((s) => s.remoteQueryPending);
  const palette = usePalette();
  const trackEvent = useTracker();
  const debugMode = useGlobal((s) => s.debugMode);
  const readOnly = useGlobal((s) => s.readOnly);
  // A card from a hidden message has no bubble to jump to.
  const messageHidden = useConversation((s) => viz.index < s.hiddenCount);
  const isTableView = useDashboard((s) => s.isTableView(vizKey));
  // Linked when the chat is pointing at this card (its message or tool call).
  // Hovering the card itself only glows, in CSS. Hover never scrolls — the
  // chat's jump button does that.
  const isMessageHovered = useDashboard((s) => s.hoveredMessageVizKey === vizKey);
  // What this chart selects on, read back from its interactive spec.
  const selectFields = useMemo(() => chartSelectFields(viz.interactiveSpec), [viz.interactiveSpec]);
  // Or when a filter on a column it selects on is hovered — its chip, or its
  // widget in the chat — whichever chart or message set it.
  const isFilterHovered = useDataFilters(
    (s) => !!s.hoveredFilter && chartCoversFilter(selectFields, s.hoveredFilter.id, dimensionLinks),
  );

  // "Show visualization in dashboard" pressed on this card's chat message.
  const jump = useDashboard((s) => s.jumpToVisualization);
  // `block: 'start'` — a card is usually taller than a message, and its title
  // and toolbar are at the top, so land the top edge rather than the bottom.
  const { ref: cardRef, flashing } = useJumpTarget<HTMLDivElement>(
    jump?.key === vizKey ? jump.nonce : null,
    { block: 'start' },
  );

  // Whether the gear button can do anything for this spec. Charts whose
  // mappings only reference computed / locked fields (count of groupby,
  // binby outputs, kde outputs) have nothing tweakable — toggling the
  // panel would just render `null`. Disable the button + swap the
  // tooltip in that case so the affordance matches reality.
  const tweakable = useMemo(
    () => hasTweakableFields(viz.spec, sourceFields, viz.template),
    [viz.spec, sourceFields, viz.template],
  );

  // Field labels go on at render time, not in the store: the toolkit turns each
  // mapping's `title` into the Vega encoding title, so axes, legends and tooltips
  // read "Weight" while the stored spec keeps `weight_value` for export, the
  // reset comparison and the query compiler.
  const titleLabels = useVizTitleLabels();
  const labelledSpec = useMemo(
    () => applyFieldLabels(JSON.parse(JSON.stringify(viz.interactiveSpec)), titleLabels),
    [viz.interactiveSpec, titleLabels],
  );

  // Categories render alphabetically; bar charts can switch to largest-total
  // first. Also render-time only — see sortCategoriesByTotal. Null means the
  // chart has no category axis to reorder, so there is no toggle. The flag
  // lives in the store so a session export keeps it.
  const sortByTotal = useDashboard((s) => s.sortedByTotalKeys.has(vizKey));
  const byTotalSpec = useMemo(() => sortCategoriesByTotal(labelledSpec), [labelledSpec]);
  const plainSpec = sortByTotal && byTotalSpec ? byTotalSpec : labelledSpec;

  // Fingerprint the spec so we can force UDIVis to remount when the spec
  // content changes — the Vue CE may not reliably re-render on prop updates
  // alone despite the useLayoutEffect fix in the wrapper. Fingerprinting the
  // *labelled* spec means labels arriving late (the package loads after the
  // card mounts) also force the remount that picks them up.
  const specKey = useMemo(() => {
    const repr = JSON.stringify(plainSpec.representation);
    const src = JSON.stringify(plainSpec.source);
    return `${src}|${repr}`;
  }, [plainSpec]);

  // This chart's own selection (keyed by its uuid), composed from the column
  // filters on its fields — whoever set them. Fed back to UDIVis with every
  // filter, it draws a filter set in chat or on another chart as this chart's
  // brush, and binds the filters into the shared Pinia DataSourcesStore where
  // the named filters resolve. UDIVis treats an external selection equal to
  // its current one as a no-op, so live brushing doesn't loop.
  const ownSelection = useMemo(
    () => (selectFields ? composeChartSelection(selectFields, selections) : null),
    [selectFields, selections],
  );
  const externalSelections = useMemo(() => {
    const all = JSON.parse(JSON.stringify(selections)) as DataSelections;
    if (ownSelection) all[viz.uuid] = JSON.parse(JSON.stringify(ownSelection));
    return all;
  }, [selections, ownSelection, viz.uuid]);

  const handleClose = useCallback(() => {
    dashboardStore.getState().closeVisualization(vizKey, memoryBankStore, {
      at: conversationStore.getState().messages.length,
      time: Date.now(),
    });
    trackEvent('visualization_closed', { hasTitle: !!viz.title, renamed: !!viz.userTitle });
  }, [
    dashboardStore,
    conversationStore,
    vizKey,
    memoryBankStore,
    trackEvent,
    viz.title,
    viz.userTitle,
  ]);

  // Write this chart's click or brush into the column filters on its fields.
  // UDIVis reports every selection in Pinia on any change, so only this
  // chart's own entry is read, and only when it changed since the last report:
  // a report triggered by another chart can carry this chart's selection from
  // before a filter edit has been drawn back, and applying that would undo the
  // edit. Until the chart has reported, "last" is the selection it was handed
  // (ownSelection): the mount binding it reports nothing new. Skipping the
  // first report instead dropped a new chart's first click, since an
  // unfiltered chart has no mount report. Only `.selection` is compared — the
  // toolkit and the composed copy order their other keys differently. The
  // message count anchors a filter the chart creates in the chat.
  //
  // A brush reports on every pointer move, and each write re-renders every
  // card and re-queries every chart. So writes are coalesced to one per
  // animation frame: the latest selection of the frame is the one applied.
  const lastOwnRef = useRef<string | undefined>(undefined);
  const handedRef = useRef<string>('null');
  useLayoutEffect(() => {
    handedRef.current = JSON.stringify(ownSelection?.selection ?? null);
  }, [ownSelection]);
  const pendingOwnRef = useRef<string | null>(null);
  const frameRef = useRef<number | null>(null);
  const handleSelectionChange = useCallback(
    (newSelections: DataSelections) => {
      if (!selectFields) return;
      const own = newSelections[viz.uuid] ?? null;
      const key = JSON.stringify(own?.selection ?? null);
      const previous = lastOwnRef.current ?? handedRef.current;
      lastOwnRef.current = key;
      if (previous === key) return;
      pendingOwnRef.current = JSON.stringify(own);
      frameRef.current ??= requestAnimationFrame(() => {
        frameRef.current = null;
        const latest = pendingOwnRef.current;
        pendingOwnRef.current = null;
        if (latest == null) return;
        dataFiltersStore
          .getState()
          .applyChartSelection(
            selectFields.entity,
            selectFields.fields,
            JSON.parse(latest) as DataSelection | null,
            conversationStore.getState().messages.length,
            dimensionLinks,
          );
      });
    },
    [dataFiltersStore, conversationStore, selectFields, viz.uuid, dimensionLinks],
  );
  useEffect(
    () => () => {
      if (frameRef.current != null) cancelAnimationFrame(frameRef.current);
    },
    [],
  );

  const [showTweak, setShowTweak] = useState(false);
  // A stratified template's Split By row, open until the reader folds it.
  // Only with a reachable agent, since its controls re-bind the template.
  const apiConfig = useApiConfig();
  const stratified =
    !readOnly &&
    !!apiConfig.apiBaseUrl &&
    !!viz.template?.params.some((p) => p.kind === 'grouping');
  const [showSplit, setShowSplit] = useState(true);
  const [specOpen, setSpecOpen] = useState(false);
  // While the title is being renamed the header collapses to just the field
  // and its accept/cancel buttons: the row is too narrow to hold both, and
  // hiding the grip also stops a stray drag mid-edit.
  const [editingTitle, setEditingTitle] = useState(false);
  const [copied, setCopied] = useState(false);
  // Table view defaults to the fields relevant to the visualization (chart
  // mappings + entity key columns); toggled to all fields per card.
  const [showAllFields, setShowAllFields] = useState(false);
  const getKeyFields = useDataPackage((s) => s.getKeyFields);

  // For table view: replace the chart representation with a row layer —
  // relevant fields by default, or all fields ('*') when toggled.
  const tableSpec = useMemo(() => {
    if (!isTableView) return plainSpec;
    const s = JSON.parse(JSON.stringify(plainSpec));
    delete s.representation;
    if (!showAllFields) {
      const source = Array.isArray(viz.spec.source) ? viz.spec.source[0] : viz.spec.source;
      const keyFields = source?.name ? getKeyFields(source.name) : [];
      const mapping = buildRelevantRowMapping(viz.spec, keyFields);
      if (mapping) {
        s.representation = { mark: 'row', mapping };
      }
    }
    return s;
  }, [plainSpec, isTableView, showAllFields, viz.spec, getKeyFields]);

  // Plain-language summary of the transformation pipeline, shown as an info
  // tooltip (in both chart and table views) so the user can see how the
  // displayed data was derived (grouped, aggregated, sorted, …).
  const transformSteps = useMemo(() => describeTransformations(viz.spec), [viz.spec]);

  // The visualization template's own one-line explanation, resolved against the
  // live spec. Leads the info tooltip because it says what the chart shows;
  // the step list stays underneath for anyone who wants the mechanics.
  const summary = useMemo(() => resolveVizSummary(viz, titleLabels), [viz, titleLabels]);

  const specJson = useMemo(() => JSON.stringify(viz.spec, null, 2), [viz.spec]);

  const specEditorUrl = useMemo(() => {
    const compressed = compressToEncodedURIComponent(specJson);
    return `https://hms-dbmi.github.io/udi-grammar/#/Editor?spec=${compressed}`;
  }, [specJson]);

  // A spec that fails to execute: the toolkit reports it here, and the overlay
  // below covers its raw error, which is written for us, not the reader.
  const [renderError, setRenderError] = useState<string | null>(null);
  const handleRenderError = useCallback(
    (error: { message: string } | null) => setRenderError(error?.message ?? null),
    [],
  );
  // One repair turn per chart: the error goes to the agent as a normal
  // follow-up, naming the chart by the id it sees it under.
  const [repairRequested, setRepairRequested] = useState(false);
  const handleRepair = useCallback(() => {
    setRepairRequested(true);
    const conversation = conversationStore.getState();
    const chartId = chartIdOf(conversation.messages, viz.index, viz.toolCallIndex);
    const title = resolveVizTitle(viz, titleLabels);
    conversation.requestSend(
      `The chart "${title}"${chartId ? ` (${chartId})` : ''} couldn't be drawn from the data. ` +
        `Please fix it.\n\nError: ${renderError}`,
    );
  }, [renderError, conversationStore, viz, titleLabels]);

  const handleCopySpec = useCallback(() => {
    navigator.clipboard.writeText(specJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [specJson]);

  // Controls not in use show while the card is hovered or has focus (always
  // on touch, which has no hover); one that is on stays, so the header says
  // what the chart is set to. Read-only keeps them all: there is nothing
  // focusable before them to reveal them from the keyboard.
  const reveal = (on = false) =>
    on || readOnly
      ? undefined
      : 'udi:hidden udi:group-hover/viz:inline-flex udi:group-focus-within/viz:inline-flex udi:pointer-coarse:inline-flex';
  const linked = isMessageHovered || isFilterHovered || flashing;
  const showJump = !readOnly && !messageHidden;
  const showMenu = showJump || debugMode || !readOnly;

  return (
    <Card
      ref={cardRef}
      // Something for a popover opened inside this card to anchor against, so
      // it can sit beside the card instead of on top of the chart it belongs
      // to. Read with `closest()` rather than passed down, because the tweak
      // row is shared with the chat bubble, which has no card to anchor to.
      data-udi-viz-card=""
      data-linked={linked || undefined}
      className={cn(
        // The design's Chart Card: square-ish, a pale outline, no padding (the
        // header and body set their own), the Pressed Secondary glow on hover
        // and, linked from the chat or a filter, a cyan edge as well.
        'udi:group/viz udi:relative udi:flex udi:h-full udi:min-h-0 udi:flex-col udi:gap-0 udi:rounded-lg udi:border udi:border-border udi:py-0 udi:ring-0 udi:transition-[box-shadow,border-color] udi:hover:shadow-udi-glow',
        linked && 'udi:border-udi-linked udi:shadow-udi-glow',
      )}
      onMouseEnter={() => dashboardStore.getState().setHoveredVisualizationIndex(vizKey)}
      onMouseLeave={() => dashboardStore.getState().setHoveredVisualizationIndex(null)}
    >
      <CardHeader className="udi:flex udi:h-12 udi:shrink-0 udi:items-center udi:gap-2 udi:border-b udi:border-border udi:py-2 udi:pr-3 udi:pl-1">
        <div className="udi:flex udi:min-w-0 udi:flex-1 udi:items-center udi:gap-1">
          {!editingTitle && !readOnly && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className={cn(
                      'udi:cursor-grab udi:text-muted-foreground udi:active:cursor-grabbing udi:touch-none',
                      DRAG_HANDLE_CLASS,
                    )}
                    aria-label="Drag card"
                  />
                }
              >
                <GripVertical />
              </TooltipTrigger>
              <TooltipContent>Drag to reorder card</TooltipContent>
            </Tooltip>
          )}
          <EditableCardTitle vizKey={vizKey} viz={viz} onEditingChange={setEditingTitle} />
        </div>
        {!editingTitle && (
          <div className="udi:flex udi:shrink-0 udi:items-center udi:gap-2">
            {byTotalSpec && !isTableView && (
              <CardControl
                label="Sort by total"
                pressed={sortByTotal}
                className={reveal(sortByTotal)}
                onClick={() => dashboardStore.getState().toggleSortByTotal(vizKey)}
              >
                <ArrowDownWideNarrow />
              </CardControl>
            )}
            {!isTableSpec(viz.spec) && (
              // The design's icon toggle: a grey track, the current view white.
              // In a narrow card, only the button for the other view, without
              // the track: the header has no room for both.
              <div
                className={cn(
                  'udi:h-8 udi:items-center udi:rounded-lg udi:bg-border udi:p-0.5 udi:@max-sm/card-header:bg-transparent udi:@max-sm/card-header:p-0',
                  reveal() ?? 'udi:inline-flex',
                )}
              >
                {(
                  [
                    [false, 'Show chart', BarChart3],
                    [true, 'Show table', Table2],
                  ] as const
                ).map(([table, label, Icon]) => (
                  <Tooltip key={label}>
                    <TooltipTrigger
                      render={
                        <button
                          type="button"
                          aria-label={label}
                          aria-pressed={isTableView === table}
                          onClick={() => {
                            if (isTableView !== table)
                              dashboardStore.getState().toggleTableView(vizKey);
                          }}
                          className="udi:inline-flex udi:size-7 udi:items-center udi:justify-center udi:rounded-sm udi:text-udi-text-secondary udi:outline-none udi:focus-visible:shadow-udi-focus udi:aria-pressed:bg-background udi:aria-pressed:text-foreground udi:@max-sm/card-header:aria-pressed:hidden udi:@max-sm/card-header:size-8 udi:@max-sm/card-header:hover:bg-udi-overlay"
                        />
                      }
                    >
                      <Icon className="udi:size-5" />
                    </TooltipTrigger>
                    <TooltipContent>{label}</TooltipContent>
                  </Tooltip>
                ))}
              </div>
            )}
            <div className="udi:flex udi:items-center udi:gap-0.5">
              {isTableView && (
                <CardControl
                  label="Show all fields"
                  pressed={showAllFields}
                  className={reveal(showAllFields)}
                  onClick={() => setShowAllFields((v) => !v)}
                >
                  <Columns3 />
                </CardControl>
              )}
              {tweakable && !readOnly && (
                <CardControl
                  label="Tweak fields"
                  pressed={showTweak}
                  className={reveal(showTweak)}
                  onClick={() => setShowTweak((v) => !v)}
                >
                  <SlidersHorizontal />
                </CardControl>
              )}
              {stratified && (
                <CardControl
                  label="Split by"
                  pressed={showSplit}
                  className={reveal(showSplit)}
                  onClick={() => setShowSplit((v) => !v)}
                >
                  <Layers />
                </CardControl>
              )}
              {(summary || transformSteps.length > 0) && (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="About this data"
                        // Dropped from a narrow card's header; the rest matter more.
                        className={cn(reveal(), 'udi:@max-sm/card-header:hidden!')}
                      />
                    }
                  >
                    <Database />
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="udi:max-w-xs">
                      {summary && <p className="udi:mb-1">{summary}</p>}
                      {transformSteps.length > 0 && (
                        <>
                          {summary && (
                            <div className="udi:my-1.5 udi:border-t udi:border-current/20" />
                          )}
                          <p className="udi:font-medium udi:mb-1">Transformations</p>
                          <ol className="udi:list-decimal udi:pl-4 udi:space-y-0.5">
                            {transformSteps.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ol>
                        </>
                      )}
                    </div>
                  </TooltipContent>
                </Tooltip>
              )}
              {showMenu && (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="More chart actions"
                        // Kept while open: the pointer leaves the card for the menu.
                        className={cn(reveal(), 'udi:data-popup-open:inline-flex')}
                      />
                    }
                  >
                    <Ellipsis />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="udi:min-w-48">
                    {showJump && (
                      <DropdownMenuItem
                        onClick={() => dashboardStore.getState().requestJumpToMessage(vizKey)}
                      >
                        <Crosshair />
                        Show message in chat
                      </DropdownMenuItem>
                    )}
                    {debugMode && (
                      <DropdownMenuItem onClick={() => setSpecOpen(true)}>
                        <Code2 />
                        View spec
                      </DropdownMenuItem>
                    )}
                    {!readOnly && (
                      <>
                        {(showJump || debugMode) && <DropdownMenuSeparator />}
                        <DropdownMenuItem onClick={handleClose}>
                          <X />
                          Close chart
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        )}
      </CardHeader>
      {debugMode && (
        <Dialog open={specOpen} onOpenChange={setSpecOpen}>
          <DialogContent className="udi:max-w-2xl udi:max-h-[80vh]">
            <DialogHeader>
              <DialogTitle className="udi:text-sm">UDI Grammar Spec</DialogTitle>
            </DialogHeader>
            <div className="udi:relative">
              <div className="udi:flex udi:gap-1 udi:absolute udi:top-1 udi:right-1">
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon"
                        className="udi:h-7 udi:w-7"
                        onClick={handleCopySpec}
                      />
                    }
                  >
                    {copied ? (
                      <Check className="udi:h-3.5 udi:w-3.5 udi:text-green-600" />
                    ) : (
                      <Copy className="udi:h-3.5 udi:w-3.5" />
                    )}
                  </TooltipTrigger>
                  <TooltipContent>{copied ? 'Copied' : 'Copy spec'}</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon"
                        className="udi:h-7 udi:w-7"
                        onClick={() => window.open(specEditorUrl, '_blank')}
                      />
                    }
                  >
                    <ExternalLink className="udi:h-3.5 udi:w-3.5" />
                  </TooltipTrigger>
                  <TooltipContent>Open in UDI Grammar Editor</TooltipContent>
                </Tooltip>
              </div>
              <pre className="udi:text-xs udi:overflow-auto udi:max-h-[60vh] udi:bg-muted udi:p-3 udi:rounded-md">
                {specJson}
              </pre>
            </div>
          </DialogContent>
        </Dialog>
      )}
      {stratified && showSplit && (
        // The design's Split By row: the stratifier as a chip, then its groups.
        <div className="udi:shrink-0 udi:p-0.5">
          <div className="udi:flex udi:min-h-8 udi:flex-wrap udi:items-center udi:gap-x-2 udi:gap-y-1 udi:rounded-lg udi:bg-muted udi:py-1 udi:pr-4 udi:pl-2">
            <span className="udi:flex udi:items-center udi:gap-0.5 udi:text-sm">
              <Layers aria-hidden className="udi:m-1 udi:size-4" />
              Split By
            </span>
            <VizTweakComponent
              spec={viz.spec}
              messageIndex={viz.index}
              toolCallIndex={viz.toolCallIndex}
              only="split"
            />
          </div>
        </div>
      )}
      {showTweak && (
        <div className="udi:shrink-0 udi:border-b udi:border-border udi:px-2 udi:py-1.5 udi:empty:hidden">
          <VizTweakComponent
            spec={viz.spec}
            messageIndex={viz.index}
            toolCallIndex={viz.toolCallIndex}
            only={stratified ? 'rest' : undefined}
          />
        </div>
      )}
      <CardContent className="udi:relative udi:p-1 udi:flex-1 udi:min-h-0 udi:overflow-hidden">
        {remoteQueryPending && (
          // Non-blocking corner indicator: the chart stays visible and
          // interactive in its current state while the round-trip is in
          // flight. Delay-shown (300ms, backwards fill keeps it invisible
          // during the delay) so fast responses cause no visual change.
          <div
            className="udi:pointer-events-none udi:absolute udi:top-1 udi:right-1 udi:z-10 udi:animate-in udi:fade-in udi:duration-150"
            style={{ animationDelay: '300ms', animationFillMode: 'backwards' }}
          >
            <Loader2 className="udi:h-4 udi:w-4 udi:animate-spin udi:text-muted-foreground" />
          </div>
        )}
        {renderError != null && (
          <div className="udi:absolute udi:inset-0 udi:z-10 udi:flex udi:flex-col udi:items-center udi:justify-center udi:gap-2 udi:bg-card udi:p-4 udi:text-center">
            <p className="udi:text-sm udi:text-muted-foreground">
              This chart couldn&apos;t be drawn from the data.
            </p>
            {debugMode && (
              <p className="udi:max-w-full udi:font-mono udi:text-xs udi:text-destructive udi:wrap-break-word">
                {renderError}
              </p>
            )}
            {!readOnly && (
              <Button variant="outline" size="sm" disabled={repairRequested} onClick={handleRepair}>
                {repairRequested ? 'Fix requested' : 'Try to fix'}
              </Button>
            )}
          </div>
        )}
        <UDIVis
          className="udi:block udi:h-full udi:w-full"
          key={isTableView ? `table-${specKey}` : specKey}
          spec={isTableView ? tableSpec : plainSpec}
          selections={externalSelections}
          onSelectionChange={handleSelectionChange}
          onRenderError={handleRenderError}
          sourceResolver={sourceResolver}
          palette={palette}
          fillContainer
        />
      </CardContent>
    </Card>
  );
}

/** One of the card header's 32px icon buttons. A toggle is Highlight Pale with
 *  a primary icon while on. */
function CardControl({
  label,
  pressed,
  className,
  onClick,
  children,
}: {
  label: string;
  pressed: boolean;
  className?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            aria-pressed={pressed}
            className={cn(
              'udi:aria-pressed:bg-udi-highlight-pale udi:aria-pressed:text-primary',
              className,
            )}
            onClick={onClick}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
