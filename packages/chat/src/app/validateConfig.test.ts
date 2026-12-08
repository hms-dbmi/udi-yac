import { describe, it, expect } from 'vitest';
import { validateConfig } from './validateConfig';
import type { UDIChatConfig } from '@/app/UDIChatConfig';
import type { DataPackage } from '@/types/dataPackage';

const goodDataPackage: DataPackage = {
  'udi:path': 'https://host.example/data/',
  resources: [
    {
      name: 'donors',
      path: 'donors.csv',
      schema: { fields: [{ name: 'id', 'udi:data_type': 'nominal' }] },
    },
  ],
} as unknown as DataPackage;

describe('validateConfig', () => {
  it('passes for a valid config with dataPackagePath', () => {
    expect(() =>
      validateConfig({
        apiBaseUrl: 'http://localhost:8007',
        dataPackagePath: '/data/datapackage_udi.json',
      }),
    ).not.toThrow();
  });

  it('passes for a valid config with inline dataPackage', () => {
    expect(() =>
      validateConfig({
        apiBaseUrl: 'http://localhost:8007',
        dataPackage: goodDataPackage,
      }),
    ).not.toThrow();
  });

  // Server-side data mode: schema and domains come from GET /v1/yac/metadata,
  // so there is no local data package to point at.
  it('passes for a remote-only config', () => {
    expect(() =>
      validateConfig({
        apiBaseUrl: 'http://localhost:8007',
        remotePackage: 'pcx',
      }),
    ).not.toThrow();
  });

  // An embed behind a host app's reverse proxy has no origin to name: the host
  // injects auth server-side and forwards /api/yac/* to the agent.
  it('passes for a same-origin path apiBaseUrl', () => {
    expect(() =>
      validateConfig({
        apiBaseUrl: '/api/yac',
        remotePackage: 'radiant',
      }),
    ).not.toThrow();
  });

  it('throws when apiBaseUrl is missing', () => {
    expect(() =>
      validateConfig({
        apiBaseUrl: '',
        dataPackagePath: '/data/x.json',
      } as UDIChatConfig),
    ).toThrow(/apiBaseUrl/);
  });

  it('throws when apiBaseUrl is malformed', () => {
    expect(() =>
      validateConfig({
        apiBaseUrl: 'http://[not-a-real-url',
        dataPackagePath: '/data/x.json',
      }),
    ).toThrow(/not a valid URL/);
  });

  it('throws when no data source is provided', () => {
    expect(() =>
      validateConfig({
        apiBaseUrl: 'http://localhost:8007',
      }),
    ).toThrow(/No data source provided/);
  });

  it('throws when dataPackage.resources is empty', () => {
    expect(() =>
      validateConfig({
        apiBaseUrl: 'http://localhost:8007',
        dataPackage: { 'udi:path': 'https://x/', resources: [] } as unknown as DataPackage,
      }),
    ).toThrow(/non-empty array/);
  });

  it('throws when a resource is missing name or path', () => {
    expect(() =>
      validateConfig({
        apiBaseUrl: 'http://localhost:8007',
        dataPackage: {
          'udi:path': 'https://x/',
          resources: [{ name: 'donors' }, { path: 'samples.csv' }],
        } as unknown as DataPackage,
      }),
    ).toThrow(/missing a `path`|missing a `name`/);
  });

  it('throws when udi:path is missing', () => {
    expect(() =>
      validateConfig({
        apiBaseUrl: 'http://localhost:8007',
        dataPackage: {
          resources: [{ name: 'a', path: 'a.csv' }],
        } as unknown as DataPackage,
      }),
    ).toThrow(/udi:path/);
  });

  it('throws when dataFieldDomains is not an array', () => {
    expect(() =>
      validateConfig({
        apiBaseUrl: 'http://localhost:8007',
        dataPackage: goodDataPackage,
        dataFieldDomains: 'not-an-array' as never,
      }),
    ).toThrow(/dataFieldDomains/);
  });

  it('accepts a well-formed initialSession', () => {
    expect(() =>
      validateConfig({
        apiBaseUrl: 'http://localhost:8007',
        dataPackagePath: '/data/datapackage.json',
        initialSession: {
          version: 1,
          exportedAt: '2026-01-01T00:00:00.000Z',
          conversation: { messages: [] },
          visualizations: [],
          layout: { items: [] },
        },
      }),
    ).not.toThrow();
  });

  it('throws on a malformed initialSession rather than letting it fail silently later', () => {
    expect(() =>
      validateConfig({
        apiBaseUrl: 'http://localhost:8007',
        dataPackagePath: '/data/datapackage.json',
        initialSession: { version: 99, conversation: { messages: [] } },
      }),
    ).toThrow(/initialSession/);
  });

  it('aggregates multiple errors into a single message', () => {
    let caught: Error | null = null;
    try {
      validateConfig({ apiBaseUrl: '', dataPackagePath: undefined } as UDIChatConfig);
    } catch (e) {
      caught = e as Error;
    }
    expect(caught).not.toBeNull();
    expect(caught!.message).toMatch(/apiBaseUrl/);
    expect(caught!.message).toMatch(/No data source provided/);
  });
});

describe('validateConfig plugins', () => {
  const Component = () => null;
  const tool = (name: string, parameters: Record<string, unknown> = { type: 'object' }) => ({
    name,
    description: 'A view.',
    parameters,
  });
  const plugin = (overrides: Record<string, unknown> = {}) => ({
    id: 'chronicle',
    label: 'Patient timelines',
    placement: 'tab' as const,
    subject: 'Patient',
    tools: [tool('chronicle_timeline')],
    Component,
    ...overrides,
  });
  const check = (plugins: unknown[]) => () =>
    validateConfig({
      apiBaseUrl: 'http://localhost:8007',
      dataPackagePath: '/data/x.json',
      plugins: plugins as UDIChatConfig['plugins'],
    });

  it('accepts a well-formed plugin', () => {
    expect(check([plugin()])).not.toThrow();
  });

  it.each([
    [[plugin({ placement: 'sidebar' })], 'placement must be "card" or "tab"'],
    [[plugin(), plugin({ tools: [tool('other_view')] })], 'the id is used twice'],
    [[plugin({ tools: [tool('FilterData')] })], 'built-in tool'],
    [[plugin({ tools: [tool('opentab')] })], 'built-in tool'],
    [[plugin({ tools: [tool('ResetConversation')] })], 'built-in tool'],
    [[plugin({ tools: [tool('1view')] })], 'must start with a letter'],
    [[plugin({ tools: [tool('v'), tool('V')] })], 'declared twice'],
    [[plugin({ tools: [tool('v', { type: 'string' })] })], 'type "object"'],
    [
      [plugin({ tools: [tool('v', { type: 'object', properties: { split_by: {} } })] })],
      'may not declare split_by',
    ],
    [[plugin({ subject: '' })], 'subject'],
    [[plugin({ tools: [] })], 'at least one tool'],
  ])('refuses %j', (plugins, message) => {
    expect(check(plugins)).toThrow(message);
  });
});
