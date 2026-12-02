import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// vitest runs with `globals: false`, so Testing Library cannot self-register its
// auto-cleanup hook — without this, each rendered tree stays in the document and
// later queries match elements from earlier tests. No-op for non-DOM tests.
afterEach(cleanup);

// jsdom gaps that Base UI primitives hit on mount (ScrollArea measures itself
// and inspects running animations; Collapsible/Accordion observe resizes).
// Stubs, not polyfills — nothing under test depends on their behaviour.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

// The dashboard's sticky header watches a sentinel with one. A tab mounted
// with its charts already in place (a second tab from a session) reaches it.
globalThis.IntersectionObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
} as unknown as typeof IntersectionObserver;

Element.prototype.getAnimations ??= () => [];

// jsdom implements scrollTo on window but not on elements, and the message
// list scrolls its own ScrollArea viewport on new messages. Unstubbed, that
// throws asynchronously out of a requestAnimationFrame callback, which vitest
// reports as an unhandled error and fails the run even when every test passed.
Element.prototype.scrollTo ??= () => {};
