/**
 * @vitest-environment jsdom
 *
 * When the user asks to report an issue, the agent's live offer opens the
 * report form on its own; an unprompted offer leaves it to the user.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import {
  UDIChatProvider,
  useConversationStore,
  useGlobalStore,
  useTabsStore,
  PluginsProvider,
} from '@/app/UDIChatContext';
import { useChatApi } from './useChatApi';

function stubFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

afterEach(() => vi.unstubAllGlobals());

const offer = {
  name: 'OfferIssueReport',
  arguments: { message: 'Report this?', summary: 'Ages look off.', user_requested: false },
};

describe('useChatApi issue report offer', () => {
  it.each([
    [true, true],
    [false, false],
  ])('a live offer with user_requested=%s opens the form: %s', async (userRequested, opens) => {
    stubFetch(
      json([{ ...offer, arguments: { ...offer.arguments, user_requested: userRequested } }]),
    );
    const wrapper = ({ children }: { children: ReactNode }) => (
      <UDIChatProvider>{children}</UDIChatProvider>
    );
    const { result } = renderHook(
      () => ({
        api: useChatApi({ apiBaseUrl: '/api/yac', issueReporting: true }),
        conversation: useConversationStore(),
        global: useGlobalStore(),
      }),
      { wrapper },
    );

    result.current.conversation
      .getState()
      .addMessage({ role: 'user', content: 'I want to report a bug' });
    await act(() => result.current.api.retryLastUserMessage());

    expect(result.current.global.getState().issueReport.open).toBe(opens);
  });
});

describe('useChatApi after the conversation changes mid-request', () => {
  const reply = [{ name: 'FreeTextExplain', arguments: { text: 'An old answer.' } }];

  it.each([
    ['aborts the request and drops its reply', true],
    ['drops a reply that arrives anyway', false],
  ])('%s', async (_label, honoursAbort) => {
    let respond!: (response: Response) => void;
    const fetchMock = vi.fn(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((resolve, reject) => {
          respond = resolve;
          if (honoursAbort) {
            init.signal?.addEventListener('abort', () =>
              reject(new DOMException('Aborted', 'AbortError')),
            );
          }
        }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const wrapper = ({ children }: { children: ReactNode }) => (
      <UDIChatProvider>{children}</UDIChatProvider>
    );
    const { result } = renderHook(
      () => ({
        api: useChatApi({ apiBaseUrl: '/api/yac' }),
        conversation: useConversationStore(),
      }),
      { wrapper },
    );
    const conversation = result.current.conversation;
    conversation.getState().addMessage({ role: 'user', content: 'first question' });

    let pending!: Promise<void>;
    act(() => {
      pending = result.current.api.retryLastUserMessage();
    });
    act(() => conversation.getState().newConversation());
    respond(json(reply, 200));
    await act(() => pending);

    const signal = fetchMock.mock.calls[0][1].signal as AbortSignal;
    expect(signal.aborted).toBe(true);
    expect(conversation.getState().messages).toEqual([]);
    expect(conversation.getState().sessionUsage.requests).toBe(0);
    expect(result.current.api.error).toBeNull();
    expect(result.current.api.isLoading).toBe(false);
  });
});

describe('useChatApi and dashboard tabs', () => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <UDIChatProvider>{children}</UDIChatProvider>
  );
  const hook = () =>
    renderHook(
      () => ({
        api: useChatApi({ apiBaseUrl: '/api/yac', tabs: true }),
        conversation: useConversationStore(),
        tabs: useTabsStore(),
      }),
      { wrapper },
    );

  it('tells the agent the chat has tabs', async () => {
    const fetchMock = stubFetch(json([]));
    const { result } = hook();
    result.current.conversation.getState().addMessage({ role: 'user', content: 'hi' });
    await act(() => result.current.api.retryLastUserMessage());
    expect(JSON.parse(fetchMock.mock.calls[0][1].body as string).tabs).toBe(true);
  });

  it('puts a reply that opens a tab in a fork, and leaves a chip behind', async () => {
    stubFetch(
      json([
        { name: 'OpenTab', arguments: { title: 'Group 3 by sex' } },
        { name: 'FreeTextExplain', arguments: { text: 'Here.' } },
      ]),
    );
    const { result } = hook();
    const source = result.current.conversation;
    source.getState().addMessage({ role: 'user', content: 'split by sex in a new tab' });
    await act(() => result.current.api.retryLastUserMessage());

    const tabs = result.current.tabs.getState();
    expect(tabs.tabs.map((t) => t.name)).toEqual(['Dashboard', 'Group 3 by sex']);
    const fork = tabs.getActiveTab();
    expect(fork.name).toBe('Group 3 by sex');
    // The fork has the question and the whole reply.
    const forkMessages = fork.conversation.getState().messages;
    expect(forkMessages[0].content).toBe('split by sex in a new tab');
    expect(forkMessages[1].tool_calls?.map((tc) => tc.function.name)).toEqual([
      'OpenTab',
      'FreeTextExplain',
    ]);
    // The source keeps the question and a chip that leads to the fork.
    const chip = source.getState().messages[1].tool_calls?.[0].function;
    expect(chip?.name).toBe('OpenTab');
    expect(chip?.meta?.tabId).toBe(fork.id);
  });

  it('delivers a reply to the tab it was asked from after a switch', async () => {
    let respond!: (response: Response) => void;
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>((resolve) => (respond = resolve))),
    );
    const { result } = hook();
    const asked = result.current.conversation;
    asked.getState().addMessage({ role: 'user', content: 'question in tab one' });
    let pending!: Promise<void>;
    act(() => {
      pending = result.current.api.retryLastUserMessage();
    });
    act(() => {
      result.current.tabs.getState().addTab({ name: 'Elsewhere' });
    });
    await act(async () => {
      respond(json([{ name: 'FreeTextExplain', arguments: { text: 'Answer.' } }]));
      await pending;
    });
    expect(asked.getState().messages.map((m) => m.role)).toEqual(['user', 'assistant']);
    expect(result.current.tabs.getState().getActiveTab().conversation.getState().messages).toEqual(
      [],
    );
  });
  it('shows the wait only in the tab that asked', async () => {
    let respond!: (response: Response) => void;
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>((resolve) => (respond = resolve))),
    );
    const { result } = hook();
    result.current.conversation.getState().addMessage({ role: 'user', content: 'question' });
    let pending!: Promise<void>;
    act(() => {
      pending = result.current.api.retryLastUserMessage();
    });
    expect(result.current.api.isLoading).toBe(true);
    act(() => {
      result.current.tabs.getState().addTab({ name: 'Elsewhere' });
    });
    expect(result.current.api.isLoading).toBe(false);
    act(() => result.current.tabs.getState().setActiveTab('main'));
    expect(result.current.api.isLoading).toBe(true);
    await act(async () => {
      respond(json([{ name: 'FreeTextExplain', arguments: { text: 'Answer.' } }]));
      await pending;
    });
    expect(result.current.api.isLoading).toBe(false);
  });

  it('aborts the request when the tab that asked closes', async () => {
    const fetchMock = vi.fn(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          );
        }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const { result } = hook();
    const asked = result.current.conversation;
    asked.getState().addMessage({ role: 'user', content: 'question' });
    let pending!: Promise<void>;
    act(() => {
      pending = result.current.api.retryLastUserMessage();
    });
    act(() => {
      result.current.tabs.getState().addTab({ name: 'Elsewhere' });
    });
    act(() => result.current.tabs.getState().closeTab('main'));
    await act(() => pending);

    expect((fetchMock.mock.calls[0][1].signal as AbortSignal).aborted).toBe(true);
    expect(asked.getState().messages.map((m) => m.role)).toEqual(['user']);
    expect(result.current.api.error).toBeNull();
    expect(result.current.api.isLoading).toBe(false);
  });
});

describe('useChatApi and plugin calls', () => {
  it('puts a plugin call on the dashboard of the tab the reply lands in', async () => {
    stubFetch(
      json([{ name: 'chronicle_timeline', arguments: { view: 'multi' }, meta: { plugin: true } }]),
    );
    const plugins = [
      {
        id: 'chronicle',
        label: 'Patient timelines',
        placement: 'card' as const,
        subject: 'Patient',
        tools: [{ name: 'chronicle_timeline', description: 'x', parameters: { type: 'object' } }],
        Component: () => null,
      },
    ];
    const wrapper = ({ children }: { children: ReactNode }) => (
      <UDIChatProvider>
        <PluginsProvider plugins={plugins}>{children}</PluginsProvider>
      </UDIChatProvider>
    );
    const { result } = renderHook(
      () => ({
        api: useChatApi({ apiBaseUrl: '/api/yac' }),
        conversation: useConversationStore(),
        tabs: useTabsStore(),
      }),
      { wrapper },
    );
    result.current.conversation.getState().addMessage({ role: 'user', content: 'timelines' });
    await act(() => result.current.api.retryLastUserMessage());
    const dashboard = result.current.tabs.getState().getActiveTab().dashboard.getState();
    expect(dashboard.pluginCards.get('1-0')).toEqual({
      tool: 'chronicle_timeline',
      args: { view: 'multi' },
      placement: 'card',
    });
  });
});
