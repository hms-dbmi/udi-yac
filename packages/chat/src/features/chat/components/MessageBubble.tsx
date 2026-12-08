import type { Message } from '@/types/messages';
import { ClarifyVariable, ToolCallRenderer, type ClarifyVariableArgs } from '@/features/tool-calls';
import { useDashboard, useDashboardStore } from '@/app/UDIChatContext';
import { MarkdownText } from '@/components/MarkdownText';
import { useJumpTarget } from '@/hooks/useJumpTarget';
import { cn } from '@/lib/utils';

interface MessageBubbleProps {
  message: Message;
  messageIndex: number;
  onSelectSuggestion?: (suggestion: string) => void;
}

export function MessageBubble({ message, messageIndex, onSelectSuggestion }: MessageBubbleProps) {
  const vizKey = useDashboard((s) => s.vizKey);
  // Subscribe to the map (not the `isActive` selector, whose function identity
  // never changes) so opening or closing a card re-renders this bubble.
  const activeVisualizations = useDashboard((s) => s.activeVisualizations);
  const isActive = (key: string) => activeVisualizations.has(key);
  const dashboardStore = useDashboardStore();
  // Highlight this bubble while a dashboard card it produced is hovered. The
  // hovered value is a vizKey `${messageIndex}-${toolCallIndex}`, and one
  // message can own several cards (one per RenderVisualization tool call), so
  // match on the message-index prefix. The `-` delimiter keeps e.g. message 1
  // from matching message 12's cards.
  const hoveredViz = useDashboard((s) => s.hoveredVisualizationIndex);
  const isVizHovered = hoveredViz != null && hoveredViz.startsWith(`${messageIndex}-`);
  const isUser = message.role === 'user';
  // Every ClarifyVariable call in a message is asked as one question sequence
  // (rendered last), so one reply answers them all. The other calls keep their
  // original index: vizKeys are built from it.
  const allToolCalls = message.tool_calls ?? [];
  const clarifications = allToolCalls
    .filter((tc) => tc.function.name === 'ClarifyVariable')
    .map((tc) => tc.function.arguments as unknown as ClarifyVariableArgs);
  const toolCalls = allToolCalls
    .map((tc, i) => ({ tc, i }))
    .filter(({ tc }) => tc.function.name !== 'ClarifyVariable');

  // The chat→card hover is per-visualization: a single-tool-call message links
  // its whole bubble to its one card; a multi-tool-call message links each
  // tool call to its own card (below), so hovering one highlights exactly that
  // visualization.
  const singleVizKey = toolCalls.length === 1 ? vizKey(messageIndex, toolCalls[0].i) : null;
  const setChatHover = (key: string | null) =>
    dashboardStore.getState().setHoveredMessageVizKey(key);

  // "Show message in chat" pressed on one of the cards this message produced —
  // any of them reveals the same bubble, so match on the message-index prefix.
  const jump = useDashboard((s) => s.jumpToMessage);
  const isJumpTarget = jump != null && jump.key.startsWith(`${messageIndex}-`);
  const { ref: bubbleRef, flashing } = useJumpTarget<HTMLDivElement>(
    isJumpTarget ? jump.nonce : null,
  );

  return (
    <div
      ref={bubbleRef}
      data-message
      className={cn('udi:flex', isUser ? 'udi:justify-end' : 'udi:justify-start')}
      // Single-viz messages link the whole bubble to their one card. Multi-viz
      // messages link per accordion item instead (see below), so no bubble-level
      // handler here.
      onMouseEnter={singleVizKey ? () => setChatHover(singleVizKey) : undefined}
      onMouseLeave={singleVizKey ? () => setChatHover(null) : undefined}
    >
      <div
        className={cn(
          'udi:group/bubble udi:relative udi:min-w-0 udi:wrap-break-word udi:transition-shadow',
          // The design's user message: a cyan bubble, its corner by the
          // sender squared off. The assistant's reply is plain text on the
          // chat's background.
          isUser
            ? 'udi:max-w-[85%] udi:rounded-[18px] udi:rounded-br-sm udi:bg-udi-message udi:px-4 udi:py-3 udi:text-white'
            : 'udi:w-full udi:rounded-lg udi:py-1',
          // ring-inset so the outline isn't clipped by the scroll viewport's
          // overflow-x-hidden on left-aligned (assistant) bubbles.
          (isVizHovered || flashing) && 'udi:ring-2 udi:ring-inset udi:ring-primary/50',
        )}
      >
        {/* Message text */}
        {message.content && <MarkdownText>{message.content}</MarkdownText>}

        {/* Tool calls, each its own card (a chart's jumps to it on the
            dashboard). Several in one reply link to their cards one by one. */}
        {toolCalls.map(({ tc, i }) => {
          const itemKey = vizKey(messageIndex, i);
          const several = toolCalls.length > 1;
          return (
            <div
              key={i}
              onMouseEnter={several ? () => setChatHover(itemKey) : undefined}
              onMouseLeave={several ? () => setChatHover(null) : undefined}
            >
              <ToolCallRenderer
                toolCall={tc.function}
                isActive={isActive(itemKey)}
                message={message}
                messageIndex={messageIndex}
                toolCallIndex={i}
              />
            </div>
          );
        })}

        {clarifications.length > 0 && (
          <ClarifyVariable
            clarifications={clarifications}
            messageIndex={messageIndex}
            onSelectSuggestion={onSelectSuggestion}
          />
        )}
      </div>
    </div>
  );
}
