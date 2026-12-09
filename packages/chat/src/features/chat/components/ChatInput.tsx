import { useState, useCallback, type KeyboardEvent } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ArrowUp, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInput({ onSend, disabled, placeholder }: ChatInputProps) {
  const [text, setText] = useState('');

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
  }, [text, disabled, onSend]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  // The design's Question Input: one bordered box holding the text and, at
  // its bottom right, a round send button (a spinner while a reply is on its
  // way; the design's stop button waits on the chat being able to cancel).
  return (
    <div className="udi:px-3 udi:pt-2">
      <div className="udi:flex udi:flex-col udi:gap-1.5 udi:rounded-lg udi:border udi:border-input udi:bg-background udi:p-2 udi:transition-shadow udi:has-focus-visible:border-primary udi:has-focus-visible:shadow-udi-focus">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder ?? 'Ask a question...'}
          aria-label="Message"
          className="udi:min-h-12 udi:max-h-40 udi:resize-none udi:border-0 udi:p-0 udi:shadow-none udi:focus-visible:shadow-none"
          rows={2}
        />
        <div className="udi:flex udi:justify-end">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  onClick={handleSend}
                  disabled={disabled || !text.trim()}
                  size="icon-sm"
                  aria-label="Send message"
                  aria-busy={disabled || undefined}
                  className={cn(
                    'udi:rounded-full udi:bg-foreground udi:text-background udi:hover:bg-foreground/80',
                    disabled
                      ? 'udi:disabled:bg-primary udi:disabled:text-primary-foreground'
                      : 'udi:disabled:bg-udi-disabled udi:disabled:text-background',
                  )}
                />
              }
            >
              {disabled ? <Loader2 className="udi:animate-spin" /> : <ArrowUp />}
            </TooltipTrigger>
            <TooltipContent>Send message</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
