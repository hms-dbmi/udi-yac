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
}

/** A query a plugin runs against the loaded data, by entity name. */
export interface UDIPluginQuery {
  /** Entity name(s), as in the data package's `resources[].name`. */
  source: string | string[];
  transformation?: DataTransformation[];
}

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
   * Rows from the loaded tables, *without* the tab's filters — use `cohorts`
   * to know whom to show. Unfiltered on purpose: a row-level filter such as
   * "progression events" must not cut a timeline's other rows.
   */
  query: (spec: UDIPluginQuery) => Promise<Row[]>;
  /** The chat's palette, for colors that match the charts. */
  palette: UDIPalette;
}

/**
 * A view a host adds to the chat. The agent opens it by calling one of its
 * `tools`; the chat renders `Component` as a dashboard card or in a new tab.
 *
 * Render only scoped CSS (no resets, nothing on `:root`): the component sits
 * inside the chat's own markup. Import `udi-yac` for types only, and never
 * `udi-toolkit` at runtime: the chat bundles its own copy, so a plugin's
 * would see none of the loaded tables. Read data through `query`.
 */
export interface UDIPlugin {
  /** Unique among the host's plugins. */
  id: string;
  /** Shown on the card, the tab and the chat's tool-call chip. */
  label: string;
  /** `card`: a resizable card in the active tab. `tab`: a new tab of its own. */
  placement: 'card' | 'tab';
  /** The entity whose rows cohorts list (its primary key fills `keys`). */
  subject: string;
  tools: UDIPluginTool[];
  Component: ComponentType<UDIPluginProps>;
}
