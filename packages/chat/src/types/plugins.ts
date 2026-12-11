import type { ComponentType } from 'react';
import type { UDIPalette } from 'udi-toolkit/react';
import type { DataTransformation } from 'udi-toolkit';
import type { Row } from './dataPackage';

/**
 * A tool the agent may call to open a plugin's view. Declared by the plugin,
 * sent to the agent with each request, and returned to the chat unexecuted.
 */
export interface UDIPluginTool {
  /**
   * The name the model calls: letters, digits, `_` and `-`, starting with a
   * letter, at most 64 characters, unique across plugins and not a built-in
   * tool's. Convention: `<plugin>_<view>`, e.g. `chronicle_timeline`.
   */
  name: string;
  /** What the view shows, for the model (at most 1000 characters). */
  description: string;
  /**
   * JSON Schema (draft 2020-12) for the arguments, `type: "object"`. The agent
   * refuses `$id`, `pattern`, `patternProperties` and remote `$ref`s, and the
   * host-reserved `split_by` property.
   */
  parameters: Record<string, unknown>;
  /**
   * The view compares cohorts. The agent then adds a `split_by` argument
   * (`{entity, field, grouping?}`), and the chat resolves it into one
   * cohort per group before rendering, so the plugin never splits by itself.
   */
  split?: boolean;
  /**
   * `false`: never offered to the agent. The plugin opens the view itself,
   * through `openCard` (e.g. a detail card for something clicked in another
   * view), so its arguments may be ones the model couldn't know.
   */
  agent?: boolean;
}

/** One cohort a plugin view shows: the subject keys in one group. */
export interface UDIPluginCohort {
  /** Stable within one render: the group's label, or `all`. */
  id: string;
  label: string;
  /** The subject entity (`UDIPlugin.subject`). */
  entity: string;
  /** Primary-key values of the subjects in this cohort, as strings. */
  keys: string[];
  /**
   * For a `split_by` cohort, the filter that selects its group (pass it to
   * `onFilter` to narrow the tab to this cohort). Absent on `all`.
   */
  filter?: UDIPluginColumnFilter;
}

/** A query a plugin runs against the loaded data, by entity name. */
export interface UDIPluginQuery {
  /** Entity name(s), as in the data package's `resources[].name`. */
  source: string | string[];
  transformation?: DataTransformation[];
}

/** What a column filter keeps: a list of values, or an inclusive range. */
export type UDIPluginFilterValue = { values: string[] } | { range: [number, number] };

/** What one column is filtered to: what `onFilter` sets, and a cohort's `filter`. */
export type UDIPluginColumnFilter = { entity: string; field: string } & UDIPluginFilterValue;

/** One of the tab's filters, as a plugin reads it. */
export type UDIPluginFilter = UDIPluginColumnFilter & {
  /**
   * Who set it last: the agent (`chat`), a chart click or brush (`chart`), a
   * plugin view's `onFilter` (`plugin`), or the embedding page (`host`).
   */
  origin: 'chat' | 'chart' | 'plugin' | 'host';
  /**
   * The embedding page's own filter (its `filters` prop, `separate` mode):
   * `onFilter` can neither change nor remove it, and it applies on top of
   * whatever `onFilter` sets on the same column. Show it as fixed.
   */
  readOnly?: true;
};

/** What a plugin's component receives when the agent opens its view. */
export interface UDIPluginProps {
  /** Which of the plugin's tools was called. */
  tool: string;
  /** The call's arguments, `split_by` removed (it arrives as `cohorts`). */
  args: Record<string, unknown>;
  /**
   * The subjects the tab's filters keep: one cohort per `split_by` group, or
   * a single `all` cohort. Recomputed when the tab's filters change.
   */
  cohorts: UDIPluginCohort[];
  /**
   * Every row of each subject the tab's filters keep (the union of
   * `cohorts`): the filters are lifted to the subject, so a row-level filter
   * such as "progression events" keeps those patients' other rows, which a
   * timeline needs. A new function whenever `cohorts` change, so read your
   * tables in an effect on it. Against a server-side package it rejects when
   * a table has more rows for these subjects than the server returns at once
   * (50,000 unless the server's `maxRowCap` is lower), rather than return
   * part of it. Table names match ignoring case and `_` versus space; a table
   * the package lacks rejects with an error named `MissingTableError`.
   */
  query: (spec: UDIPluginQuery) => Promise<Row[]>;
  /** The chat's palette, for colors that match the charts. */
  palette: UDIPalette;
  /**
   * The tab's filters, all-inclusive ones left out, whoever set them: show
   * them in your controls, so those follow the tab when a filter changes
   * elsewhere. A column has at most one entry `onFilter` acts on, and may
   * also have `readOnly` ones from the embedding page.
   */
  filters: UDIPluginFilter[];
  /**
   * Set the tab's filter on one column, as a chart click does: it filters
   * every chart, shows as a chip and a chat card, and narrows `cohorts`
   * (yours too). The last write wins, whoever made the filter before. `null`
   * takes the column's filter off, whoever set it: one made in the chat stays
   * as an empty "All" chip, others go. It never touches a `readOnly` entry.
   * Table names match as in `query`; a column the package lacks is ignored.
   */
  onFilter: (entity: string, field: string, keep: UDIPluginFilterValue | null) => void;
  /**
   * Open another card for one of this plugin's tools, chart-sized, right
   * after this one, titled `title` (default: the plugin's label). Opening
   * the same tool and arguments again scrolls to the open card instead. It
   * lasts like any card: it is saved with the session and closed by the
   * reader. Absent when the chat is read-only.
   */
  openCard?: (tool: string, args: Record<string, unknown>, title?: string) => void;
  /**
   * Replace this card's arguments (`split_by` is kept), so a saved session
   * reopens the view as the reader left it: a selection, say. The new `args`
   * come back as the prop. The agent's call in the chat keeps the arguments it
   * was made with.
   */
  setArgs: (args: Record<string, unknown>) => void;
  /**
   * The card's tab is not on screen. A recently used tab stays mounted,
   * hidden, so switching back is instant: release what is costly to hold
   * meanwhile (WebGL contexts, say), and keep the rest.
   */
  hidden: boolean;
}

/**
 * A view a host adds to the chat. The agent opens it by calling one of its
 * `tools`; the chat renders `Component` as a full-width card at the top of the
 * dashboard the call was made from (in a new tab only when the agent opens one).
 *
 * Render only scoped CSS (no resets, nothing on `:root`): the component sits
 * inside the chat's own markup. Import `udi-yac` for types only, and never
 * `udi-toolkit` at runtime: the chat bundles its own copy, so a plugin's
 * would see none of the loaded tables. Read data through `query`.
 */
export interface UDIPlugin {
  /** Unique among the host's plugins. */
  id: string;
  /** Shown on the card and the chat's tool-call chip. */
  label: string;
  /** The entity whose rows cohorts list (its primary key fills `keys`). */
  subject: string;
  tools: UDIPluginTool[];
  Component: ComponentType<UDIPluginProps>;
}
