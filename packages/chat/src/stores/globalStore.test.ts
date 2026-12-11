/**
 * @vitest-environment jsdom
 *
 * jsdom for `localStorage`: the tracing preference (whether a conversation
 * goes to the agent's LangFuse redacted) outlives the page.
 */
import { afterEach, describe, it, expect } from 'vitest';
import { createGlobalStore, isTraceRedacted, readTracingPreference } from './globalStore';

afterEach(() => localStorage.clear());

describe('globalStore', () => {
  it('starts with debug off and production false', () => {
    const store = createGlobalStore();
    expect(store.getState().debugMode).toBe(false);
    expect(store.getState().isProduction).toBe(false);
  });

  it('toggleDebugMode flips the debug flag', () => {
    const store = createGlobalStore();
    store.getState().toggleDebugMode();
    expect(store.getState().debugMode).toBe(true);
    store.getState().toggleDebugMode();
    expect(store.getState().debugMode).toBe(false);
  });

  it('each instance is independent', () => {
    const a = createGlobalStore();
    const b = createGlobalStore();
    a.getState().toggleDebugMode();
    expect(a.getState().debugMode).toBe(true);
    expect(b.getState().debugMode).toBe(false);
  });

  it('setOverview opens with an entity and closes without clearing it', () => {
    const store = createGlobalStore();
    expect(store.getState().overviewOpen).toBe(false);
    expect(store.getState().overviewEntity).toBeNull();

    store.getState().setOverview(true, 'datasets');
    expect(store.getState().overviewOpen).toBe(true);
    expect(store.getState().overviewEntity).toBe('datasets');

    // Closing keeps the entity so reopening lands where the user left off.
    store.getState().setOverview(false);
    expect(store.getState().overviewOpen).toBe(false);
    expect(store.getState().overviewEntity).toBe('datasets');
  });

  it('setOverview clears the entity only when passed null', () => {
    const store = createGlobalStore();
    store.getState().setOverview(true, 'donors');
    store.getState().setOverview(true, null);
    expect(store.getState().overviewEntity).toBeNull();
    expect(store.getState().overviewOpen).toBe(true);
  });
});

describe('isTraceRedacted', () => {
  it.each([
    [undefined, null, false],
    ['full', 'redacted', false],
    ['redacted', 'full', true],
    ['ask', null, true],
    ['ask', 'redacted', true],
    ['ask', 'full', false],
  ] as const)('mode %s with answer %s redacts: %s', (mode, preference, redacted) => {
    expect(isTraceRedacted(mode, preference)).toBe(redacted);
  });

  it.each([
    ['ask', true],
    ['redacted', true],
    ['full', false],
  ] as const)('a listening host’s tracing=%s redacts: %s, whatever is stored', (mode, redacted) => {
    expect(isTraceRedacted(mode, 'full', true)).toBe(redacted);
    expect(isTraceRedacted(mode, 'redacted', true)).toBe(redacted);
  });
});

describe('tracing preference', () => {
  it('persists the answer for the next load', () => {
    createGlobalStore().getState().setTracingPreference('full');
    expect(readTracingPreference()).toBe('full');
    expect(createGlobalStore().getState().tracingPreference).toBe('full');
  });

  it('reads an unknown stored value as no answer', () => {
    localStorage.setItem('udi-yac:tracing', 'yes');
    expect(readTracingPreference()).toBeNull();
  });
});
