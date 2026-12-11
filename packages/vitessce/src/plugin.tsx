import {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

/*
 * The udi-yac plugin. Typed structurally rather than imported from udi-yac, so
 * this package builds without the chat: a host passing the plugin to
 * `UDIChat`'s `plugins` is what checks the two agree.
 */

/** A table row, as the host's `query` returns it. */
export type Row = Record<string, unknown>;

/** A Vitessce view config (https://vitessce.io/docs/view-config-json/). */
export type VitessceConfig = Record<string, unknown>;

/**
 * Get one dataset's Vitessce config: `null` when it has none. `signal` aborts
 * when the reader picks another dataset first.
 */
export type FetchConfig = (input: {
  id: string;
  row: Row;
  signal: AbortSignal;
}) => Promise<VitessceConfig | null>;

export interface VitessceOptions {
  /** The data package's table of datasets, by entity name, e.g. `datasets`. */
  subject: string;
  /** Its primary-key column, e.g. `hubmap_id`. */
  idField: string;
  /** The columns the list shows and searches. Default: `idField` alone. */
  columns?: readonly string[];
  /** Which datasets have a visualization, so the list shows only those. Default: all. */
  hasVisualization?: (row: Row) => boolean;
  fetchConfig: FetchConfig;
  /** The card's title. Default: "Datasets in Vitessce". */
  label?: string;
}

interface Filter {
  entity: string;
  field: string;
  values?: string[];
  /** The page's own filter, which `onFilter` can't take off. */
  readOnly?: boolean;
}

interface PluginProps {
  args: Record<string, unknown>;
  query: (spec: { source: string }) => Promise<Row[]>;
  filters: Filter[];
  onFilter: (entity: string, field: string, keep: { values: string[] } | null) => void;
  setArgs?: (args: Record<string, unknown>) => void;
  hidden?: boolean;
}

// Loaded when a preview first opens, so a host pays for Vitessce on first use.
const Vitessce = lazy(() => import('vitessce').then((m) => ({ default: m.Vitessce })));

// ponytail: the first 200 matches, searched; virtualize if readers scroll past that
const LIST_CAP = 200;

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Vitessce views open on the page, for the WebGL warning. */
let openViewers = 0;
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function useOpenViewers(): number {
  useEffect(() => {
    openViewers += 1;
    listeners.forEach((l) => l());
    return () => {
      openViewers -= 1;
      listeners.forEach((l) => l());
    };
  }, []);
  return useSyncExternalStore(subscribe, () => openViewers);
}

/** Vitessce wants a height in pixels: its stage's, as the card resizes. */
function useHeight() {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setHeight(Math.floor(entry.contentRect.height)),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, height };
}

/** One Vitessce view, with a warning while others are open too. */
function Viewer({ config }: { config: VitessceConfig }) {
  const { ref, height } = useHeight();
  const open = useOpenViewers();
  const [dismissed, setDismissed] = useState(false);
  return (
    <>
      {open > 1 && !dismissed && (
        <div className="banner" role="status">
          <span>
            {open} Vitessce views are open. A browser runs about 16 WebGL contexts per page and each
            view takes several, so the oldest may go blank: close the ones you no longer need.
          </span>
          <button aria-label="Dismiss" onClick={() => setDismissed(true)}>
            ×
          </button>
        </div>
      )}
      <div className="stage" ref={ref}>
        <Suspense fallback={<p className="note">loading Vitessce…</p>}>
          {height > 0 && <Vitessce config={config} height={height} theme="light" />}
        </Suspense>
      </div>
    </>
  );
}

