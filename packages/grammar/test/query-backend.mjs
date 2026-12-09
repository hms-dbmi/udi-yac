// Unit test for the query backend seam: singleton set/reset, remote batching
// (N concurrent queries → 1 POST), per-vizId fan-out, extent→allData mapping,
// null semantics for missing results, and all-reject on HTTP failure.
// Run after `npm run build:all` (imports from dist).
import assert from 'node:assert/strict';
import {
  setQueryBackend,
  getQueryBackend,
  createRemoteBackend,
  LOCAL_BACKEND,
} from '../dist/index.js';

// ── singleton ────────────────────────────────────────────────────────────────
assert.equal(getQueryBackend(), LOCAL_BACKEND, 'default backend is local');
assert.equal(
  getQueryBackend().interactive,
  true,
  'local backend is interactive',
);

// ── batching + fan-out ───────────────────────────────────────────────────────
const calls = [];
const fakeFetch = async (url, init) => {
  const body = JSON.parse(init.body);
  calls.push({ url, headers: init.headers, body });
  return {
    ok: true,
    status: 200,
    json: async () => ({
      results: {
        // q1 gets display + extent; q2 display only; q3 intentionally missing
        [body.queries[0].vizId]: {
          displayData: [{ a: 1 }],
          extent: [{ a: 1 }, { a: 2 }],
          isSubset: true,
        },
        [body.queries[1]?.vizId]: {
          displayData: [{ b: 2 }],
          aggregated: false,
          truncated: { cap: 5000, sampled: false },
        },
      },
    }),
  };
};

const backend = createRemoteBackend({
  url: 'https://example.test/v1/yac/query',
  packageName: 'pkg1',
  headers: { Authorization: 'Bearer t' },
  fetchFn: fakeFetch,
});
setQueryBackend(backend);
assert.equal(
  getQueryBackend(),
  backend,
  'setQueryBackend installs the backend',
);
assert.equal(backend.interactive, false, 'remote backend is not interactive');

const src = [{ name: 'donors', source: 'donors.tsv' }];
const sel1 = {
  brush1: {
    dataSourceKey: 'donors',
    selection: { age: [1, 2] },
    type: 'interval',
  },
};
const sel2 = {
  brush2: { dataSourceKey: 'donors', selection: { sex: ['F'] }, type: 'point' },
};

// Three queries in the same tick → ONE POST.
const [r1, r2, r3] = await Promise.all([
  backend.query({
    source: src,
    transformation: [{ groupby: 'sex' }],
    selections: sel1,
  }),
  backend.query({ source: src, selections: sel2 }),
  backend.query({ source: src }),
]);

assert.equal(calls.length, 1, 'concurrent queries batched into one request');
const sent = calls[0];
assert.equal(sent.url, 'https://example.test/v1/yac/query');
assert.equal(
  sent.headers.Authorization,
  'Bearer t',
  'custom headers forwarded',
);
assert.equal(sent.body.package, 'pkg1');
assert.equal(sent.body.queries.length, 3, 'all queries in the batch');
assert.deepEqual(
  Object.keys(sent.body.selections).sort(),
  ['brush1', 'brush2'],
  'selections merged across the batch',
);
assert.deepEqual(sent.body.queries[0].transformation, [{ groupby: 'sex' }]);

assert.deepEqual(r1.displayData, [{ a: 1 }]);
assert.deepEqual(r1.allData, [{ a: 1 }, { a: 2 }], 'extent maps to allData');
assert.equal(r1.isSubset, true);
assert.deepEqual(r2.displayData, [{ b: 2 }]);
assert.deepEqual(
  r2.allData,
  [{ b: 2 }],
  'missing extent falls back to displayData',
);
assert.equal(r2.isSubset, false, 'missing isSubset defaults false');
assert.equal(r3, null, 'missing vizId resolves null (keep previous data)');
assert.equal(r1.truncated, undefined, 'no truncation flag when absent');
assert.deepEqual(
  r2.truncated,
  { cap: 5000, sampled: false },
  'truncated passes through',
);
assert.equal(r2.aggregated, false, 'aggregated passes through');

// A later query is a NEW batch.
await backend.query({ source: src });
assert.equal(calls.length, 2, 'later query starts a second batch');
assert.equal(
  'offset' in calls[1].body.queries[0],
  false,
  'offset omitted when not set',
);

// Offset passthrough (load-more paging).
await backend.query({ source: src, offset: 5000 });
assert.equal(calls[2].body.queries[0].offset, 5000, 'offset forwarded');

// Requested row cap passthrough (a plugin reading a whole cohort).
await backend.query({ source: src, rowCap: 50000 });
assert.equal(calls[3].body.queries[0].rowCap, 50000, 'rowCap forwarded');
assert.equal(
  'rowCap' in calls[2].body.queries[0],
  false,
  'rowCap omitted when not set',
);

