import { ChevronRight, Sparkles } from 'lucide-react';
import { useExamplePrompts } from '../hooks/useExamplePrompts';

interface InlineExamplePromptsProps {
  apiBaseUrl: string;
  onExampleClick: (prompt: string) => void;
  isLoading: boolean;
}

/**
 * Renders the example prompts as the chat's opening assistant bubble, always
 * first in the message list. Display only: it is not a conversation message,
 * so it never reaches the LLM or a saved session. Self-contained
 * subscription so prompt loading does not re-render MessageList.
 */
export function InlineExamplePrompts({
  apiBaseUrl,
  onExampleClick,
  isLoading,
}: InlineExamplePromptsProps) {
  const { examplePrompts } = useExamplePrompts(apiBaseUrl);

  if (examplePrompts.length === 0) return null;

  // Plain text like an assistant reply, each prompt a row of the design's
  // Question Prompt.
  return (
    <div className="udi:flex udi:flex-col udi:gap-2">
      <p className="udi:text-sm">Try asking one of these:</p>
      {examplePrompts.map((prompt, i) => (
        <button
          key={i}
          type="button"
          className="udi:flex udi:items-center udi:gap-1.5 udi:rounded-lg udi:border udi:border-input udi:bg-background udi:px-2 udi:py-3 udi:text-left udi:text-sm udi:leading-4 udi:outline-none udi:transition-colors udi:hover:bg-udi-surface-hover udi:focus-visible:border-primary udi:focus-visible:shadow-udi-focus udi:disabled:pointer-events-none udi:disabled:opacity-50"
          onClick={() => onExampleClick(prompt)}
          disabled={isLoading}
        >
          <Sparkles aria-hidden className="udi:m-0.5 udi:size-5 udi:shrink-0" />
          <span className="udi:min-w-0 udi:flex-1">{prompt}</span>
          <ChevronRight aria-hidden className="udi:size-6 udi:shrink-0" />
        </button>
      ))}
    </div>
  );
}
