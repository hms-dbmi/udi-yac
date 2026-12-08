import { useCallback, useRef, useState } from 'react';
import { queryLLM, type QueryConfig, type ToolCallResponse } from '../api/completions';
import {
  useConversationStore,
  useDashboardStore,
  useDataFiltersStore,
  useDataPackageStore,
  useGlobalStore,
  useMemoryBankStore,
  usePlugins,
  useTabId,
  useTabsStore,
  useTracker,
} from '@/app/UDIChatContext';
import {
  agentDashboardState,
  agentFilterState,
  openReplyTab,
  selectFilters,
} from '@/features/dashboard';
import type { UpdateDashboardArgs } from '@/features/tool-calls';
import { generateEventId } from '@/lib/utils';
import type { Message } from '@/types/messages';
import { findPlugin } from '@/utils/plugins';

interface UseChatApiOptions {
  /**
   * Fired when the latest assistant response is a budget-exceeded rebuff
   * (server returns a `Rebuff` tool_call with `arguments.reason ===
   * "budget_exceeded"`). `hadUserKey` is true iff `config.openAiKey` was
   * present on the request, which lets the parent distinguish the
   * server-key-exhausted case from user-key-exhausted.
   */
  onQuotaRebuff?: (hadUserKey: boolean) => void;
  /**
   * Fired on any successful response that is NOT a budget-exceeded rebuff,
   * so the parent can clear a stale quota flag — e.g. after an admin
   * refills the server key, the prompt should go away on its own.
   */
  onNormalResponse?: () => void;
}

const NONE: ReadonlySet<string> = new Set();

function isBudgetExceededRebuff(tc: ToolCallResponse): boolean {
  if (tc.name !== 'Rebuff') return false;
  const reason = (tc.arguments as { reason?: unknown }).reason;
  return reason === 'budget_exceeded';
}

