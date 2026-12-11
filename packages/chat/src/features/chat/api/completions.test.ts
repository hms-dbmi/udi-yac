import { describe, it, expect, vi, afterEach } from 'vitest';
import { queryLLM } from '@/features/chat/api/completions';

/**
 * The agent honors a requested model only alongside an `X-OpenAI-Key`, so
 * whoever pays for the tokens picks the model. Sending it without a key would
 * just be ignored server-side — so the client doesn't send it.
 */
function mockFetch() {
  const fetchMock = vi
    .fn()
    .mockResolvedValue(
      new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } }),
    );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const body = (fetchMock: ReturnType<typeof mockFetch>) =>
  JSON.parse(fetchMock.mock.calls[0][1].body as string);

afterEach(() => vi.unstubAllGlobals());

describe('queryLLM model handling', () => {
  it('sends the model when the user supplied their own key', async () => {
    const fetchMock = mockFetch();
    await queryLLM(
      { apiBaseUrl: 'http://localhost:8007', model: 'gpt-4o-mini', openAiKey: 'sk-user' },
      [],
      '{}',
      '[]',
    );
    expect(body(fetchMock).model).toBe('gpt-4o-mini');
    expect(fetchMock.mock.calls[0][1].headers['X-OpenAI-Key']).toBe('sk-user');
  });

  it('omits the model when there is no user key', async () => {
    const fetchMock = mockFetch();
    await queryLLM({ apiBaseUrl: 'http://localhost:8007', model: 'gpt-4o-mini' }, [], '{}', '[]');
    expect(body(fetchMock)).not.toHaveProperty('model');
  });

  it('omits the model when none is configured', async () => {
    const fetchMock = mockFetch();
    await queryLLM({ apiBaseUrl: 'http://localhost:8007', openAiKey: 'sk-user' }, [], '{}', '[]');
    expect(body(fetchMock)).not.toHaveProperty('model');
  });
});

/**
 * A deployment can proxy the agent through its own backend and attach the
 * portal's token there, in which case the browser has no token to send.
 */
describe('queryLLM auth header', () => {
  it('sends the token when one is configured', async () => {
    const fetchMock = mockFetch();
    await queryLLM({ apiBaseUrl: '/api/yac', authToken: 'jwt-123' }, [], '{}', '[]');
    expect(fetchMock.mock.calls[0][1].headers['Authorization']).toBe('Bearer jwt-123');
  });

  it('sends no Authorization header when there is no token', async () => {
    const fetchMock = mockFetch();
    await queryLLM({ apiBaseUrl: '/api/yac' }, [], '{}', '[]');
    expect(fetchMock.mock.calls[0][1].headers).not.toHaveProperty('Authorization');
  });
});

describe('queryLLM filter state', () => {
  it('sends the active filters, and an empty list when there are none', async () => {
    const filters = [
      {
        id: 'message-filter-1-0',
        origin: 'chat' as const,
        entity: 'Event',
        field: 'diagnosis',
        filterType: 'point' as const,
        pointValues: ['Group 3'],
        scope: { entity: 'Patient', match: 'any' as const },
      },
    ];
    const fetchMock = mockFetch();
    await queryLLM({ apiBaseUrl: '/api/yac' }, [], '{}', '[]', undefined, filters);
    expect(body(fetchMock).filters).toEqual(filters);

    const bare = mockFetch();
    await queryLLM({ apiBaseUrl: '/api/yac' }, [], '{}', '[]');
    expect(body(bare).filters).toEqual([]);
  });
});

describe('queryLLM dashboard state', () => {
  it('sends the open and closed charts, and an empty dashboard by default', async () => {
    const dashboard = { open: [{ key: '3-0', tableView: true as const }], closed: ['1-0'] };
    const fetchMock = mockFetch();
    await queryLLM({ apiBaseUrl: '/api/yac' }, [], '{}', '[]', undefined, [], dashboard);
    expect(body(fetchMock).dashboard).toEqual(dashboard);

    const bare = mockFetch();
    await queryLLM({ apiBaseUrl: '/api/yac' }, [], '{}', '[]');
    expect(body(bare).dashboard).toEqual({ open: [], closed: [] });
  });
});

/** The agent may offer an issue report only when the host switched reporting on. */
describe('queryLLM issue reporting flag', () => {
  it('sends the flag when issue reporting is on', async () => {
    const fetchMock = mockFetch();
    await queryLLM({ apiBaseUrl: '/api/yac', issueReporting: true }, [], '{}', '[]');
    expect(body(fetchMock).issueReporting).toBe(true);
  });

  it('omits the flag otherwise', async () => {
    const fetchMock = mockFetch();
    await queryLLM({ apiBaseUrl: '/api/yac' }, [], '{}', '[]');
    expect(body(fetchMock)).not.toHaveProperty('issueReporting');
  });
});

/** Plugin tools reach the agent with only the fields it reads. */
describe('queryLLM plugin tools', () => {
  it('sends the tools when the host has plugins, and nothing otherwise', async () => {
    const tool = {
      name: 'chronicle_timeline',
      description: 'Patient timelines.',
      parameters: { type: 'object', properties: {} },
      split: true,
      extra: 'not for the agent',
    };
    const fetchMock = mockFetch();
    await queryLLM({ apiBaseUrl: '/api/yac', pluginTools: [tool] }, [], '{}', '[]');
    expect(body(fetchMock).pluginTools).toEqual([
      {
        name: 'chronicle_timeline',
        description: 'Patient timelines.',
        parameters: { type: 'object', properties: {} },
        split: true,
      },
    ]);

    const bare = mockFetch();
    await queryLLM({ apiBaseUrl: '/api/yac', pluginTools: [] }, [], '{}', '[]');
    expect(body(bare)).not.toHaveProperty('pluginTools');
  });

  it('leaves out the tools a plugin keeps from the agent', async () => {
    const parameters = { type: 'object', properties: {} };
    const fetchMock = mockFetch();
    await queryLLM(
      {
        apiBaseUrl: '/api/yac',
        pluginTools: [
          { name: 'chronicle_timeline', description: 'Timelines.', parameters },
          { name: 'chronicle_event', description: 'One event.', parameters, agent: false },
        ],
      },
      [],
      '{}',
      '[]',
    );
    expect(body(fetchMock).pluginTools.map((t: { name: string }) => t.name)).toEqual([
      'chronicle_timeline',
    ]);

    const onlyHidden = mockFetch();
    await queryLLM(
      {
        apiBaseUrl: '/api/yac',
        pluginTools: [{ name: 'chronicle_event', description: '', parameters, agent: false }],
      },
      [],
      '{}',
      '[]',
    );
    expect(body(onlyHidden)).not.toHaveProperty('pluginTools');
  });
});
