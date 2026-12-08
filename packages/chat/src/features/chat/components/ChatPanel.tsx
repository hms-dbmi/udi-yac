import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  useConversation,
  useConversationStore,
  useDataPackage,
  useGlobalStore,
  useIssueReporting,
} from '@/app/UDIChatContext';
import { ChatInput } from './ChatInput';
import { ApiKeyInput } from './ApiKeyInput';
import { MessageList } from './MessageList';
import { ChatHeaderBar } from './ChatHeaderBar';
import { DebugToggleSection } from './DebugToggleSection';
import { ClosedVisualizationsPanel } from './ClosedVisualizationsPanel';
import { useChatApi } from '../hooks/useChatApi';
import { useResetHandlers } from '../hooks/useResetHandlers';
import type { QueryConfig } from '../api/completions';

interface ChatPanelProps {
  config: QueryConfig;
  allowApiKey: boolean;
  needsApiKey: boolean;
  hasApiKey: boolean;
  userKeyQuotaExceeded: boolean;
  pendingQuotaRetry: boolean;
  onSetApiKey: (key: string) => void;
  onClearApiKey: () => void;
  onQuotaRebuff: (hadUserKey: boolean) => void;
  onNormalResponse: () => void;
  onConsumePendingRetry: () => void;
  onShowAllChats: () => void;
}

export function ChatPanel({
  config,
  allowApiKey,
  needsApiKey,
  hasApiKey,
  userKeyQuotaExceeded,
  pendingQuotaRetry,
  onSetApiKey,
  onClearApiKey,
  onQuotaRebuff,
  onNormalResponse,
  onConsumePendingRetry,
  onShowAllChats,
}: ChatPanelProps) {
  const {
    sendMessage,
    retryLastUserMessage,
    flushQueuedMessage,
    cancelQueuedMessage,
    isLoading,
    error,
  } = useChatApi(config, {
    onQuotaRebuff,
    onNormalResponse,
  });
  const globalStore = useGlobalStore();
  const loadingPhase = useDataPackage((s) => s.loadingPhase);
  const dataReady = loadingPhase === 'ready';
  const { handleReset } = useResetHandlers();
  const [showSystemPrompts, setShowSystemPrompts] = useState(false);
  const issueReporting = useIssueReporting();

  // Single entry point for every send path (ChatInput, example prompts in
  // ChatHeaderBar, suggested follow-ups in MessageList). If the data package
  // isn't loaded yet the LLM can't inspect data domains, so `sendMessage`
  // queues the request (showing the message + spinner) and the effect below
  // fires it once domains are ready.
  const handleSend = useCallback(
    (text: string) => {
      if (text.trim() === '//admin') {
        globalStore.getState().toggleDebugMode();
        return;
      }
      sendMessage(text);
    },
    [sendMessage, globalStore],
  );

  // A turn asked for from the dashboard (a broken chart's "Try to fix"), sent
  // like a typed one once any request in flight has finished.
  const conversationStore = useConversationStore();
  const pendingSend = useConversation((s) => s.pendingSend);
  useEffect(() => {
    if (pendingSend == null || isLoading) return;
    conversationStore.getState().requestSend(null);
    handleSend(pendingSend);
  }, [pendingSend, isLoading, handleSend, conversationStore]);

  // Flush a message queued during data load once domains are ready, or cancel
  // it if loading failed (so it can't spin forever). Both calls no-op when
  // nothing is queued.
  useEffect(() => {
    if (loadingPhase === 'ready') flushQueuedMessage();
    else if (loadingPhase === 'error')
      cancelQueuedMessage('Data failed to load — please try again.');
  }, [loadingPhase, flushQueuedMessage, cancelQueuedMessage]);

  // Auto-retry the last user turn after the user enters a key in response
  // to a quota rebuff. The parent sets `pendingQuotaRetry` alongside the
  // new key, so by the time this effect runs the new key has already
  // propagated into `config` (and thus into `retryLastUserMessage`'s
  // closure). Consume the flag immediately so this only fires once.
  useEffect(() => {
    if (!pendingQuotaRetry) return;
    if (!dataReady) return;
    onConsumePendingRetry();
    retryLastUserMessage();
  }, [pendingQuotaRetry, dataReady, onConsumePendingRetry, retryLastUserMessage]);

  return (
    <div className="udi:flex udi:flex-col udi:h-full">
      <ChatHeaderBar
        config={config}
        allowApiKey={allowApiKey}
        hasApiKey={hasApiKey}
        onSetApiKey={onSetApiKey}
        onClearApiKey={onClearApiKey}
        onShowAllChats={onShowAllChats}
        onReset={handleReset}
        onExampleClick={handleSend}
        isLoading={isLoading}
      />
      <DebugToggleSection
        showSystemPrompts={showSystemPrompts}
        onShowSystemPromptsChange={setShowSystemPrompts}
      />
      <MessageList
        apiBaseUrl={config.apiBaseUrl}
        isLoading={isLoading}
        showSystemPrompts={showSystemPrompts}
        onSelectSuggestion={handleSend}
      />
      {error && (
        <div className="udi:px-3 udi:py-1">
          <p className="udi:text-xs udi:text-destructive">{error}</p>
        </div>
      )}
      {!dataReady && (
        <div className="udi:px-3 udi:py-1 udi:flex udi:items-center udi:gap-1.5">
          <Loader2 className="udi:h-3 udi:w-3 udi:animate-spin udi:text-muted-foreground" />
          <p className="udi:text-xs udi:text-muted-foreground">Loading fields...</p>
        </div>
      )}
      {userKeyQuotaExceeded && (
        <div className="udi:px-3 udi:py-1">
          <p className="udi:text-xs udi:text-destructive">
            Your OpenAI key appears to be over quota —{' '}
            <button
              type="button"
              onClick={onClearApiKey}
              className="udi:underline udi:underline-offset-2 udi:hover:text-destructive/80"
            >
              clear it and enter a new one
            </button>
            .
          </p>
        </div>
      )}
      <ClosedVisualizationsPanel />
      {needsApiKey ? (
        <ApiKeyInput onSubmit={onSetApiKey} />
      ) : (
        <ChatInput onSend={handleSend} disabled={isLoading} />
      )}
      {issueReporting ? (
        <p className="udi:px-3 udi:py-2 udi:text-center udi:text-xs udi:text-udi-text-secondary">
          Something looking wrong?{' '}
          {/* 'menu': the report the reader opens themselves, which is what the
              agent's report model knows it as. */}
          <button
            type="button"
            onClick={() => globalStore.getState().openIssueReport('', 'menu')}
            className="udi:font-semibold udi:text-primary udi:underline-offset-2 udi:hover:underline"
          >
            Send Feedback
          </button>
        </p>
      ) : (
        <div className="udi:h-3" />
      )}
    </div>
  );
}