export function useChatApi(config: QueryConfig, options: UseChatApiOptions = {}) {
  const { onQuotaRebuff, onNormalResponse } = options;
  // Per tab, so a reply awaited in one tab never locks the chat in another.
  const [pendingTabs, setPendingTabs] = useState(NONE);
  const [failure, setFailure] = useState<{ tabId: string; message: string } | null>(null);
  const conversationStore = useConversationStore();
  const dashboardStore = useDashboardStore();
  const dataPackageStore = useDataPackageStore();
  const dataFiltersStore = useDataFiltersStore();
  const memoryBankStore = useMemoryBankStore();
  const globalStore = useGlobalStore();
  const tabsStore = useTabsStore();
  const tabId = useTabId();
  const plugins = usePlugins();
  const trackEvent = useTracker();
  const isLoading = pendingTabs.has(tabId);
  const error = failure?.tabId === tabId ? failure.message : null;
  // The most recently minted turnId — reused by `retryLastUserMessage` so
  // a retry's `response_received` pairs back to the originating
  // `message_sent` instead of orphaning. Generated per-send in
  // `sendMessage`, consumed by `runCompletion` for the response/rebuff/
  // request_failed events.
  const turnIdRef = useRef<string | null>(null);
  // Holds the turnId of a message the user submitted while the data package
  // was still loading. The user message + spinner show immediately; the
  // backend request is deferred until domains are ready (flushQueuedMessage,
  // driven by ChatPanel once loadingPhase flips to 'ready').
  const queuedTurnIdRef = useRef<string | null>(null);

  const runCompletion = useCallback(
    async (messages: Message[], turnId: string) => {
      const dpState = dataPackageStore.getState();
      const dfState = dataFiltersStore.getState();
      // The filters as they are now, edits and brushes included — the
      // transcript only has the FilterData calls as first made.
      const filters = agentFilterState(
        selectFilters(dfState.dataSelections, dfState.filterOrigins, dfState.removedFilters, {
          isValidIntervalFilter: dpState.isValidIntervalFilter,
          isValidPointFilter: dpState.isValidPointFilter,
        }),
        dfState.filterScopes,
        messages,
        dpState.dimensionLinks,
      );
      // Likewise the charts: the transcript still holds every closed one.
      const agentDashboard = agentDashboardState(
        dashboardStore.getState(),
        memoryBankStore.getState(),
      );
      const hadUserKey = !!config.openAiKey;
      const startedAt = performance.now();
      // A reset or an import while this is in flight starts another
      // conversation, and closing the tab ends this one: abort the request,
      // and never add its reply anywhere.
      const { conversationId } = conversationStore.getState();
      const isStale = () =>
        conversationStore.getState().conversationId !== conversationId ||
        !tabsStore.getState().getTab(tabId);
      const controller = new AbortController();
      const unsubscribe = conversationStore.subscribe((state) => {
        if (state.conversationId !== conversationId) controller.abort();
      });
      const unsubscribeTabs = tabsStore.subscribe((state) => {
        if (!state.getTab(tabId)) controller.abort();
      });

      setPendingTabs((tabs) => new Set(tabs).add(tabId));
      setFailure((f) => (f?.tabId === tabId ? null : f));

      try {
        const { toolCalls, usage } = await queryLLM(
          config,
          messages,
          dpState.dataPackageString,
          dpState.dataDomainsString,
          conversationId,
          filters,
          agentDashboard,
          controller.signal,
        );
        if (isStale()) return;

        // A reply that opens a tab lands in a fork of this one; this tab keeps
        // a chip that leads there.
        const opened = openReplyTab(tabsStore, tabId, toolCalls, plugins);
        const targetTab = opened ? tabsStore.getState().getTab(opened.tabId) : undefined;
        const target = targetTab?.conversation ?? conversationStore;
        target.getState().addUsage(usage);
        target.getState().addMessage({
          role: 'assistant',
          content: '',
          // `meta` carries the template provenance a RenderVisualization was
          // built from, which is what makes the chart re-bindable later. It is
          // stripped again before the transcript goes back to the model.
          tool_calls: toolCalls.map((tc) => ({
            function: { name: tc.name, arguments: tc.arguments, meta: tc.meta },
          })),
        });
        // Plugin calls become views on that tab's grid, once, here: replaying
        // the transcript never re-adds one the user closed.
        const dashboard = (targetTab?.dashboard ?? dashboardStore).getState();
        const messageIndex = target.getState().messages.length - 1;
        toolCalls.forEach((tc, j) => {
          const plugin = findPlugin(plugins, tc.name);
          if (!plugin) return;
          dashboard.addPluginCard(dashboard.vizKey(messageIndex, j), {
            tool: tc.name,
            args: tc.arguments,
            placement: plugin.placement,
          });
        });
        if (opened) {
          conversationStore.getState().addMessage({
            role: 'assistant',
            content: '',
            tool_calls: [
              {
                function: {
                  name: 'OpenTab',
                  arguments: { title: opened.title },
                  meta: { tabId: opened.tabId },
                },
              },
            ],
          });
        }

        const durationMs = Math.round(performance.now() - startedAt);
        const toolCallNames = toolCalls.map((tc) => tc.name);
        const rebuff = toolCalls.find((tc) => tc.name === 'Rebuff');
        trackEvent('response_received', {
          turnId,
          durationMs,
          toolCallNames,
          toolCallCount: toolCalls.length,
          hadUserKey,
          hasRebuff: !!rebuff,
        });
        if (rebuff) {
          const reason = (rebuff.arguments as { reason?: unknown }).reason;
          trackEvent('rebuff_received', {
            turnId,
            reason: typeof reason === 'string' ? reason : undefined,
            hadUserKey,
          });
        }

        // UI actions run only here, on the live response, so replaying the
        // transcript (a reload, a session import) never repeats them; each
        // one's chat card stays as the way back.
        for (const tc of toolCalls) {
          if (tc.name === 'OfferIssueReport') {
            // The user asked to report something: open the form straight away.
            if (config.issueReporting && tc.arguments.user_requested === true) {
              const summary = tc.arguments.summary;
              globalStore
                .getState()
                .openIssueReport(typeof summary === 'string' ? summary : '', 'chat');
            }
          } else if (tc.name === 'UpdateDashboard') {
            // On the tab the reply landed in: a new one, if it opened a tab.
            const bank = targetTab?.memoryBank ?? memoryBankStore;
            const dashboard = (targetTab?.dashboard ?? dashboardStore).getState();
            const { close, restore } = tc.arguments as Partial<UpdateDashboardArgs>;
            for (const { key } of close ?? []) dashboard.closeVisualization(key, bank);
            for (const { key } of restore ?? []) {
              dashboard.restoreFromMemoryBank(key, bank, dataPackageStore);
            }
          } else if (tc.name === 'ResetConversation') {
            // Only the confirmation: nothing resets unless the user accepts.
            // The dialog resets the tab on screen, so only while that is still
            // the tab that asked; the chat card stays as the way back.
            if (!opened && tabsStore.getState().activeTabId === tabId) {
              globalStore.getState().setResetConfirmOpen(true);
            }
          }
        }

        if (toolCalls.some(isBudgetExceededRebuff)) {
          onQuotaRebuff?.(hadUserKey);
        } else {
          onNormalResponse?.();
        }
      } catch (e) {
        if (isStale()) return;
        const message = e instanceof Error ? e.message : String(e);
        setFailure({ tabId, message });
        trackEvent('request_failed', {
          turnId,
          durationMs: Math.round(performance.now() - startedAt),
          hadUserKey,
        });
      } finally {
        unsubscribe();
        unsubscribeTabs();
        setPendingTabs((tabs) => {
          const rest = new Set(tabs);
          rest.delete(tabId);
          return rest;
        });
      }
    },
    [
      config,
      conversationStore,
      dashboardStore,
      dataPackageStore,
      dataFiltersStore,
      memoryBankStore,
      globalStore,
      tabsStore,
      tabId,
      plugins,
      onQuotaRebuff,
      onNormalResponse,
      trackEvent,
    ],
  );

  const sendMessage = useCallback(
    async (text: string) => {
      const turnId = generateEventId();
      turnIdRef.current = turnId;
      conversationStore.getState().addMessage({ role: 'user', content: text });
      trackEvent('message_sent', {
        turnId,
        charCount: text.length,
        conversationLength: conversationStore.getState().messages.length,
        hasUserApiKey: !!config.openAiKey,
      });
      // The LLM needs loaded data domains to answer. If they aren't ready yet,
      // queue the request: show the spinner now, fire the backend call once
      // ChatPanel flushes the queue on loadingPhase === 'ready'.
      if (dataPackageStore.getState().loadingPhase !== 'ready') {
        queuedTurnIdRef.current = turnId;
        setPendingTabs((tabs) => new Set(tabs).add(tabId));
        return;
      }
      await runCompletion(conversationStore.getState().messages, turnId);
    },
    [conversationStore, dataPackageStore, runCompletion, trackEvent, config.openAiKey, tabId],
  );

  /**
   * Fire a request that was queued while the data package was loading. Called
   * by ChatPanel once domains are ready. No-ops if nothing is queued. Guards
   * like `retryLastUserMessage`: if the trailing user turn is gone (e.g. the
   * conversation was reset while queued), just clear the spinner. Reuses the
   * queued turnId so `response_received` pairs back to the original
   * `message_sent`.
   */
  const flushQueuedMessage = useCallback(async () => {
    const turnId = queuedTurnIdRef.current;
    if (!turnId) return;
    queuedTurnIdRef.current = null;
    // Nothing is in flight before the package is ready, so every pending tab
    // is a queued one; the request below marks its own.
    setPendingTabs(NONE);
    const messages = conversationStore.getState().messages;
    if (messages.length === 0 || messages[messages.length - 1].role !== 'user') return;
    await runCompletion(messages, turnId);
  }, [conversationStore, runCompletion]);

  /**
   * Drop a queued request and surface an error — used when the data package
   * fails to load, so the queued message doesn't spin forever.
   */
  const cancelQueuedMessage = useCallback(
    (message: string) => {
      if (!queuedTurnIdRef.current) return;
      queuedTurnIdRef.current = null;
      setPendingTabs(NONE);
      setFailure({ tabId, message });
    },
    [tabId],
  );

  /**
   * Re-run the last user turn. Used after the user enters their own API
   * key in response to a budget-exceeded rebuff: the key goes through
   * config on the next request, but there's no new user message to trigger
   * one. We drop any trailing assistant message (the rebuff itself) so the
   * conversation doesn't end up with two stacked assistant replies.
   *
   * Reuses the previous `turnId` so the retry's response pairs back to
   * the original `message_sent`. Falls back to a fresh id only in the
   * degenerate case where no send has ever happened (shouldn't occur in
   * practice — retry is always triggered by a prior quota rebuff).
   */
  const retryLastUserMessage = useCallback(async () => {
    const state = conversationStore.getState();
    const trimmed = [...state.messages];
    while (trimmed.length > 0 && trimmed[trimmed.length - 1].role !== 'user') {
      trimmed.pop();
    }
    if (trimmed.length === 0) return;
    const turnId = turnIdRef.current ?? generateEventId();
    turnIdRef.current = turnId;
    // Same conversation continuing — keep the id so the retry's trace stays
    // grouped with the original turn rather than starting a new session.
    state.loadConversation(trimmed, { keepId: true });
    await runCompletion(trimmed, turnId);
  }, [conversationStore, runCompletion]);

  return {
    sendMessage,
    retryLastUserMessage,
    flushQueuedMessage,
    cancelQueuedMessage,
    isLoading,
    error,
  };
}
