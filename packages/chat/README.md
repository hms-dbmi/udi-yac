# udi-yac

React implementation of the UDI Chat interface — an AI-powered system for querying and visualizing biomedical datasets via natural language. This is a React port of the original Vue 3/Quasar `udi-chat` app. Published on npm as [`udi-yac`](https://www.npmjs.com/package/udi-yac); the repository directory remains `udi-chat-react`.

## Quick Start

```bash
pnpm install
pnpm dev          # dev server
pnpm build        # standalone app build (dist/)
pnpm build:lib    # library build (dist/, consumes entry from src/index.ts)
pnpm lint         # eslint
pnpm format       # prettier
pnpm typecheck    # tsc --noEmit
pnpm test         # vitest (one-shot)
pnpm test:watch   # vitest in watch mode
```

### Standalone app config (env vars)

The standalone `App.tsx` reads these Vite env vars. Copy `.env.example` to `.env.local` to override locally — all are optional.

Each is described once in [`src/app/envVars.ts`](src/app/envVars.ts); this table, `.env.example`, and `src/env.d.ts` are generated from it by `node scripts/gen-chat-env-docs.mjs`, and CI fails if they drift.

<!-- BEGIN generated: env vars (scripts/gen-chat-env-docs.mjs) -->

| Variable                   | Default                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_UDI_API_BASE_URL`    | `http://localhost:8007`         | UDIAgent FastAPI server URL. May also be a same-origin path (e.g. `/api/yac`) when the chat sits behind the host app’s reverse proxy.                                                                                                                                                                                                                                                                                                                     |
| `VITE_UDI_DATA_PACKAGE`    | `/data/hubmap/datapackage.json` | Path or URL to a `datapackage.json`. Defaults to the bundled HuBMAP snapshot synced from `sample-data/`. Ignored when `VITE_UDI_REMOTE_PACKAGE` is set.                                                                                                                                                                                                                                                                                                   |
| `VITE_UDI_REMOTE_PACKAGE`  | —                               | Name of a server-side data package (configured on the agent via `UDI_QUERY_BACKENDS`). When set, no CSVs load in the browser: metadata comes from `/v1/yac/metadata` and queries go to `/v1/yac/query`. Takes precedence over `VITE_UDI_DATA_PACKAGE`.                                                                                                                                                                                                    |
| `VITE_UDI_REQUIRE_API_KEY` | `true`                          | Prompt the user for an OpenAI key in the UI. Defaults to `true`, but `.env.example` ships `false` because local dev runs against an agent that has its own `OPENAI_API_KEY`.                                                                                                                                                                                                                                                                              |
| `VITE_UDI_MODEL`           | —                               | LLM model override. Sent **only when the user supplies their own OpenAI key** — the agent honors a requested model only alongside an `X-OpenAI-Key`, so whoever pays for the tokens picks the model. Otherwise the agent’s `GPT_MODEL_NAME` applies.                                                                                                                                                                                                      |
| `VITE_UDI_READ_ONLY`       | `false`                         | Start in read-only mode: the chat pane and the dashboard’s top bar (counts, grid settings, session import/export, downloads) are hidden, as is every editing control on the cards, while brushing, filters and the table toggle stay. `true` leaves an Explore Data button over the dashboard that opens the chat; `locked` removes it. With the chat hidden there is nothing to build a dashboard from, so pair this with `VITE_UDI_INITIAL_SESSION`.    |
| `VITE_UDI_INITIAL_SESSION` | —                               | Path or URL to a session export — the JSON written by the dashboard’s `Share → Export session` action. Fetched at startup and used to seed the dashboard and the conversation behind it. Anything under `public/` is served from the site root, so the pcx demo session (synced from `sample-data/`) is `/data/pcx/sessions/demo.json`. A malformed file fails loudly through the ErrorBoundary; a missing one only logs, and the dashboard starts empty. |
| `VITE_UDI_ISSUE_REPORTING` | `false`                         | Let users report a problem to the development team (Share menu, crash screen, and an offer from the agent). Reports go to the agent’s `POST /v1/yac/issue_report`, which records them in LangFuse, so turn this on only against an agent with LangFuse configured.                                                                                                                                                                                        |
| `VITE_BASE`                | `/`                             | Public base path for the built SPA (read in `vite.config.ts`, build-time only). The library build always uses `./`.                                                                                                                                                                                                                                                                                                                                       |

<!-- END generated: env vars -->

To switch between bundled data packages and server-side (remote) mode, use `node scripts/set-chat-data-source.mjs <package> [--remote]` rather than editing `.env.local` by hand — the repo-root README and `dev/duckdb/README.md` cover the full flow.

> **Note on `build` vs `build:lib`**: `pnpm build` produces a deployable standalone SPA — this is the default so CI/deploy pipelines behave as expected. To build the publishable library bundle (the `UDIChat` React component), use `pnpm build:lib`, which invokes `vite build --mode lib` and emits both JS and `.d.ts` files under `dist/`.

## Stack

- **React 19** with TypeScript
- **Tailwind 4** + **shadcn/ui** (Base UI primitives)
- **Zustand** for state management (vanilla stores via React Context)
- **UDI Toolkit** (Vue Custom Elements) for grammar-based visualization rendering
- **Arquero** for client-side data loading and domain computation
- **Vite** for dev server and library builds

### Agent version pairing

`udi-yac` and `udiagent` share a private contract beyond the HTTP shape: the
agent sends a chart's title and summary **tokenized** (`{enc:x}`, `{ent:entity3}`,
`{col:entity2_field}`, …) and this package resolves them against the spec, the
template's bindings and the data package's display labels. The vocabulary grows
as templates need new wording, so **run an agent no newer than your `udi-yac`**.

A newer client against an older agent is always fine. The other way round, a
token this version does not know makes the wording fall back to a title derived
from the spec — readable, just less specific. Builds from before that fallback
landed print the unknown token instead, so an old enough `udi-yac` shows
`{col:entity2_field}` in a card title where a current one degrades cleanly.

## Architecture

### Dual Build Modes

The project builds as both a **library** and a **standalone app**:

- **Library** (`pnpm build:lib`): Exports the `UDIChat` / `UDIDashboard` components and the `UDIChatConfig` type. Consumers provide React and render `<UDIChat>` with configuration props.
- **Standalone** (`pnpm build`): Builds `App.tsx` as a full SPA with dev defaults.

### Library Usage

```tsx
import { UDIChat } from 'udi-yac';
import 'udi-yac/style.css';

// UDIChat fills its parent, so that parent needs a definite height — with an
// `auto`-height ancestor it collapses to nothing.
<div className="h-screen">
  <UDIChat
    apiBaseUrl="http://localhost:8007"
    dataPackagePath="./data/hubmap/datapackage.json"
    authToken="your-jwt-token" // optional
    requireApiKey // optional — prompts for OpenAI key
  />
</div>;
```

