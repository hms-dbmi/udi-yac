import type { ReactNode } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useDataFilters, useDataFiltersStore, useDataPackage } from '@/app/UDIChatContext';
import { ClosedMessageCard, MessageCard } from '@/components/MessageCard';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { DataSelection } from '../stores/dataFiltersStore';
import { FilterScopeControl } from './FilterScopeControl';
import { IntervalFilterComponent } from './IntervalFilterComponent';
import { PointFilterComponent } from './PointFilterComponent';

/**
 * The adjustment widget for one filter, by type, laid out as the design's
 * Filter panel: the controls, then a grey footer with the scope and whatever
 * `footer` adds (the filter bar's Remove). Edits go to
 * `dataFiltersStore.setFilter(filterId, …)`, which routes chat, host and brush
 * filters alike — so the chat, the brush widgets and the filter bar's popover
 * all render the same thing.
 */
export function FilterControls({
  filterId,
  selection,
  tweakable,
  footer,
}: {
  filterId: string;
  selection: DataSelection;
  tweakable: boolean;
  footer?: ReactNode;
}) {
  const fields = Object.keys(selection.selection ?? {});

  return (
    <div className="udi:flex udi:flex-col">
      <div className="udi:space-y-3 udi:p-2">
        {selection.type === 'interval' ? (
          fields.map((_, idx) => (
            <IntervalFilterComponent
              key={idx}
              dataSelection={selection}
              fieldIndex={idx}
              tweakable={tweakable}
              filterKey={filterId}
            />
          ))
        ) : (
          <PointFilterComponent
            dataSelection={selection}
            tweakable={tweakable}
            filterKey={filterId}
          />
        )}
      </div>
      {/* Hidden when the filter has no scope to pick and nothing was added. */}
      <div className="udi:flex udi:flex-col udi:gap-2 udi:border-t udi:border-border udi:bg-muted udi:p-2 udi:empty:hidden">
        <FilterScopeControl filterId={filterId} selection={selection} />
        {footer}
      </div>
    </div>
  );
}

/**
 * A filter's chat item: its controls in the same card as a chart's, with the
 * filter bar's Remove filter. Once removed, a dashed card restores it cleared,
 * the state the filter bar's Remove leaves, so either side can undo the other.
 */
export function FilterCard({
  filterId,
  selection,
  tweakable,
}: {
  filterId: string;
  selection: DataSelection;
  tweakable: boolean;
}) {
  const removed = useDataFilters((s) => !!s.removedFilters[filterId]);
  // Lit while this filter's chip is hovered in the filter bar; hovering here
  // lights the chip (and a brush's chart) in turn.
  const highlighted = useDataFilters(
    (s) => s.hoveredFilter?.from === 'toolbar' && s.hoveredFilter.id === filterId,
  );
  const dataFiltersStore = useDataFiltersStore();
  const getFieldLabel = useDataPackage((s) => s.getFieldLabel);
  const label = Object.keys(selection.selection ?? {})
    .map((f) => getFieldLabel(selection.dataSourceKey, f))
    .join(', ');

  const store = dataFiltersStore.getState();
  return (
    <div
      onMouseEnter={() => store.setHoveredFilter({ id: filterId, from: 'chat' })}
      onMouseLeave={() => {
        if (dataFiltersStore.getState().hoveredFilter?.id === filterId)
          store.setHoveredFilter(null);
      }}
    >
      {removed ? (
        <ClosedMessageCard
          icon={SlidersHorizontal}
          title={label}
          note="Removed"
          action={
            <Button variant="outline" size="sm" onClick={() => store.restoreFilter(filterId)}>
              Restore
            </Button>
          }
        />
      ) : (
        <MessageCard
          icon={SlidersHorizontal}
          kind="Filter"
          title={label}
          // The filter bar's Linked edge, drawn over the card's border.
          className={cn(
            'udi:transition-[outline-color]',
            highlighted && 'udi:outline-2 udi:-outline-offset-2 udi:outline-primary',
          )}
          bodyClassName="udi:gap-0 udi:p-0"
        >
          <FilterControls
            filterId={filterId}
            selection={selection}
            tweakable={tweakable}
            footer={
              <Button
                size="sm"
                variant="ghost"
                className="udi:self-start"
                onClick={() => store.removeFilter(filterId)}
              >
                Remove filter
              </Button>
            }
          />
        </MessageCard>
      )}
    </div>
  );
}
