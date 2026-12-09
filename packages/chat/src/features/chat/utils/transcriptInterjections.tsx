import type { ReactNode } from 'react';
import {
  extractAllFilterSpecsFromMessage,
  type BrushFilter,
  type CloseNote,
} from '@/features/dashboard';
import type { Message } from '@/types/messages';
import { BrushFilterWidget, HiddenFilterWidget } from '../components/BrushFilterWidgets';
import { ClosedChartDivider } from '../components/ClosedChartDivider';

/** Something with no message of its own, placed in the transcript by
 *  position: it renders just before the first shown message at index >= `at`. */
interface Interjection {
  at: number;
  key: string;
  node: ReactNode;
}

/**
 * What the chat shows that isn't a shown message, in transcript order: filter
 * widgets, and a divider for each chart the user closed.
 *
 * A brush filter sits where it was made: `brushAnchors` holds the message count
 * at the time, so it goes before the message at that index (clamped, since a
 * retry can trim the transcript). A `FilterData` filter from a hidden message
 * keeps its message's position, just after it (`+ 0.5`), which puts all of
 * them above the shown messages. A closed chart's divider goes where it was
 * closed, the way a brush does.
 */
export function transcriptInterjections(
  messages: Message[],
  hiddenCount: number,
  brushes: BrushFilter[],
  brushAnchors: Record<string, number>,
  closeNotes: Record<string, CloseNote> = {},
): Interjection[] {
  const hidden = messages.slice(0, hiddenCount).flatMap((message, messageIndex) =>
    // A modify's widget is its target's, which its own add already shows.
    extractAllFilterSpecsFromMessage(message)
      .filter(({ args }) => args.op !== 'modify')
      .map(({ toolCallIndex }) => ({
        at: messageIndex + 0.5,
        key: `hidden-filter-${messageIndex}-${toolCallIndex}`,
        node: <HiddenFilterWidget message={message} toolCallIndex={toolCallIndex} />,
      })),
  );
  const brushWidgets = brushes.map((brush) => ({
    at: Math.min(brushAnchors[brush.id] ?? messages.length, messages.length),
    key: `brush-${brush.id}`,
    node: <BrushFilterWidget brush={brush} />,
  }));
  // Ordered by when they were closed, so the sort keeps that order between
  // the same two messages.
  const closed = Object.entries(closeNotes)
    .sort(([, a], [, b]) => a.time - b.time)
    .map(([key, note]) => ({
      at: Math.min(note.at, messages.length),
      key: `closed-${key}`,
      node: <ClosedChartDivider vizKey={key} />,
    }));
  // Stable, so brushes made between the same two messages keep their order.
  return [...hidden, ...brushWidgets, ...closed].sort((a, b) => a.at - b.at);
}
