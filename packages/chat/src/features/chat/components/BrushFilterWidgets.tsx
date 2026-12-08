import type { ReactNode } from 'react';
import { FilterCard, type BrushFilter } from '@/features/dashboard';
import { FilterComponent } from '@/features/tool-calls';
import type { Message } from '@/types/messages';

/** A filter item laid out like an assistant reply, so it reads as a chat message. */
function FilterBubble({ children }: { children: ReactNode }) {
  return (
    <div data-message className="udi:scroll-mt-6 udi:py-1">
      {children}
    </div>
  );
}

/**
 * The chat's adjustment widget for a filter a chart created, presented like an
 * LLM-originated `FilterData` filter. A chart's clicks and brushes are written into
 * the column filters, not the conversation, so these never leak into the LLM
 * message history. MessageList places each where the chart made it.
 */
export function BrushFilterWidget({ brush }: { brush: BrushFilter }) {
  return (
    <FilterBubble>
      <FilterCard filterId={brush.id} selection={brush.selection} tweakable={false} />
    </FilterBubble>
  );
}

/**
 * A `FilterData` filter from a message the chat no longer shows (leaving the
 * read-only view hides the transcript). The filter still applies, so its
 * widget stays — without it, the only control left would be the filter bar's
 * chip, which can't change what the filter is about or restore it once removed.
 */
export function HiddenFilterWidget({
  message,
  toolCallIndex,
}: {
  message: Message;
  toolCallIndex: number;
}) {
  return (
    <FilterBubble>
      <FilterComponent message={message} toolCallIndex={toolCallIndex} />
    </FilterBubble>
  );
}
