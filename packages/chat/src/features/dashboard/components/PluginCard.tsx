import { GripVertical, X } from 'lucide-react';
import { useDashboard, useDashboardStore, useGlobal, usePluginForTool } from '@/app/UDIChatContext';
import { Button } from '@/components/ui/button';
import { useJumpTarget } from '@/hooks/useJumpTarget';
import { cn } from '@/lib/utils';
import type { PluginCard as PluginCardData } from '../stores/dashboardStore';
import { DRAG_HANDLE_CLASS } from '../utils/gridDefaults';
import { PluginView } from './PluginView';

/** A plugin view on the dashboard grid: a draggable header, a close button, the view. */
export function PluginCard({ cardKey, card }: { cardKey: string; card: PluginCardData }) {
  const plugin = usePluginForTool(card.tool);
  const dashboardStore = useDashboardStore();
  const readOnly = useGlobal((s) => s.readOnly);
  const label = card.title ?? plugin?.label ?? card.tool;
  // Opening a card that is already open (`openCard`) jumps to it.
  const jump = useDashboard((s) => s.jumpToVisualization);
  const { ref, flashing } = useJumpTarget<HTMLDivElement>(
    jump?.key === cardKey ? jump.nonce : null,
    { block: 'start' },
  );
  return (
    <div
      ref={ref}
      className={cn(
        'udi:flex udi:h-full udi:flex-col udi:overflow-hidden udi:rounded-lg udi:border udi:bg-card',
        flashing && 'udi:border-udi-linked udi:shadow-udi-glow',
      )}
    >
      <div className="udi:flex udi:items-center udi:gap-1 udi:border-b udi:px-2 udi:py-1">
        {!readOnly && (
          <span className={cn(DRAG_HANDLE_CLASS, 'udi:cursor-grab udi:p-1')} aria-hidden="true">
            <GripVertical className="udi:h-3 udi:w-3 udi:text-muted-foreground" />
          </span>
        )}
        <span className="udi:min-w-0 udi:flex-1 udi:truncate udi:text-sm udi:font-medium">
          {label}
        </span>
        {!readOnly && (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Close ${label}`}
            onClick={() => dashboardStore.getState().closeVisualization(cardKey)}
          >
            <X />
          </Button>
        )}
      </div>
      <div className="udi:min-h-0 udi:flex-1 udi:overflow-auto">
        <PluginView cardKey={cardKey} card={card} />
      </div>
    </div>
  );
}