Embedding in another app? Two things worth knowing up front:

- **`apiBaseUrl` accepts a same-origin path** (`/api/yac`), so agent traffic can go
  through your own reverse proxy and let your server attach auth — no CORS, no token in
  the browser. Leave `authToken` unset and the chat sends no `Authorization` header at
  all, so there is nothing for the proxy to strip. This is the only workable shape when
  your portal keeps its identity-provider token server-side; forward the body, the
  `X-Conversation-Id` and `X-OpenAI-Key` request headers, and the `X-Usage-*` response
  headers.
- **Every style is scoped.** Design tokens and element resets are confined to the root
  element's `udi-yac` class, and every Tailwind utility we emit carries a `udi:` prefix
  (`udi:flex`), so nothing collides with your own Tailwind build whichever stylesheet
  loads last. The sheet ships no preflight, so it cannot reset your typography or box
  model. Dark mode follows a `.dark` class on any ancestor (the usual shadcn convention).
- **The bundle is server-safe.** `import 'udi-yac'` evaluates without a DOM, so a route
  file that imports it does not break SSR. Rendering `<UDIChat>` still requires a
  browser — mount it client-side.
- **`react` and `react-dom` are the only runtime dependencies.** Everything else,
  `udi-toolkit` included, is bundled into the published file. Types are bundled too:
  import `UDIPalette` from `udi-yac`, not from `udi-toolkit`.

### Config Props