// ── error semantics ──────────────────────────────────────────────────────────
const failing = createRemoteBackend({
  url: 'https://example.test/v1/yac/query',
  fetchFn: async () => ({ ok: false, status: 503, json: async () => ({}) }),
});
const outcomes = await Promise.allSettled([
  failing.query({ source: src }),
  failing.query({ source: src }),
]);
assert.ok(
  outcomes.every(
    (o) => o.status === 'rejected' && /HTTP 503/.test(String(o.reason)),
  ),
  'HTTP failure rejects every query in the batch',
);

// ── per-viz error results reject individually ────────────────────────────────
const errBackend = createRemoteBackend({
  url: 'https://example.test/v1/yac/query',
  fetchFn: async (url, init) => {
    const qs = JSON.parse(init.body).queries;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        results: {
          [qs[0].vizId]: { error: 'unsupported transformation' },
          [qs[1].vizId]: { displayData: [{ ok: 1 }] },
        },
      }),
    };
  },
});
const [errOutcome, okOutcome] = await Promise.allSettled([
  errBackend.query({ source: src }),
  errBackend.query({ source: src }),
]);
assert.equal(errOutcome.status, 'rejected', 'per-viz error rejects that query');
assert.match(String(errOutcome.reason), /unsupported transformation/);
assert.equal(okOutcome.status, 'fulfilled', 'sibling query unaffected');
assert.deepEqual(okOutcome.value.displayData, [{ ok: 1 }]);

// ── pending subscription ─────────────────────────────────────────────────────
const transitions = [];
const pendingBackend = createRemoteBackend({
  url: 'https://example.test/v1/yac/query',
  fetchFn: async (url, init) => ({
    ok: true,
    status: 200,
    json: async () => ({
      results: Object.fromEntries(
        JSON.parse(init.body).queries.map((q) => [
          q.vizId,
          { displayData: [] },
        ]),
      ),
    }),
  }),
});
const unsubscribe = pendingBackend.subscribePending((p) => transitions.push(p));
await Promise.all([
  pendingBackend.query({ source: src }),
  pendingBackend.query({ source: src }),
]);
assert.deepEqual(
  transitions,
  [true, false],
  'one pending on/off cycle per batch round-trip',
);
unsubscribe();
await pendingBackend.query({ source: src });
assert.equal(transitions.length, 2, 'unsubscribed callback no longer fires');

// ── headers ──────────────────────────────────────────────────────────────────
// A static object is captured once; a function is re-read per request. The
// latter is what lets a host refresh a bearer token without rebuilding the
// backend (and, before it existed, without reloading the whole data package).
const sentHeaders = [];
const headerFetch = async (url, init) => {
  sentHeaders.push(init.headers);
  return {
    ok: true,
    status: 200,
    json: async () => ({
      results: Object.fromEntries(
        JSON.parse(init.body).queries.map((q) => [
          q.vizId,
          { displayData: [] },
        ]),
      ),
    }),
  };
};

const staticHeaders = createRemoteBackend({
  url: 'https://example.test/v1/yac/query',
  headers: { Authorization: 'Bearer static' },
  fetchFn: headerFetch,
});
await staticHeaders.query({ source: src });
assert.equal(
  sentHeaders[0].Authorization,
  'Bearer static',
  'a static headers object is still supported',
);
assert.equal(
  sentHeaders[0]['Content-Type'],
  'application/json',
  'caller headers merge with Content-Type rather than replacing it',
);

let token = 'first';
const dynamicHeaders = createRemoteBackend({
  url: 'https://example.test/v1/yac/query',
  headers: () => ({ Authorization: `Bearer ${token}` }),
  fetchFn: headerFetch,
});
await dynamicHeaders.query({ source: src });
token = 'refreshed';
await dynamicHeaders.query({ source: src });
assert.deepEqual(
  [sentHeaders[1].Authorization, sentHeaders[2].Authorization],
  ['Bearer first', 'Bearer refreshed'],
  'a headers function is re-read per request, so a refreshed token is sent',
);

const noHeaders = createRemoteBackend({
  url: 'https://example.test/v1/yac/query',
  fetchFn: headerFetch,
});
await noHeaders.query({ source: src });
assert.equal(
  sentHeaders[3]['Content-Type'],
  'application/json',
  'omitting headers entirely still sends Content-Type',
);

// ── reset ────────────────────────────────────────────────────────────────────
setQueryBackend(null);
assert.equal(
  getQueryBackend(),
  LOCAL_BACKEND,
  'setQueryBackend(null) resets to local',
);

console.log('query-backend: all assertions passed');
