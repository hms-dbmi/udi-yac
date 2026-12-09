import { useState } from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import {
  useDashboard,
  useDashboardStore,
  useDataFilters,
  useDataFiltersStore,
  useGlobal,
} from '@/app/UDIChatContext';
import { cn } from '@/lib/utils';
import { useFilterChips, type ChipInfo } from '../hooks/useFilterChips';
import { FilterControls } from './FilterControls';

/**
 * The dashboard's filter bar: a chip per active filter, centered over the
 * charts. With none, a read-only view renders nothing — its reader can brush
 * but not ask, so the empty state's "ask in the chat" is noise. Once chatting
 * it is shown, as is debug mode's, which adds the Filter Nulls switch.
 */
export function FilterToolbar() {
  const dashboardStore = useDashboardStore();
  const dataFiltersStore = useDataFiltersStore();
  const filterAllNullValues = useDashboard((s) => s.filterAllNullValues);
  const debugMode = useGlobal((s) => s.debugMode);
  const readOnly = useGlobal((s) => s.readOnly);
  const chips = useFilterChips();

  if (chips.length === 0 && readOnly && !debugMode) return null;

  return (
    <div className="udi:flex udi:flex-wrap udi:items-center udi:justify-center udi:gap-2 udi:px-4">
      <h3 className="udi:flex udi:items-center udi:gap-1 udi:text-sm udi:font-medium udi:text-udi-text-secondary">
        <SlidersHorizontal aria-hidden className="udi:size-5" />
        Filters
      </h3>
      {chips.length === 0 ? (
        <p className="udi:text-sm udi:text-muted-foreground">
          Ask in the chat or interact with visualizations to add data filters.
        </p>
      ) : (
        <FilterChips
          chips={chips}
          // Read-only too: brushing the chart again brings a brush filter
          // back, and the chat's widget restores any filter once chatting.
          onRemove={(id) => dataFiltersStore.getState().removeFilter(id)}
          onReset={() => dataFiltersStore.getState().clearAllFilters()}
        />
      )}
      {debugMode && (
        <div className="udi:flex udi:items-center udi:gap-1.5">
          <Label htmlFor="null-filter" className="udi:text-2xs udi:text-muted-foreground">
            Filter Nulls
          </Label>
          <Switch
            id="null-filter"
            checked={filterAllNullValues}
            onCheckedChange={(checked) =>
              dashboardStore.getState().setFilterAllNullValues(!!checked)
            }
          />
        </div>
      )}
    </div>
  );
}

/** The design's Filter Chip (Large, no icon): a pill, primary-edged on hover,
 *  focus and while its popover is open. */
const CHIP =
  'udi:relative udi:inline-flex udi:h-[34px] udi:max-w-full udi:items-center udi:gap-1 udi:rounded-full udi:border udi:border-input udi:bg-background udi:p-2 udi:text-sm udi:leading-4 udi:whitespace-nowrap udi:text-foreground udi:outline-none udi:transition-shadow udi:hover:border-primary udi:hover:bg-udi-highlight-pale udi:hover:shadow-udi-focus udi:focus-visible:border-primary udi:focus-visible:bg-udi-primary-tint udi:focus-visible:shadow-udi-focus udi:data-popup-open:border-primary udi:data-popup-open:bg-udi-primary-tint udi:data-popup-open:shadow-udi-focus udi:data-popup-open:inset-ring udi:data-popup-open:inset-ring-primary';

/**
 * A chip per filter field, each the trigger for a popover holding that
 * filter's controls. Entity and field are fixed there — changing what a filter
 * is about happens in the chat, where it came from.
 *
 * A chip whose filter the user moved off the agent's value is amber, the
 * agent's value struck through before the current one. One whose chat widget
 * is hovered is linked: a heavier edge and a ↔ badge.
 */