/** The selected dataset's config, fetched once per dataset; its viewer while on screen. */
function Preview({
  id,
  row,
  fetchConfig,
  hidden,
}: {
  id: string;
  row: Row;
  fetchConfig: FetchConfig;
  hidden: boolean;
}) {
  const [state, setState] = useState<{ config: VitessceConfig | null } | { error: string } | null>(
    null,
  );
  useEffect(() => {
    const controller = new AbortController();
    fetchConfig({ id, row, signal: controller.signal })
      .then((config) => setState({ config }))
      .catch((e: unknown) => !controller.signal.aborted && setState({ error: message(e) }));
    return () => controller.abort();
    // The same dataset's row comes back as a new object whenever the tab's
    // filters change; fetching again would reload the whole view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, fetchConfig]);

  if (!state) return <p className="note">fetching the visualization…</p>;
  if ('error' in state) return <p className="note">{state.error}</p>;
  if (!state.config) return <p className="note">{id} has no visualization.</p>;
  // A hidden tab stays mounted: its viewer lets go of its WebGL contexts.
  if (hidden) return null;
  return <Viewer config={state.config} />;
}

function DatasetsView({
  options,
  args,
  query,
  filters,
  onFilter,
  setArgs,
  hidden = false,
}: PluginProps & { options: VitessceOptions }) {
  const { subject, idField, hasVisualization, fetchConfig } = options;
  const columns = options.columns ?? [idField];
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(
    typeof args.dataset_id === 'string' ? args.dataset_id : null,
  );

  useEffect(() => {
    let stale = false;
    query({ source: subject })
      .then((next) => {
        if (stale) return;
        setRows(next);
        setError(null);
      })
      .catch((e: unknown) => !stale && setError(message(e)));
    return () => {
      stale = true;
    };
  }, [query, subject]);

  const listed = useMemo(
    () => (rows ?? []).filter((r) => hasVisualization?.(r) ?? true),
    [rows, hasVisualization],
  );
  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return listed;
    return listed.filter((r) =>
      columns.some((c) =>
        String(r[c] ?? '')
          .toLowerCase()
          .includes(q),
      ),
    );
    // `columns` is the host's, fixed for the plugin's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listed, search]);
  const row = selected === null ? undefined : listed.find((r) => String(r[idField]) === selected);
  const filtered = filters.some(
    (f) =>
      !f.readOnly &&
      f.entity === subject &&
      f.field === idField &&
      f.values?.length === 1 &&
      f.values[0] === selected,
  );

  const select = (id: string) => {
    setSelected(id);
    setArgs?.({ ...args, dataset_id: id });
  };

  let preview: ReactNode;
  if (error) preview = <p className="note">{error}</p>;
  else if (selected === null) preview = <p className="note">Pick a dataset to see it here.</p>;
  else if (!rows) preview = <p className="note">reading the datasets…</p>;
  else if (!row)
    preview = <p className="note">{selected} isn’t among the datasets this tab’s filters keep.</p>;
  else
    preview = (
      <Preview key={selected} id={selected} row={row} fetchConfig={fetchConfig} hidden={hidden} />
    );

  return (
    <div className="udi-vitessce">
      <aside className="list">
        <input
          type="search"
          aria-label={`Search ${subject}`}
          placeholder={`search ${listed.length.toLocaleString()} ${subject}`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <ul>
          {matches.slice(0, LIST_CAP).map((r) => {
            const id = String(r[idField]);
            return (
              <li key={id}>
                <button aria-pressed={id === selected} onClick={() => select(id)}>
                  {columns.map((c) => (
                    <span key={c}>{String(r[c] ?? '')}</span>
                  ))}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="note">
          {matches.length > LIST_CAP
            ? `${LIST_CAP} of ${matches.length.toLocaleString()}: search to narrow`
            : `${matches.length.toLocaleString()} of ${listed.length.toLocaleString()}`}
        </p>
      </aside>
      <section className="preview">
        {row && (
          <header>
            <span>{selected}</span>
            <button
              className="link"
              onClick={() => onFilter(subject, idField, filtered ? null : { values: [selected!] })}
            >
              {filtered ? 'stop filtering to this dataset' : 'filter to this dataset'}
            </button>
          </header>
        )}
        {preview}
      </section>
    </div>
  );
}

/**
 * Vitessce as a udi-yac plugin: one card listing the datasets the tab's
 * filters keep, with the selected one's visualization beside the list. The
 * host says which datasets have one and how to get it (`fetchConfig`).
 * Create it once, at module level: `plugins` wants a stable array.
 */
export function createVitesscePlugin(options: VitessceOptions) {
  const { subject, idField } = options;
  const Component = (props: PluginProps) => <DatasetsView {...props} options={options} />;
  return {
    id: 'vitessce',
    label: options.label ?? 'Datasets in Vitessce',
    subject,
    tools: [
      {
        name: 'vitessce_datasets',
        description:
          `Interactive Vitessce visualizations of the ${subject} the current filters keep: ` +
          "a list of them, and the selected one's visualization (spatial and microscopy " +
          'images, cell embeddings, heatmaps, genomic profiles). Use it when asked to see, ' +
          "view or visualize a dataset's data.",
        parameters: {
          type: 'object',
          properties: {
            dataset_id: {
              type: 'string',
              description: `Open with this one selected (its ${idField}).`,
            },
          },
          additionalProperties: false,
        },
      },
    ],
    Component,
  };
}
