import { useMemo } from 'react';
import { Crosshair, Presentation } from 'lucide-react';
import { UDIVis, usePalette } from 'udi-toolkit/react';
import type { UDIGrammar } from 'udi-toolkit/react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ClosedMessageCard, MessageCard } from '@/components/MessageCard';
import {
  VizTweakComponent,
  applyFieldLabels,
  buildVizTitle,
  useVizTitleLabels,
} from '@/features/dashboard';
import {
  useDashboard,
  useDashboardStore,
  useDataPackage,
  useDataPackageStore,
  useMemoryBank,
  useMemoryBankStore,
} from '@/app/UDIChatContext';
import { VisualizationChangeNotice } from './VisualizationChangeNotice';

interface VisualizationCardProps {
  spec: UDIGrammar;
  isActive: boolean;
  messageIndex?: number;
  toolCallIndex?: number;
}

export function VisualizationCard({
  spec,
  isActive,
  messageIndex,
  toolCallIndex,
}: VisualizationCardProps) {
  const titleLabels = useVizTitleLabels();
  const displaySpec = useMemo(() => applyFieldLabels(spec, titleLabels), [spec, titleLabels]);
  // Built from the message's own spec, so the transcript keeps naming the chart
  // the assistant produced even after the dashboard card is tweaked.
  const title = useMemo(() => buildVizTitle(spec, titleLabels), [spec, titleLabels]);
  const sourceResolver = useDataPackage((s) => s.sourceResolver);
  const palette = usePalette();
  const activeVisualizations = useDashboard((s) => s.activeVisualizations);
  const closedVisualizations = useMemoryBank((s) => s.closedVisualizations);
  const closeNote = useMemoryBank((s) =>
    messageIndex != null && toolCallIndex != null
      ? s.closeNotes[`${messageIndex}-${toolCallIndex}`]
      : undefined,
  );
  const dashboardStore = useDashboardStore();
  const memoryBankStore = useMemoryBankStore();
  const dataPackageStore = useDataPackageStore();
  const vizKey =
    messageIndex != null && toolCallIndex != null ? `${messageIndex}-${toolCallIndex}` : null;

  const isClosed = useMemo(() => {
    if (messageIndex == null || toolCallIndex == null) return false;
    return closedVisualizations.has(`${messageIndex}-${toolCallIndex}`);
  }, [closedVisualizations, messageIndex, toolCallIndex]);

  // Use the dashboard store's spec if available (it reflects VizTweak changes),
  // otherwise fall back to the original spec from the message.
  const currentSpec = useMemo(() => {
    if (messageIndex == null || toolCallIndex == null) return spec;
    const key = `${messageIndex}-${toolCallIndex}`;
    const active = activeVisualizations.get(key);
    return active?.spec ?? spec;
  }, [spec, messageIndex, toolCallIndex, activeVisualizations]);

  const tweaks = messageIndex != null && toolCallIndex != null && (
    <VizTweakComponent
      spec={currentSpec}
      messageIndex={messageIndex}
      toolCallIndex={toolCallIndex}
      layout="stacked"
    />
  );

  if (isClosed) {
    return (
      <ClosedMessageCard
        icon={Presentation}
        title={title || 'Visualization'}
        note={
          closeNote
            ? `Closed at ${new Date(closeNote.time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
            : 'Closed, in the memory bank'
        }
        action={
          vizKey && (
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                dashboardStore
                  .getState()
                  .restoreFromMemoryBank(vizKey, memoryBankStore, dataPackageStore)
              }
            >
              Restore
            </Button>
          )
        }
      />
    );
  }

  if (isActive) {
    return (
      <MessageCard
        icon={Presentation}
        kind="Visualization Added"
        title={title}
        action={
          vizKey && (
            <JumpToVizButton
              onClick={() => dashboardStore.getState().requestJumpToVisualization(vizKey)}
            />
          )
        }
      >
        {tweaks}
        {/* Below the field pickers: the notice reports the result of using them. */}
        {vizKey && <VisualizationChangeNotice vizKey={vizKey} originalSpec={spec} />}
      </MessageCard>
    );
  }

  return (
    <MessageCard icon={Presentation} kind="Visualization Added" title={title}>
      <div className="udi:w-full udi:max-w-[300px]">
        <UDIVis spec={displaySpec} sourceResolver={sourceResolver} palette={palette} />
      </div>
      {tweaks}
    </MessageCard>
  );
}

/** The chat-side twin of the dashboard card's "show message in chat" button,
 *  shown while the card is hovered or the button focused. */
function JumpToVizButton({ onClick }: { onClick: () => void }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            className="udi:opacity-0 udi:transition-opacity udi:group-hover/card:opacity-100 udi:focus-visible:opacity-100"
            aria-label="Show visualization in dashboard"
            onClick={onClick}
          />
        }
      >
        <Crosshair />
      </TooltipTrigger>
      <TooltipContent>Show visualization in dashboard</TooltipContent>
    </Tooltip>
  );
}
