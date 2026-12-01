import { useMemo } from 'react';
import { UDIVis, usePalette } from 'udi-toolkit/react';
import type { UDIGrammar } from 'udi-toolkit/react';
import { Badge } from '@/components/ui/badge';
import {
  VizTweakComponent,
  applyFieldLabels,
  buildVizTitle,
  useVizTitleLabels,
} from '@/features/dashboard';
import { useDashboard, useDataPackage, useMemoryBank, useTabScope } from '@/app/UDIChatContext';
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
  const scope = useTabScope();
  const titleLabels = useVizTitleLabels();
  const displaySpec = useMemo(() => applyFieldLabels(spec, titleLabels), [spec, titleLabels]);
  // Built from the message's own spec, so the transcript keeps naming the chart
  // the assistant produced even after the dashboard card is tweaked.
  const title = useMemo(() => buildVizTitle(spec, titleLabels), [spec, titleLabels]);
  const sourceResolver = useDataPackage((s) => s.sourceResolver);
  const palette = usePalette();
  const activeVisualizations = useDashboard((s) => s.activeVisualizations);
  const closedVisualizations = useMemoryBank((s) => s.closedVisualizations);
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

  if (isClosed) {
    return (
      <div className="udi:py-1">
        <div className="udi:flex udi:items-center udi:gap-2">
          <Badge variant="secondary" className="udi:text-xs">
            Visualization closed (in the memory bank)
          </Badge>
          {title && (
            <span className="udi:text-xs udi:text-muted-foreground udi:truncate">{title}</span>
          )}
        </div>
      </div>
    );
  }

  if (isActive) {
    return (
      <div className="udi:py-1">
        <div className="udi:flex udi:items-center udi:gap-2">
          <Badge variant="secondary" className="udi:text-xs">
            Visualization added:
          </Badge>
          {title && (
            <span className="udi:text-xs udi:text-muted-foreground udi:truncate">{title}</span>
          )}
        </div>
        {messageIndex != null && toolCallIndex != null && (
          <div className="udi:mt-1">
            <VizTweakComponent
              spec={currentSpec}
              messageIndex={messageIndex}
              toolCallIndex={toolCallIndex}
            />
          </div>
        )}
        {/* Below the field pickers: the notice reports the result of using them. */}
        {vizKey && <VisualizationChangeNotice vizKey={vizKey} originalSpec={spec} />}
      </div>
    );
  }

  return (
    <div className="udi:py-1">
      {title && <p className="udi:text-xs udi:font-medium udi:mb-1">{title}</p>}
      <div className="udi:w-full udi:max-w-[300px]">
        <UDIVis
          spec={displaySpec}
          sourceResolver={sourceResolver}
          palette={palette}
          scope={scope}
        />
      </div>
      {messageIndex != null && toolCallIndex != null && (
        <div className="udi:mt-1">
          <VizTweakComponent
            spec={currentSpec}
            messageIndex={messageIndex}
            toolCallIndex={toolCallIndex}
          />
        </div>
      )}
    </div>
  );
}