| Prop                    | Type                      | Description                                                                                                                                                                                                                                      |
| ----------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `apiBaseUrl`            | `string`                  | Base URL for the UDIAgent API. Absolute (`https://agent.example.org`) or a same-origin path (`/api/yac`).                                                                                                                                        |
| `remotePackage`         | `string?`                 | Server-side data package name. Schema/domains come from `GET /v1/yac/metadata` and queries from `POST /v1/yac/query`; no CSVs load in the browser and cross-filtering becomes commit-on-mouse-up. Takes precedence over both data-package props. |
| `dataPackagePath`       | `string?`                 | URL/path to `datapackage_udi.json`. Ignored when `dataPackage` is provided.                                                                                                                                                                      |
| `dataPackage`           | `DataPackage?`            | Provide a data package object directly instead of fetching from a URL. Takes precedence over `dataPackagePath`.                                                                                                                                  |
| `dataFieldDomains`      | `DataFieldDomain[]?`      | Pre-computed field domains. Skips CSV loading for domain computation when provided with `dataPackage`.                                                                                                                                           |
| `fetchOptions`          | `RequestInit?`            | Custom fetch options (headers, credentials, etc.) forwarded to all data-loading fetch calls.                                                                                                                                                     |
| `authToken`             | `string?`                 | JWT bearer token for API auth. Omit it when a backend proxy attaches the header instead; no `Authorization` header is then sent.                                                                                                                 |
| `requireApiKey`         | `boolean?`                | Show API key input before chatting                                                                                                                                                                                                               |
| `allowApiKey`           | `boolean?`                | `false` hides every API key input and never sends a key (or `model`). For servers that refuse caller keys, e.g. under `UDI_BEDROCK`. Overrides `requireApiKey`. Default `true`.                                                                  |
| `model`                 | `string?`                 | LLM model name override                                                                                                                                                                                                                          |
| `downloadActions`       | `DownloadAction[]?`       | Extra items appended to the downloads in the Share menu. See [Custom download actions](#custom-download-actions).                                                                                                                                |
| `downloadButtonLabel`   | `string?`                 | Override the downloads' heading in the Share menu. Defaults to `Download Data`.                                                                                                                                                                  |
| `entityIcons`           | `EntityIconMap?`          | Icon overrides for entity count chips. See [Custom entity icons](#custom-entity-icons).                                                                                                                                                          |
| `mascot`                | `ReactNode \| null?`      | Replace or hide the welcome mascot. See [Custom mascot](#custom-mascot).                                                                                                                                                                         |
| `splashMessages`        | `readonly string[]?`      | Override or hide the randomised prompt above the mascot. See [Custom splash messages](#custom-splash-messages).                                                                                                                                  |
| `onEvent`               | `TrackerFn?`              | Analytics callback invoked on key user actions. See [Analytics events](#analytics-events).                                                                                                                                                       |
| `palette`               | `UDIPalette?`             | Default color palette for every chart and table. See [Custom color palette](#custom-color-palette).                                                                                                                                              |
| `recordUrl`             | `RecordUrlFn?`            | Link individual records (table rows, scatter points) to their own pages. See [Record links](#record-links).                                                                                                                                      |
| `fontScale`             | `number?`                 | Text size multiplier (1–2) for every chart, table and label. Overrides and hides the viewer's own Text size setting; omit it to leave text size to the viewer.                                                                                   |
| `readOnly`              | `boolean \| 'locked'?`    | Hide the chat pane and every editing control. `'locked'` removes the user's way back out. Followed on change. See [Read-only dashboard embed](#read-only-dashboard-embed).                                                                       |
| `onReadOnlyChange`      | `(readOnly) => void`      | Called when the user leaves read-only via Explore Data. See [Switching modes from the host](#switching-modes-from-the-host).                                                                                                                     |
| `refitOnReadOnlyChange` | `boolean?`                | Re-derive the dashboard's column count for its new width when read-only changes. Defaults to `true`. See [Switching modes from the host](#switching-modes-from-the-host).                                                                        |
| `initialSession`        | `unknown?`                | A session export to seed the dashboard and conversation with. See [Read-only dashboard embed](#read-only-dashboard-embed).                                                                                                                       |
| `savedSessionsKey`      | `string?`                 | Adds **Saved in browser…** to the dashboard's Share menu: save the current session by name, then load or delete it later. Stored in `localStorage` under this key, so use one key per data package.                                              |
| `filters`               | `UDIFilter[]?`            | Filters set by the embedding page. See [Filters from the host page](#filters-from-the-host-page).                                                                                                                                                |
| `onFiltersChange`       | `(filters) => void`       | Called with every filter in place whenever one changes. See [Filters from the host page](#filters-from-the-host-page).                                                                                                                           |
| `filterMode`            | `'separate' \| 'shared'?` | `'shared'` makes a host filter on one field that column's filter, which chat and chart clicks edit too. See [Filters from the host page](#filters-from-the-host-page).                                                                           |
| `cohort`                | `{ entity, fields? }?`    | The table whose filtered rows to report, and their key fields (default: its `primaryKey`). See [Reporting the filtered cohort](#reporting-the-filtered-cohort).                                                                                  |
| `onCohortChange`        | `(cohort) => void`        | Called with the key fields of every `cohort.entity` row all filters leave, or `null` while none reaches it. See [Reporting the filtered cohort](#reporting-the-filtered-cohort).                                                                 |
| `issueReporting`        | `boolean?`                | Let users report a problem to the development team: a Report an issue item in the Share menu, a button on the crash screen, and an offer from the agent. Needs LangFuse on the agent, which records reports via `POST /v1/yac/issue_report`.     |
| `plugins`               | `readonly UDIPlugin[]?`   | Views the agent may open, from plugin packages such as `udi-chronicle`. Pass a stable (module-level) array. See [Plugins](#plugins).                                                                                                             |
| `className`             | `string?`                 | CSS class for the root element                                                                                                                                                                                                                   |
| `style`                 | `CSSProperties?`          | Inline styles for the root element                                                                                                                                                                                                               |

### Read-only dashboard embed

To drop UDI into a host app as a **dashboard** rather than a chat, use `UDIDashboard` (or
`UDIChat` with `readOnly`). The chat pane, the dashboard's top bar and every editing control
disappear, leaving the dashboard the full width and height.

```tsx
import { UDIDashboard } from 'udi-yac';
import 'udi-yac/style.css';

<div className="h-screen">
  <UDIDashboard
    apiBaseUrl="/api/yac"
    dataPackagePath="./data/hubmap/datapackage.json"
    initialSession={savedSession}
  />
</div>;
```

**Read-only is a mode, not a lock.** A floating "Explore Data" button at the dashboard's
bottom right leaves read-only, at which point the full chat and every editing control appear. The
chat opens fresh: the conversation `initialSession` carried is hidden, though the model still has
it as context for the charts on the dashboard. If your users must not be able to chat at all,
pass `readOnly="locked"` to `UDIChat` instead: the button is dropped, leaving no way out.

#### Switching modes from the host

`readOnly` is followed on change, so a host can show the dashboard inline and read-only, then give
it a bigger stage — a modal, say — with the chat, and back again. Charts, filters, brushes, the
conversation and a draft in the chat input all carry over, as long as it stays the **same mounted
`UDIChat`**: restyle its container in place rather than rendering it somewhere else. A
portal-based dialog remounts it and starts over; tabs beside it should hide it with CSS, not
unmount it.

```tsx
const [expanded, setExpanded] = useState(false);

<div className={expanded ? 'fixed inset-6 z-50' : 'h-[800px]'}>
  <UDIChat
    {...config}
    initialSession={savedSession}
    readOnly={!expanded}
    onReadOnlyChange={(readOnly) => setExpanded(!readOnly)}
    refitOnReadOnlyChange={false}
  />
</div>;
```

`onReadOnlyChange` fires when the user presses Explore Data, not when the prop changes. Passing it
makes the mode controlled: the button no longer leaves read-only by itself, your state setter
does, by changing `readOnly` in the same update that restyles the container — so the chat appears
in the new space with no in-between frame, and you can animate the move (a view transition, say)
from the read-only view still on screen. The seeded transcript is hidden the first time the chat
opens only; later, the conversation is the user's.

By default the dashboard re-derives its column count for its new width on each switch. Pass
`refitOnReadOnlyChange={false}` to keep the count — the one `initialSession` asked for, say — and
let the cards stretch or narrow instead.

| Removed in read-only                                                           | Kept in read-only                       |
| ------------------------------------------------------------------------------ | --------------------------------------- |
| The chat pane and the data overview                                            | Brushing and cross-filtering            |
| Card drag, resize, rename, close, field tweak                                  | The filter chips, including clearing    |
| The display settings, the Share menu, and the footer's data sources and counts | The chart / table toggle and all-fields |
| The Filters section, while nothing is filtered                                 | The info tooltips                       |

Layout changes are not written to `localStorage` while read-only, since there are none to make.

#### Seeding the dashboard

With the chat hidden there is nothing to build a dashboard from, so a read-only embed almost
always wants `initialSession`. It takes the JSON that the dashboard's **Share → Export session**
action writes — build a dashboard in the app, export it, and ship that file with your host:

```tsx
import savedSession from './my-dashboard.json';

<UDIDashboard
  apiBaseUrl="/api/yac"
  dataPackagePath="/data/datapackage.json"
  initialSession={savedSession}
/>;
```

The prop is typed `unknown` so `JSON.parse(text)` can go straight in; it is validated against the
`SessionExport` shape and a malformed payload throws a descriptive error rather than leaving a
silently empty dashboard. It is applied once, after the data package finishes loading. `readOnly`
and `initialSession` are independent — seeding a normal, chat-enabled session works too.

To try the same thing in the standalone app without writing any code, point the two env vars at
an exported session — `VITE_UDI_READ_ONLY=locked` and
`VITE_UDI_INITIAL_SESSION=/data/pcx/sessions/demo.json` in `.env.local` (the pcx demo session,
synced from `sample-data/` and served from the site root; pair it with the pcx package). The app
fetches it at startup and hands it to `initialSession`.

### Filters from the host page

A host page can set filters and follow the ones in place, so controls outside the chat can drive it
and read the results it is narrowing to:

```tsx
const [filters, setFilters] = useState<UDIFilter[]>([
  { id: 'cohort', dataSourceKey: 'donors', type: 'point', selection: { sex: ['Female'] } },
]);

<UDIDashboard {...config} filters={filters} onFiltersChange={(all) => console.log(all)} />;
```

- **`filters`** entries are keyed by `id`. Each shows as a chip in the Filters bar and filters every
  chart, like a filter asked for in the chat; the user can adjust, clear or remove it there. An
  entry is applied again only when that entry changes, so re-rendering with the same array never
  undoes the user's edits. Dropping an entry deletes its filter. Filters are applied once the data
  package has loaded, and survive a conversation reset.
- **`onFiltersChange`** receives every filter in place — chat, chart, plugin and host filters, each tagged
  with its `origin` (`'chat' | 'chart' | 'plugin' | 'host'`). A filter whose values are empty (`[]`) has been
  cleared: its chip stays, reading "All", and it drops nothing. Removed filters are left out.
  Entries whose `origin` is `'chat'`, `'chart'` or `'plugin'` are ignored when passed back in `filters`, so the
  callback's output can be fed straight back.

A `point` filter's `selection` maps each field to the values to keep; an `interval` filter's maps
each field to `[min, max]`.

**Sharing columns with the chat.** By default a host filter is its own chip, read-only to the agent,
and applies on top of any chat or chart filter on the same column. Pass `filterMode="shared"` to
keep one filter per column instead: a host filter on a single field becomes that column's filter,
the same one the agent and chart clicks write. Whoever edits it last sets it, and
`onFiltersChange` reports it as `col:<entity>.<field>` with that editor's `origin`. A host can
then mirror chart clicks and chat requests into its own controls, matching on `dataSourceKey` and
field. Dropping a host entry removes the filter only while the host was its last editor. Filters
on several fields stay separate. Don't scope a filter to its own table: it is treated as
unscoped, since a plain filter already reaches every related table through its foreign keys.

### Dashboard tabs

The dashboard has tabs, each a session of its own: its own conversation, charts and filters.
Users switch tabs, open a blank one ("+"), duplicate one (its conversation and filters come
along), rename one (double-click) and close one. The agent can open a tab too, when asked to put
something in a new tab or side by side: the reply then lands in a copy of the tab it was asked
from, and that tab keeps a chip that leads there. In read-only, tabs can be switched but not
changed.

- **Host filters** apply to every tab: each tab's own filters add to them.
- **`onFiltersChange`** and **`onCohortChange`** report the tab on screen, and report again when
  the user switches tabs.
- **Session exports** carry every tab: the first at the top level, the rest under `tabs`
  (with `tabName` and `activeTab`). A single tab exports exactly as before tabs existed, and an
  older export opens as one tab.
- The two most recently used tabs stay mounted beside the one on screen, so switching back keeps
  each chart's and plugin's on-screen state; older tabs keep their session and redraw on return.

### Plugins

A plugin adds a view the agent can open: a separate package that declares the tools the agent may
call and the component to render. `udi-chronicle` (clinical patient timelines) is the first:

```tsx
import { chroniclePlugin } from 'udi-chronicle';
import 'udi-chronicle/style.css';

const PLUGINS = [chroniclePlugin]; // module level

<UDIChat {...config} plugins={PLUGINS} />;
```

The chat sends each plugin's tools to the agent (`pluginTools`); when the agent calls one, the
chat renders the plugin as a full-width card at the top of the dashboard it was asked from (or of
a new tab, when the agent opens one in the same reply). A plugin component (`UDIPluginProps`) receives:

- **`args`**: the call's arguments.
- **`cohorts`**: the subjects (`UDIPlugin.subject`, by primary key) the tab's filters keep, as one
  `all` cohort. For a tool declared with `split: true`, the agent may pass `split_by` (a column,
  and optionally a grouping of its values), and each group becomes a cohort, with the `filter`
  (`{entity, field, values}` or `{entity, field, range}`) that picks it, ready for `onFilter`.
  Recomputed when the filters change.
- **`query(spec)`**: every row of each subject the tab's filters keep, by entity name (matched
  ignoring case and `_` versus space). The filters are lifted to the subject, so a row-level filter
  such as "progression events" keeps those patients' other rows. A new function whenever `cohorts`
  change: read tables in an effect on it. In server-side data mode it asks for up to 50,000 rows
  per table (the agent grants up to the backend's `maxRowCap`) and rejects when a table has more,
  rather than return part of it; a table the package lacks rejects with a `MissingTableError`.
- **`palette`**: the chat's colors.
- **`filters`**: the tab's filters (`{entity, field, values}` or `{entity, field, range}`), so the
  view's controls can follow the tab. Each carries its `origin` (`chat`, `chart`, `plugin` or
  `host`). A host filter in the default `separate` mode is also `readOnly: true`: `onFilter` can't
  change or remove it, and it applies on top of the column's filter, so show it as fixed.
- **`onFilter(entity, field, keep)`**: set the tab's filter on a column, as a chart click does: it
  filters every chart, shows as a chip and a chat card, and narrows `cohorts`, the view's own
  included. Its origin is `plugin`, and the last write wins. `null` takes the column's filter off,
  whoever set it (one made in the chat stays as an empty "All" chip); it never touches a
  `readOnly` one.
- **`openCard(tool, args, title?)`**: open another card for one of the plugin's tools, chart-sized
  and right after this one, such as a detail card for something clicked in the view. The same tool
  and arguments again scroll to the open card. The card is saved with the session like any other.
  Absent when the chat is read-only. A tool declared with `agent: false` is never sent to the
  agent, for views only the plugin opens.
- **`setArgs(args)`**: replace the card's arguments, so a saved session reopens the view as the
  reader left it (a selection, say). The agent's call keeps the arguments it was made with.
- **`hidden`**: the card's tab is off screen. Recently used tabs stay mounted, hidden, so release
  what is costly to hold meanwhile, such as WebGL contexts.

Rules for a plugin package: render only scoped CSS (no resets, nothing on `:root`); take `react`
as a peer dependency; import `udi-yac` for types only; and never import `udi-toolkit` at runtime,
since the chat bundles its own copy and a plugin's would see none of the loaded tables.
`validateConfig` applies the agent's rules to each tool up front. A tool's description reaches the
model as trusted text, so vet the plugins you install as you would code.

### Reporting the filtered cohort

A host can follow which subjects the filters leave, to narrow its own lists to the same people.
Name the table and, if it has no `primaryKey`, the fields that identify its rows:

```tsx
<UDIChat
  {...config}
  cohort={{ entity: 'patient', fields: ['patient_id'] }}
  onCohortChange={(cohort) => setPatientIds(cohort?.keys.map((k) => k.patient_id) ?? null)}
/>
```

- Every filter counts: chat, chart and host, on any table that reaches `entity` (directly, or
  through a subject scope), exactly as a chart of `entity` would be filtered.
- `onCohortChange` gets `{ entity, keys }`, one object of key fields per row, once the filters have
  settled (300 ms after the last change, so a brush drag runs one query). It gets `null` while no
  filter reaches `entity`: everyone is in, and no list of every subject is sent.
- In server-side data mode the keys come back grouped, so the list is complete: it is not cut at
  the package's row cap.
- A filter on another table reaches `entity` through a single key column, as charts do.

### Data Source Configuration

There are three ways to provide data to `UDIChat`, from simplest to most flexible:

#### 1. Local data package file (default)

Point `dataPackagePath` to a `datapackage_udi.json` file. The JSON must contain a `udi:path` base path and `resources` with relative file paths. CSVs are loaded client-side via Arquero.

```tsx
<UDIChat
  apiBaseUrl="http://localhost:8007"
  dataPackagePath="./data/hubmap_2025-05-05/datapackage_udi.json"
/>
```

#### 2. Remote data sources

Data packages can reference remote URLs. Set `udi:path` to a remote base URL and keep resource `path` values as relative filenames. Arquero's `loadCSV` uses `fetch()` internally, so remote URLs work out of the box.

If the remote server requires authentication, pass `fetchOptions` with the necessary headers. These are forwarded to all `fetch()` calls — both the data package JSON fetch and CSV loading:

```tsx
<UDIChat
  apiBaseUrl="http://localhost:8007"
  dataPackagePath="https://portal.example.com/metadata/datapackage_udi.json"
  fetchOptions={{
    headers: { Authorization: 'Bearer <token>' },
    credentials: 'include',
  }}
/>
```

> **Note:** The remote server must send appropriate CORS headers (`Access-Control-Allow-Origin`) for browser-based fetching to work.

#### 3. Inline data package (no fetch)

Pass a `DataPackage` object directly via the `dataPackage` prop. This is useful when you build the schema programmatically or receive it from an API. CSVs are still loaded from the URLs in `udi:path` + `resource.path` for domain computation, unless you also provide `dataFieldDomains` to skip that step entirely.

```tsx
import type { DataPackage } from 'udi-yac';

const myDataPackage: DataPackage = {
  'udi:path': 'https://portal.hubmapconsortium.org/metadata/v0/',
  resources: [
    {
      name: 'donors',
      path: 'donors.tsv',
      'udi:row_count': 281,
      schema: {
        fields: [
          {
            name: 'age_value',
            description: 'The time elapsed since birth.',
            'udi:data_type': 'quantitative',
          },
          { name: 'sex', description: 'Biological sex of the donor.', 'udi:data_type': 'nominal' },
          // ... more fields
        ],
      },
    },
    // ... more resources
  ],
};

<UDIChat apiBaseUrl="http://localhost:8007" dataPackage={myDataPackage} />;
```

To skip CSV loading entirely (e.g. when you already have domain metadata), pass pre-computed domains:

```tsx
import type { DataFieldDomain } from 'udi-yac';

const myDomains: DataFieldDomain[] = [
  {
    entity: 'donors',
    field: 'age_value',
    type: 'interval',
    fieldDescription: 'The time elapsed since birth.',
    domain: { min: 1, max: 87 },
  },
  {
    entity: 'donors',
    field: 'sex',
    type: 'point',
    fieldDescription: 'Biological sex of the donor.',
    domain: { values: ['Male', 'Female'] },
  },
  // ...
];

<UDIChat
  apiBaseUrl="http://localhost:8007"
  dataPackage={myDataPackage}
  dataFieldDomains={myDomains}
/>;
```

See [`src/data/hubmapRemote.ts`](src/data/hubmapRemote.ts) for the canonical inline DataPackage example targeting the live HuBMAP Portal — this is also the default the standalone `App.tsx` uses.

## Features

### Chat Interface

- Natural language input with LLM-powered responses
- Tool call rendering: visualizations, filters, explanations, clarifications, rebuffs
- Example prompts dialog (fetched from backend `/v1/yac/examples`)
- Conversation reset, save/export as JSON
- API key input with localStorage persistence

### Visualization Dashboard

- Auto-pinned visualizations from assistant responses
- Interactive Vega-Lite charts via UDI Grammar spec → UDIVis (Vue CE)
- **Cross-chart filtering**: brush selections on one chart filter all others
- **Table view toggle**: switch between chart and raw data table
- **Field tweaking**: swap x/y/color encodings via dropdowns
- **Spec inspector**: view/copy JSON spec, open in UDI Grammar Editor (lz-string compressed URL)
- **Hover highlighting** across chat messages and dashboard cards
- **Chart toolbar**: controls appear on hover or focus (always on touch screens); sort, view toggle, field tweaks, the Split By row of a stratified chart, and a ⋯ menu with **Show message in chat** and **Close chart**
- **Memory bank**: restore recently closed visualizations, also from the chart's struck-through chat card, or with **Undo** on the _You closed …_ line the chat shows where the user closed it. Session exports keep where and when (`closed: {at, time}` on each `removedVisualizations` entry)

### Data Filtering

- **Interval filters**: range sliders for numeric fields
- **Point filters**: checkbox selection for categorical fields
- **Filters bar**: a chip per filter; each opens a popover with that filter's controls, **Clear
  all** (keep the filter, filter nothing — the chip reads "All") and **Remove filter** (drop the
  chip and strike through the filter's chat card, whose **Restore** brings it back cleared; the
  chat card has the same Remove filter). **Clear
  All** clears every filter. A chip is amber, with the agent's value struck through, once the
  user changes a filter the agent set; hovering a filter's chat item outlines its chip with a ↔
  badge.
- **Multi-select on charts**: hold a key over a chart and click bars, their axis labels, or its legend entries:
  - **Shift** picks a range: every category from the first click to the last, in axis or legend order.
  - **Ctrl** (**⌘** on macOS) toggles each click on its own.

  Nothing is applied (or queried) until the key is released or the pointer leaves the chart, when the picks become one filter.
  Picks are limited to the bars drawn; to add one the chart's own filter hides, clear the
  filter first.

- **Cross-entity filtering**: filters propagate across related entities via foreign keys
- **Null value filtering** toggle

### Data Management

- **Entity counts**: per-entity row counts with dynamic filtered counts, in the footer
- **Download**: filtered data as ZIP of CSVs, or manifest (hubmap_id extraction). In the Share menu; consumers can extend it with custom actions via the `downloadActions` prop — see [Custom download actions](#custom-download-actions).
- Data package loading with domain computation (Arquero)

### Custom download actions

Pass `downloadActions` on `UDIChatConfig` to append consumer-specific entries to the downloads in the Share menu. Each action's `onClick` receives a snapshot of the current filters and the per-source rows the built-in "Download Raw Data" would have used, so you can export to custom formats, post to an API, or route to another tool.

```tsx
import { UDIChat } from 'udi-yac';
import type { DownloadAction } from 'udi-yac';

const sendToWorkspaces: DownloadAction = {
  label: 'Open in Workspaces',
  disabled: (ctx) => ctx.rowsBySource.every((r) => r.rows.length === 0),
  onClick: async ({ rowsBySource, filters }) => {
    const ids = rowsBySource.flatMap(({ rows }) =>
      rows.map((r) => String(r['hubmap_id'] ?? '')).filter(Boolean),
    );
    await fetch('/api/workspaces', {
      method: 'POST',
      body: JSON.stringify({ ids, filters }),
    });
  },
};

<UDIChat apiBaseUrl="http://localhost:8007" downloadActions={[sendToWorkspaces]} />;
```

The `DownloadActionContext` passed to each callback contains:

| Field          | Type                                | Notes                                                              |
| -------------- | ----------------------------------- | ------------------------------------------------------------------ |
| `rowsBySource` | `{ source: string; rows: Row[] }[]` | Post-filter, post-brush rows — same data the built-in ZIP exports. |
| `filters`      | `DataSelections`                    | Active filter selections keyed by filter id.                       |
| `dataPackage`  | `DataPackage \| null`               | The loaded data package; null until first resolution completes.    |

Custom actions render after the two built-in items, separated by a divider.

### Custom entity icons

Pass `entityIcons` on `UDIChatConfig` to change the icon rendered on each entity count chip in the dashboard header. Keys are entity names exactly as they appear in the data package (`resources[].name`). Any component that accepts a `className` prop works — lucide-react icons are typical.

```tsx
import { UDIChat } from 'udi-yac';
import type { EntityIconMap } from 'udi-yac';
import { Dna, FlaskConical } from 'lucide-react';

const icons: EntityIconMap = {
  // Override the default icon for an existing entity:
  samples: FlaskConical,
  // Add an icon for a custom entity:
  sequencing_runs: Dna,
};

<UDIChat apiBaseUrl="http://localhost:8007" entityIcons={icons} />;
```

Consumer entries are merged on top of the built-in icons (`donors`, `samples`, `datasets`, …) — you only need to supply the names you want to override or add. Entities with no match fall back to a generic table icon.

### Custom color palette

Pass `palette` on `UDIChatConfig` to set the default colors used by every chart and table (dashboard cards, chat-message previews, and the memory bank). A spec-level per-encoding `range` still overrides the palette.

```tsx
import { UDIChat, type UDIPalette } from 'udi-yac';
import { interpolateViridis } from 'd3-scale-chromatic';

const palette: UDIPalette = {
  // Single default mark color.
  mark: '#0673b0',
  // Categorical colors (nominal scales). An array, or a named Vega scheme string.
  category: ['#1b9e77', '#d95f02', '#7570b3', '#e7298a', '#66a61e'],
  // Continuous color for numeric scales — a scheme name, a color array, or a
  // function `(t: number) => string` (t in [0, 1]).
  ramp: (t) => interpolateViridis(t),
};

<UDIChat apiBaseUrl="http://localhost:8007" palette={palette} />;
```

The `category`/`ordinal` fields accept a color array or a Vega scheme name. The `ramp` accepts a scheme name, a color array, or an interpolator function. Note: in the **table** renderer, function and array ramps are honored, while a bare scheme-name ramp falls back to the default (scheme names apply fully to Vega charts).

#### Chart chrome follows your theme automatically

Everything above colors the _data_. The surrounding chrome — plot background, axis lines, gridlines, tick labels, table text — is derived from the design tokens in effect on the chat root (`--foreground`, `--muted-foreground`, `--border`), and re-read whenever a `dark` class is toggled on any ancestor. So charts and tables follow light/dark mode, and follow your own token overrides, with no configuration.

Supply any of these to take over a channel; each one you set wins, and the rest stay theme-derived:

| Field        | Controls                                                      |
| ------------ | ------------------------------------------------------------- |
| `background` | Plot and table background. `'transparent'` inherits the card. |
| `axis`       | Axis domain lines and ticks.                                  |
| `grid`       | Gridlines, the plot frame, and table rules.                   |
| `text`       | Tick labels, axis and legend titles, table text.              |
| `mutedText`  | Empty cells and truncation notices.                           |

### Theme tokens

The chat's look comes from the YAC v2 design system, which it sets on its root element as the shadcn token names: `--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent` (each with its `-foreground`), `--destructive`, `--border` (surfaces), `--input` (control outlines), `--ring` and `--radius`. Every corner radius derives from `--radius` (controls use it as is, menu rows half, cards twice, panels three times). Override any of them on the root, inline or with `inherit` from an ancestor, to theme the chat; set `font-family` on the root to replace its typeface (Inter).

### Record links

Pass `recordUrl` to link individual records out to their own pages: a dataset, a donor, a patient. It is called with a row and its entity (the spec's first source) and returns that record's URL, or nothing for a row with no page.

```tsx
<UDIChat
  apiBaseUrl="http://localhost:8007"
  recordUrl={(record, entity) =>
    typeof record.uuid === 'string'
      ? `https://portal.hubmapconsortium.org/browse/${entity.replace(/s$/, '')}/${record.uuid}`
      : undefined
  }
/>
```

- **Tables** gain a leading ↗ column that opens the row's page in a new tab. A table of aggregates (counts by sex, say) has no record ids, so the function returns nothing and the column is left out.
- **Point marks** open their record on a plain click; the cursor turns to a pointer over them. A Shift, Ctrl or ⌘ click still picks, and clicking a point keeps an existing brush. Bars, lines and areas never link.
- The function sees the whole row, not just the columns on screen, so it can key on a column the table doesn't show.
- Only `http(s)` URLs are followed. A relative URL resolves against the host page.

Independently of `recordUrl`, a table cell whose value is an `http(s)` URL — a protocol DOI, say — is always shown as a link.

### Custom mascot

The empty-dashboard welcome splash renders a YAC mascot by default. Consumers can replace it or hide it via the `mascot` prop on `UDIChatConfig`:

| Value              | Result                                                                 |
| ------------------ | ---------------------------------------------------------------------- |
| `undefined` (omit) | Renders the built-in YAC mascot image.                                 |
| `null`             | Hides the mascot entirely. The speech-bubble prompt above still shows. |
| Any `ReactNode`    | Renders the provided node in place of the mascot image.                |

```tsx
import { UDIChat } from 'udi-yac';

// Replace with a custom image:
<UDIChat
  apiBaseUrl="http://localhost:8007"
  mascot={<img src="/my-mascot.svg" alt="" className="w-60 h-60 object-contain" />}
/>

// Hide entirely:
<UDIChat apiBaseUrl="http://localhost:8007" mascot={null} />
```

### Custom splash messages

One prompt is picked at random from a built-in pool (`"Ask me for a visualization!"`, `"What data would you like to explore?"`, etc.) and shown in the speech bubble above the mascot. Override via `splashMessages` on `UDIChatConfig`:

| Value              | Result                                                 |
| ------------------ | ------------------------------------------------------ |
| `undefined` (omit) | Random pick from the built-in defaults.                |
| Non-empty array    | Random pick from the provided strings exclusively.     |
| `[]`               | Hides the speech bubble entirely (mascot still shows). |

```tsx
<UDIChat
  apiBaseUrl="http://localhost:8007"
  splashMessages={[
    'Ask me about donors, samples, or datasets.',
    'Try “average age by sex”.',
  ]}
/>

// Hide the speech bubble:
<UDIChat apiBaseUrl="http://localhost:8007" splashMessages={[]} />
```

The selection is made once per `UDIChat` mount, so the message doesn't flicker between renders.

### Analytics events

Pass an `onEvent` callback on `UDIChatConfig` to receive events for key user actions. The signature —

```ts
type TrackerFn = (name: string, properties?: Record<string, unknown>) => void;
```

— matches the call shape of every major analytics tool, so it can usually be forwarded directly:

```tsx
import { UDIChat } from 'udi-yac';
import type { TrackerFn } from 'udi-yac';

// Google Analytics 4 (via gtag):
const track: TrackerFn = (name, props) => window.gtag?.('event', name, props);

// Segment / Amplitude / PostHog:
// const track: TrackerFn = (name, props) => window.analytics?.track(name, props);

<UDIChat apiBaseUrl="http://localhost:8007" onEvent={track} />;
```

Event names are stable, snake_case strings. **Properties carry metadata only — never raw message content or OpenAI key material.** If the callback throws, the error is swallowed so an analytics failure never breaks the chat.

**Correlation ids.** Every event carries a `sessionId` (minted once per `UDIChat` mount) so all events from one chat instance can be stitched together and two tabs can be told apart. A subset of events — the ones bound to a single send↔response round trip — also carries a shared `turnId`, making it trivial to match a `message_sent` to the `response_received`, `rebuff_received`, or `request_failed` it produced. A retry after entering an API key reuses the original `turnId` so the retry's response still pairs back to the originating send.

| Event                        | Fired when                                                                                      | Properties                                                                                                                                                                                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `message_sent`               | User submits a message through the chat input                                                   | `turnId: string`<br>`charCount: number` — length of the text, not the text itself<br>`conversationLength: number` — messages already in the conversation when this one was added<br>`hasUserApiKey: boolean` — whether the request will carry the user's key |
| `response_received`          | Server completes a `/v1/yac/completions` call (including rebuffs)                               | `turnId: string` — matches the originating `message_sent`<br>`durationMs: number`<br>`toolCallNames: string[]` — e.g. `["RenderVisualization", "FreeTextExplain"]`<br>`toolCallCount: number`<br>`hadUserKey: boolean`<br>`hasRebuff: boolean`               |
| `rebuff_received`            | The response contains a `Rebuff` tool_call                                                      | `turnId: string`<br>`reason?: string` — machine-readable discriminator; `"budget_exceeded"` for quota rebuffs, absent for ordinary rebuffs<br>`hadUserKey: boolean`                                                                                          |
| `request_failed`             | `/v1/yac/completions` throws (network error, HTTP !ok)                                          | `turnId: string`<br>`durationMs: number`<br>`hadUserKey: boolean`                                                                                                                                                                                            |
| `api_key_set`                | User submits a key through the `ApiKeyInput`                                                    | `inResponseToQuota: boolean` — true if a budget-exceeded rebuff had triggered the prompt (distinguishes first-time entry from quota-recovery entry)                                                                                                          |
| `api_key_cleared`            | User clears their stored key via the header icon                                                | _(none)_                                                                                                                                                                                                                                                     |
| `conversation_reset`         | User clicks the Reset button (clears messages, pinned viz, filters, memory bank)                | `conversationLength: number` — message count at the moment of reset                                                                                                                                                                                          |
| `read_only_exited`           | User leaves read-only mode with the Explore Data button                                         | _(none)_                                                                                                                                                                                                                                                     |
| `visualization_pinned`       | A new visualization is auto-pinned from an assistant response                                   | `hasTitle: boolean`<br>`toolCallIndex: number` — position within the assistant message's tool_calls                                                                                                                                                          |
| `visualization_closed`       | User clicks the × on a pinned visualization card                                                | `hasTitle: boolean`                                                                                                                                                                                                                                          |
| `download_raw_data`          | User clicks "Download Raw Data" in the Share menu                                               | `sources: number` — count of sources contributing rows<br>`rowsTotal: number`                                                                                                                                                                                |
| `download_manifest`          | User clicks "Download Manifest"                                                                 | `idsTotal: number` — count of `hubmap_id` values in the exported manifest                                                                                                                                                                                    |
| `download_<slug>`            | User clicks a custom `downloadActions` entry                                                    | `label: string` — the original menu label                                                                                                                                                                                                                    |
| `filter_range_changed`       | User commits a new range on a quantitative (interval) filter slider, including the reset button | `entity: string`<br>`field: string`<br>`isReset: boolean` — true when triggered by the reset button<br>`isFullRange: boolean` — true when the new range covers the full domain                                                                               |
| `filter_selection_changed`   | User toggles a checkbox or clicks "Clear all" on a categorical (point) filter                   | `entity: string`<br>`field: string`<br>`action: 'toggle' \| 'clear_all'`<br>`checked?: boolean` — present only when `action === 'toggle'`<br>`selectionCount: number` — count of selected values after the change (no values themselves)                     |
| `filter_entity_changed`      | User changes the target entity on a tweakable filter card                                       | `filterType: 'interval' \| 'point'`<br>`entity: string` — the newly selected entity<br>`field: string` — the field carried over to the new entity (may be empty)                                                                                             |
| `filter_field_changed`       | User changes the target field on a tweakable filter card                                        | `filterType: 'interval' \| 'point'`<br>`entity: string`<br>`field: string` — the newly selected field                                                                                                                                                        |
| `visualization_tweaked`      | User changes the field a `VizTweakComponent` dropdown controls                                  | `encoding: string` — the channel, or the template parameter for a re-bind<br>`kind: 'field' \| 'dimension' \| 'measure' \| 'binding'` — `binding` means the agent re-instantiated the template; the rest are local spec rewrites                             |
| `visualization_tweak_failed` | The agent refused a template re-bind (invalid binding, unknown template, transport failure)     | `encoding: string`<br>`kind: 'binding'`                                                                                                                                                                                                                      |
| `issue_report_opened`        | The Report an issue dialog opens (from the Share menu or an agent offer)                        | `source: 'menu' \| 'chat'`                                                                                                                                                                                                                                   |
| `issue_report_submitted`     | The agent accepts an issue report                                                               | `source: 'menu' \| 'chat'`<br>`hasContact: boolean`                                                                                                                                                                                                          |
| `issue_report_failed`        | Sending an issue report fails (network error, HTTP !ok — e.g. no LangFuse on the agent)         | `source: 'menu' \| 'chat'`                                                                                                                                                                                                                                   |

Every row in the table above also includes `sessionId: string`; it's omitted from the per-event cells to keep the table scannable.

**Custom download slug.** The suffix is derived from the action's `label`: a leading `"Download "` is stripped, the rest is lowercased and non-alphanumeric runs are replaced with `_`. So a `{ label: "Download All TSVs" }` action emits `download_all_tsvs`; `{ label: "Open in Workspaces" }` emits `download_open_in_workspaces`. The original label is always echoed back in `properties.label` so consumers can distinguish collisions.

**Properties you will _not_ see.** By design, the following never cross the tracker boundary: raw message text, tool_call `arguments`, OpenAI API keys, data rows, filter values. Only counts, booleans, tool-call names, ids, and short slug strings are emitted.

### Debug Mode (type `//admin` in chat)

- System prompts toggle (show/hide system messages)
- Conversation sidebar drawer (load saved session JSON files)
- Export test case for benchmarking
- Download data domains / data schema as JSON
- Save conversation export

## Project Structure

The codebase follows a [bulletproof-react](https://github.com/alan2207/bulletproof-react)-style layout. Module boundaries are enforced by [`eslint-plugin-project-structure`](https://www.npmjs.com/package/eslint-plugin-project-structure) (see [eslint.config.js](eslint.config.js)). For the reasoning behind the layout and a guide to working within it, see [CONTRIBUTING.md](CONTRIBUTING.md).

```
src/
  index.ts                          # Library entry: exports UDIChat + UDIChatConfig
  index.css                         # Global Tailwind base + custom CSS
  env.d.ts                          # Vite client types

  app/                              # Composition root (allowed to reach into any feature)
    main.tsx                        # Vite app bootstrap
    App.tsx                         # Standalone app entry (inline HuBMAP package)
    UDIChat.tsx                     # Root component (provider + layout)
    UDIChatConfig.ts                # UDIChatConfig type (extracted to break circular)
    UDIChatContext.tsx              # Provider + hooks wiring all Zustand stores
    ErrorBoundary.tsx               # React error boundary
    validateConfig.ts (+ .test.ts)  # Runtime validation for UDIChatConfig

  features/
    chat/
      index.ts                      # Public barrel — cross-feature consumers import only from here
      api/
        completions.ts              # POST /v1/yac/completions client + QueryConfig type
      components/
        ChatPanel.tsx               # Slim orchestrator (~85 lines)
        ChatHeaderBar.tsx           # All Chats breadcrumb, reset, overflow menu — owns debugMode
        DebugToggleSection.tsx      # System-prompt toggle — owns debugMode + messages
        ClosedVisualizationsPanel.tsx  # Recently-closed viz strip — owns memoryBank
        ChatInput.tsx               # Message input
        MessageList.tsx             # Message history with auto-scroll
        MessageBubble.tsx           # Single message + tool call tabs
        AllChats.tsx                # Every tab's chat; switch to one or open a new dashboard
        ApiKeyInput.tsx             # OpenAI API key input
      hooks/
        useChatApi.ts               # LLM API integration hook
        useExamplePrompts.ts        # /v1/yac/examples fetch
        useResetHandlers.ts         # Bundled "reset everything" action
        useDebugExports.ts          # Debug-mode export buttons (save / test case / data)
      stores/
        conversationStore.ts        # Chat messages, save/load/export

    dashboard/
      index.ts                      # Public barrel
      components/
        DashboardPanel.tsx          # The grey panel (filters, viz grid) and its footer (data sources, counts)
        TabStrip.tsx                # Dashboard tabs, display settings, Share menu
        ShareMenu.tsx               # Session, downloads, issue report
        DashboardCard.tsx           # Single pinned viz (chart, toolbar, tweak, spec)
        DataCounts.tsx              # Per-entity row counts (total + filtered)
        FilterToolbar.tsx           # Filter chips, each a popover of its controls
        FilterControls.tsx          # Filter widget by type + its chat card
        IntervalFilterComponent.tsx # Range slider
        PointFilterComponent.tsx    # Checkbox list
        VizTweakComponent.tsx       # Field encoding swap dropdowns
        VizTweakComponent.types.ts  # TweakableParam, LayerLike, MappingLike
        WelcomeSplash.tsx           # Empty dashboard placeholder
      stores/
        dashboardStore.ts           # Pinned vizzes, interactivity, expand/table/hover
        dataFiltersStore.ts         # Interval/point filter state, message sync
        selectionsStore.ts          # Cross-viz brush selection coordination
        memoryBankStore.ts          # Closed visualization restoration

    data-package/
      index.ts                      # Public barrel
      types.ts                      # Web Worker protocol types
      stores/
        dataPackageStore.ts         # Data schema, field domains, entity relationships
      utils/
        joinDataPath.ts             # Path joining for local + remote data URLs
        structuredTextParser.ts     # Template function evaluation for explanations
      workers/
        domainWorker.ts             # Off-main-thread domain computation

    tool-calls/
      index.ts                      # Public barrel
      types.ts                      # Args for each tool call type
      components/
        ToolCallRenderer.tsx        # Dispatches tool calls to renderers
        VisualizationCard.tsx       # UDIVis preview (chat) / pinned badge
        FilterComponent.tsx         # A FilterData tool call's chat item
        FreeTextExplain.tsx         # Markdown explanation with structured text
        RebuffNotice.tsx            # Rejection message
        ClarifyVariable.tsx         # Field disambiguation UI

  components/
    ui/                             # shadcn/ui primitives (badge, button, dialog, …)

  stores/
    globalStore.ts                  # Truly cross-feature state (debug mode)

  types/
    messages.ts                     # Message, ToolCall, FlatToolCall (cross-feature)
    dataPackage.ts                  # DataPackage, DataFieldDomain, etc. (cross-feature)

  lib/
    utils.ts                        # cn() helper (clsx + tailwind-merge)

  utils/
    specMutations.ts                # Pure UDI grammar helpers

  data/
    hubmapRemote.ts                 # Inline DataPackage targeting the live HuBMAP Portal API
```

### Module boundaries

The `project-structure/independent-modules` rule enforces these import boundaries:

| From                 | Can import                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `src/features/X/**`  | own family, **other features' `index.ts` only**, `src/{utils,types,lib,stores,components/ui}/**` |
| `src/app/**`         | any feature internal, all shared layers                                                          |
| `src/components/ui/` | sibling UI, `src/lib/`                                                                           |
| `src/utils/`         | `src/{utils,types,lib,stores}/`, feature barrels                                                 |
| `src/{types,lib}/`   | shared layers only                                                                               |
| `src/stores/`        | `src/{stores,types,lib}/`                                                                        |

Cross-feature imports must go through the feature's `index.ts` barrel — direct paths like `@/features/dashboard/stores/dataFiltersStore` from another feature will fail lint.

## API Integration

The app communicates with a UDIAgent backend:

| Endpoint               | Method | Purpose                           |
| ---------------------- | ------ | --------------------------------- |
| `/v1/yac/completions`  | POST   | Send messages, receive tool calls |
| `/v1/yac/examples`     | GET    | Fetch example prompts             |
| `/sessions/{filename}` | GET    | Load saved conversation files     |

Request body for completions:

```json
{
  "model": "...",
  "messages": [...],
  "dataSchema": "...",
  "dataDomains": "..."
}
```

## Relationship to udi-grammar

Visualizations are rendered by the `UDIVis` Vue Custom Element from the `udi-grammar` package, consumed via the published [`udi-toolkit`](https://www.npmjs.com/package/udi-toolkit) npm package. The React wrapper (`udi-toolkit/react`) bridges Vue CE props and events:

- **Props** (`spec`, `selections`): set via `useLayoutEffect` on the DOM element
- **Events** (`selection-change`, `data-ready`): listened via `addEventListener`, with Vue CE array-wrapping unwrapped