export function FilterChips({
  chips,
  onRemove,
  onReset,
}: {
  chips: ChipInfo[];
  onRemove: (id: string) => void;
  onReset: () => void;
}) {
  // The chip whose removal waits on the confirmation. Held here, not in its
  // popover, which closes as the dialog opens and would unmount a dialog
  // living inside it.
  // Kept after the dialog closes, so its text holds through the exit animation.
  const [removing, setRemoving] = useState<ChipInfo | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  // A chip lights while its filter's chat widget is hovered, and hovering a
  // chip lights the widget (and, for a brush, its chart).
  const hovered = useDataFilters((s) => s.hoveredFilter);
  const dataFiltersStore = useDataFiltersStore();
  const hover = (id: string | null) =>
    dataFiltersStore.getState().setHoveredFilter(id ? { id, from: 'toolbar' } : null);
  return (
    // `contents`: the chips wrap one by one beside the bar's heading, rather
    // than dropping below it as a block once they overflow.
    <div className="udi:contents">
      {chips.map((chip) => {
        const linked = hovered?.from === 'chat' && hovered.id === chip.id;
        const updated = chip.original !== null;
        return (
          <Popover key={`${chip.id}-${chip.label}`}>
            <PopoverTrigger
              className={cn(
                CHIP,
                updated && 'udi:border-udi-warning udi:bg-udi-warning-pale',
                linked && 'udi:border-primary udi:inset-ring udi:inset-ring-primary',
              )}
              title={`${chip.dataSourceKey} - ${chip.type}`}
              data-linked={linked || undefined}
              data-changed={updated || undefined}
              onMouseEnter={() => hover(chip.id)}
              onMouseLeave={() => {
                if (dataFiltersStore.getState().hoveredFilter?.id === chip.id) hover(null);
              }}
            >
              {chip.scope && <span className="udi:text-udi-text-secondary">{chip.scope}</span>}
              <span className={cn(updated && 'udi:font-medium udi:text-udi-warning-strong')}>
                {chip.label}
              </span>
              {updated && (
                <s className="udi:text-udi-disabled">
                  <span className="udi:sr-only">changed from </span>
                  {chip.original}
                </s>
              )}
              <span className="udi:font-bold">{chip.value}</span>
              <ChevronDown aria-hidden className="udi:size-4 udi:shrink-0" />
              {linked && (
                <span
                  aria-hidden
                  className="udi:absolute udi:-top-3 udi:-right-2 udi:flex udi:h-5 udi:w-[25px] udi:items-center udi:justify-center udi:rounded-[10px] udi:border-2 udi:border-background udi:bg-udi-primary-deep udi:text-xs udi:text-white"
                >
                  ↔
                </span>
              )}
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="udi:w-80 udi:overflow-hidden udi:p-0 udi:[--udi-filter-rows:12]"
            >
              {/* Clearing is in the controls: a category list's select-all row,
                  a range's reset. */}
              <FilterControls
                filterId={chip.id}
                selection={chip.selection}
                tweakable={false}
                footer={
                  // Closes the popover, which would otherwise sit above the
                  // dialog's backdrop.
                  <PopoverClose
                    render={<Button size="sm" variant="ghost" className="udi:self-start" />}
                    onClick={() => {
                      setRemoving(chip);
                      setConfirmOpen(true);
                    }}
                  >
                    Remove filter
                  </PopoverClose>
                }
              />
            </PopoverContent>
          </Popover>
        );
      })}
      <Button variant="ghost" size="sm" className="udi:h-[34px] udi:px-2" onClick={onReset}>
        Clear All
      </Button>
      {/* Removing is hard to undo from here: the chip goes, and the filter
          comes back only from its chat widget (or, for a chart's, by selecting
          on the chart again). So it asks first, as Reset conversation does. */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="udi:max-w-sm">
          <DialogHeader>
            <DialogTitle className="udi:text-sm">Remove the {removing?.label} filter?</DialogTitle>
            <DialogDescription>
              It stops filtering the dashboard and its chip leaves the filter bar. To bring it back,
              expand it in the chat
              {removing?.origin === 'chart'
                ? ', or select on its chart again'
                : removing?.origin === 'plugin'
                  ? ', or pick it again in its view'
                  : ''}
              .
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" size="sm" />}>Cancel</DialogClose>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                if (removing) onRemove(removing.id);
                setConfirmOpen(false);
              }}
            >
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
