import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Database, Loader2 } from 'lucide-react';
import { useDashboard, useDataPackage, useGlobal, useGlobalStore } from '@/app/UDIChatContext';
import { Button } from '@/components/ui/button';
import { DashboardGrid } from './DashboardGrid';
import { ScrollAffordances } from './ScrollAffordances';
import { WelcomeSplash } from './WelcomeSplash';
import { FilterToolbar } from './FilterToolbar';
import { useFilterChips } from '../hooks/useFilterChips';
import { useToolkitSelections } from '../hooks/useToolkitSelections';
import { DataCounts } from './DataCounts';
import { useTabStripShown } from '../hooks/useTabStripShown';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

/**
 * Opens the data overview, beside the chat or, below 1200px, in its place. The
 * design's browser for the data sources (#324) will open from here too.
 */
function DataSourcesButton() {
  const globalStore = useGlobalStore();
  const open = useGlobal((s) => s.overviewOpen);
  const count = useDataPackage((s) => s.entityNames.length);
  if (count === 0) return null;
  const Caret = open ? ChevronUp : ChevronDown;
  return (
    <Button
      variant="outline"
      aria-expanded={open}
      onClick={() => globalStore.getState().setOverview(!open)}
      className="udi:shrink-0 udi:px-3 udi:font-normal"
    >
      <Database />
      {count} Data {count === 1 ? 'Source' : 'Sources'}
      <Caret className="udi:size-4" />
    </Button>
  );
}

/** Under the panel: the data sources, and how many of each entity the filters
 *  keep. Not rendered in read-only: that view is usually a dashboard embedded
 *  in a host page, where the charts need the height more than the chrome does. */
function DashboardFooter() {
  return (
    <div className="udi:flex udi:shrink-0 udi:items-center udi:justify-between udi:gap-2 udi:px-2 udi:pt-2">
      <DataSourcesButton />
      <div className="udi:ml-auto udi:min-w-0">
        <DataCounts />
      </div>
    </div>
  );
}

/**
 * @param seeding An `initialSession` is waiting on the data package. The
 *   dashboard is not empty then, only not filled yet, so it shows a spinner
 *   rather than the welcome splash, whose mascot would otherwise flash up for
 *   the length of the load.
 */
export function DashboardPanel({ seeding = false }: { seeding?: boolean }) {
  const activeVisualizations = useDashboard((s) => s.activeVisualizations);
  const toolkitSelections = useToolkitSelections();
  const readOnly = useGlobal((s) => s.readOnly);
  const stripShown = useTabStripShown();
  // The sticky band holds the Filters section, which read-only leaves out when
  // nothing is filtered.
  const hasFilters = useFilterChips().length > 0;
  const showBand = !readOnly || hasFilters;

  // Sticky-on-scroll: the filter row stays pinned to the top of the scroll
  // viewport while the grid scrolls underneath. An IntersectionObserver
  // watches a zero-height sentinel placed just above the sticky band; once
  // the sentinel scrolls out of the viewport, the band is "stuck" and we drop
  // a subtle shadow beneath it. Root is the ScrollArea viewport (Base UI's
  // primitive emits `data-slot="scroll-area-viewport"`) so the observer
  // measures against the right scroller, not the window. Declared up here
  // ahead of the empty-state branch so the hook order stays stable.
  const sentinelRef = useRef<HTMLDivElement>(null);
  const scrollWrapperRef = useRef<HTMLDivElement>(null);
  const [isStuck, setIsStuck] = useState(false);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const root = el.closest('[data-slot="scroll-area-viewport"]');
    const observer = new IntersectionObserver(([entry]) => setIsStuck(!entry.isIntersecting), {
      root,
      threshold: 0,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const pluginCardCount = useDashboard((s) => s.pluginCards.size);
  const hasEntries = activeVisualizations.size > 0 || pluginCardCount > 0;

  return (
    <div className="udi:flex udi:h-full udi:flex-col">
      {/* The panel: the active tab above shares its fill and edge, so the edge
          stops at the top unless there is no tab strip to meet. */}
      <div
        ref={scrollWrapperRef}
        className={cn(
          'udi:relative udi:min-h-0 udi:flex-1 udi:overflow-hidden udi:rounded-b-3xl udi:border-2 udi:border-secondary udi:bg-muted',
          stripShown ? 'udi:border-t-0' : 'udi:rounded-t-3xl',
        )}
      >
        {hasEntries ? (
          <>
            <ScrollArea className="udi:h-full udi:pb-3">
              <div ref={sentinelRef} aria-hidden />
              {showBand && (
                <div
                  // Marks the band as overlaying the scrolled content, so a jumped-to
                  // card lands below it instead of underneath (scrollIntoViewport).
                  data-scroll-sticky-top
                  className={cn(
                    'udi:sticky udi:top-0 udi:z-10 udi:bg-muted udi:pt-4 udi:pb-1.5 udi:transition-shadow',
                    isStuck && 'udi:shadow-md',
                  )}
                >
                  <FilterToolbar />
                </div>
              )}
              <div className="udi:px-4 udi:pt-2">
                <DashboardGrid selections={toolkitSelections} />
              </div>
            </ScrollArea>
            <ScrollAffordances containerRef={scrollWrapperRef} />
          </>
        ) : (
          // No ScrollArea: a host's tall mascot or long splash messages would
          // otherwise make the whole panel scrollable. WelcomeSplash anchors
          // to this height.
          <div className="udi:h-full udi:overflow-hidden udi:p-3">
            {seeding ? (
              <div role="status" className="udi:flex udi:justify-center udi:py-12">
                <Loader2
                  aria-hidden
                  className="udi:h-5 udi:w-5 udi:animate-spin udi:text-muted-foreground"
                />
                <span className="udi:sr-only">Loading dashboard</span>
              </div>
            ) : (
              <WelcomeSplash />
            )}
          </div>
        )}
      </div>
      {!readOnly && <DashboardFooter />}
    </div>
  );
}
