# udi-vitessce

[Vitessce](https://vitessce.io) as a plugin for the [YAC](https://github.com/hms-dbmi/udi-yac)
chat (`udi-yac`). It adds one dashboard card with two parts:

- a list of the datasets the tab's filters keep;
- the selected dataset's Vitessce visualization beside the list.

It lives in the udi-yac monorepo as `packages/vitessce` and is published to npm as
`udi-vitessce`. It has no runtime dependency on the rest of YAC. Vitessce itself
is a dependency, loaded only when a card first shows a visualization.

## As a udi-yac plugin

```tsx
import { UDIChat } from 'udi-yac';
import { createVitesscePlugin, hubmapVitessce } from 'udi-vitessce';
import 'udi-yac/style.css';
import 'udi-vitessce/style.css';

// Module level: `plugins` wants a stable array.
const PLUGINS = [createVitesscePlugin(hubmapVitessce())];

<UDIChat apiBaseUrl="…" dataPackagePath="…/hubmap/datapackage.json" plugins={PLUGINS} />;
```

The agent opens the card with its `vitessce_datasets` tool. It can also name
the dataset to select first (`dataset_id`).

The card works like this:

- The list holds the rows of the `subject` table that the tab's filters keep,
  limited to those that `hasVisualization` accepts. A search box covers the
  `columns`.
- Selecting a dataset calls `fetchConfig` and shows the config it returns.
  The selection is saved with the session (the card's `dataset_id`).
  Vitessce's own view state is not saved.
- "filter to this dataset" sets the tab's filter on `idField` to that one
  dataset. A second click removes it.
- While the card's tab is hidden, the viewer unmounts and releases its WebGL
  contexts. The list and the selection stay.
- While more than one Vitessce view is open on the page, each one shows a
  warning that can be dismissed. A browser keeps about 16 WebGL contexts per
  page, and each view uses several.

### Other hosts

`hubmapVitessce(portalUrl?)` gives the options for HuBMAP's UDI data package:

| Option             | HuBMAP value                                        |
| ------------------ | --------------------------------------------------- |
| `subject`          | `datasets`                                          |
| `idField`          | `hubmap_id`                                         |
| `columns`          | `hubmap_id` and `dataset_type`                      |
| `hasVisualization` | the `has_visualization` column                      |
| `fetchConfig`      | the portal's `/browse/dataset/<uuid>.vitessce.json` |

Any other host passes its own options:

```ts
createVitesscePlugin({
  subject: 'datasets', // the table to list
  idField: 'dataset_id', // its key; the filter's column
  columns: ['dataset_id', 'assay'], // shown and searched (default: idField)
  hasVisualization: (row) => row.has_vis === true, // default: every row
  fetchConfig: async ({ id, row, signal }) => {
    const r = await fetch(`/configs/${id}.json`, { signal });
    return r.ok ? r.json() : null; // null: "has no visualization"
  },
});
```

`fetchConfig` runs in the browser and returns a
[Vitessce view config](https://vitessce.io/docs/view-config-json/), or `null`
when the dataset has none. If it throws, the card shows the error message.

## Development

From the repo root:

```bash
pnpm install
pnpm dev:vitessce   # dev harness on http://localhost:5185
```

The dev harness renders the card without the chat. It lists Vitessce's demo
dataset (data from `data-1.vitessce.io`) and a few HuBMAP datasets, whose
configs come from the HuBMAP portal. To use a local portal-ui instead, add
`?portal=http://localhost:5001`.

Checks, as CI runs them (`pnpm --filter udi-vitessce <script>`): `format:check`,
`lint`, `typecheck`, `test`, `build:lib`, then `test:css`.

## Styles

Every rule in `udi-vitessce/style.css` is scoped under `.udi-vitessce`, and
`test:css` fails the build if one is not. Vitessce adds its own styles when it
loads. They apply only to its own classes.
