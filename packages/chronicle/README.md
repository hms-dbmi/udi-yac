# udi-chronicle

A clinical storyline over a normalized event layer: one patient's course of disease drawn on a real time axis, and a cohort of multiple patients aligned on a selected clinical anchor.

Chronicle is the storyline component of [YAC](https://github.com/hms-dbmi/udi-yac). It lives in the udi-yac monorepo as `packages/chronicle` and is published to npm as `udi-chronicle`, with no runtime dependency on the rest of YAC.

- **single patient** — every event the child has (disease, surgery, medical
  therapy, radiation, vital status) normalized on one timeline, with derived
  clinical state course bands.
- **multi patient** — same composition applied across a cohort of children,
  aligned on a selected clinical anchor (birth, diagnosis, first surgery, first progression).
- **survival** — Kaplan–Meier curves (overall and event-free survival) for the
  cohort, by group, with the patients behind each curve.

This is a prototype sketch for ARPA-H PCX.

## Development

From the repo root:

```bash
pnpm install
pnpm dev:chronicle   # dev harness on http://localhost:5184
```

The dev harness reads the committed, de-identified PCX package in the repo's
`sample-data/pcx/` (synced into `public/data/`, which is gitignored). It looks
for the 6 tables listed in [`src/core/schema.ts`](src/core/schema.ts).

Checks, as CI runs them (`pnpm --filter udi-chronicle <script>`): `format:check`,
`lint`, `typecheck`, `test`, `build:lib`, then `test:css`. The library build ships no data.

## As a udi-yac plugin

```tsx
import { UDIChat } from 'udi-yac';
import { chroniclePlugin } from 'udi-chronicle';
import 'udi-yac/style.css';
import 'udi-chronicle/style.css';

const PLUGINS = [chroniclePlugin]; // module level: a stable array

<UDIChat apiBaseUrl="…" dataPackagePath="…/pcx/datapackage.json" plugins={PLUGINS} />;
```

The agent can then open Chronicle with its `chronicle_timeline` tool (a view,
an anchor, an endpoint, a patient), as a card across the top of the dashboard,
for the patients the dashboard's filters keep. With `split_by` (e.g. by sex), each group is a cohort and
the survival view compares them. Chronicle reads the six PCX tables through
the chat (`query`), by their pcx entity names (`TABLES[].entity` in
[`src/core/schema.ts`](src/core/schema.ts)).

Chronicle also filters the dashboard, through the chat's `onFilter`, and its
pickers follow the dashboard's filters:

- the multi-patient diagnosis and cohort pickers set those columns' filters;
- "filter to this patient" (single view) and "filter to the N pinned" (multi
  view) filter the patient key;
- "filter to this group", over a survival curve, filters to that group.

Each control reads "stop filtering …" while its filter holds, and a click then
removes it. Opening a patient only moves the view; it never filters.

An event's panel (click it on the timeline) has "open as card": the event in
its own dashboard card, next to Chronicle's (`chronicle_event`, a tool kept
from the agent). The card finds the event again by its table and a hash of its
row, and says so when the tab's filters no longer keep the patient.

## As a component

```tsx
import { Chronicle, parseRows } from 'udi-chronicle';

<Chronicle bundle={parseRows(rowsByTableId)} cohorts={[{ key: 'all', label: 'All', keys }]} />;
```

`parseTables` reads CSV text instead. `cohorts` decides who is shown; cohorts
other than one keyed `all` are also compared as survival curves.

## Styles

Import the stylesheet once next to the component:

```ts
import { Chronicle } from 'udi-chronicle';
import 'udi-chronicle/style.css';
```

Every rule is scoped to the component root (`.udi-chronicle`), and the sketch
fonts (Architects Daughter, IBM Plex Mono) are bundled into the stylesheet, so
nothing is fetched from a font CDN and nothing styles the host page.
`test:css` enforces this on the built stylesheet.

## Layout

```
src/core          Event layer
  types.ts          ClinicalEvent: normalized "chronon" for every view
  schema.ts         PCX column names
  normalize.ts      age-in-days parsing, missingness, dose units, list splitting
  adapters.ts       one PCX row -> ClinicalEvent (one adapter per table)
  parse.ts          table text -> patients, events, data-health report
  storyline.ts      composition: events -> COURSE > EPISODE > EVENT + clinical anchors

src/data/fetchTables.ts   dev harness I/O
src/Chronicle.tsx         the component (single / multi / survival views)
src/plugin.tsx            the udi-yac plugin and its tool
src/story/        derived state, course bands, lanes, cohort stats, alignment
src/components/   SketchTimeline, MultiPatient, Inspector, Legend
src/rough/pen.ts  hand-drawn stroke helpers
src/index.ts      library entry
src/main.tsx, src/devArms.ts   dev harness only (not shipped)
```

## License

MIT — see [LICENSE](LICENSE).
