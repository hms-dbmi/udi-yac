import { useEffect, useMemo, useState } from 'react';
import { Chronicle, type ChronicleView } from './Chronicle';
import { EventPanel } from './components/Inspector';
import { TABLES, buildStoryline, eventKey, parseRows, type PcxBundle } from './core';
import { computeCohort } from './story/cohort';
import { deriveTrack } from './story/states';
import { ANCHORS, type AnchorId } from './story/multi';
import type { Endpoint } from './story/km';
import type { ChronicleCohort } from './story/arms';
import type { ColumnFilter, HostFilter, OnFilter } from './story/filters';

/*
 * The udi-yac plugin. Typed structurally rather than imported from udi-yac, so
 * this package builds without the chat: a host passing `chroniclePlugin` to
 * `UDIChat`'s `plugins` is what checks the two agree.
 */

interface PluginCohort {
  id: string;
  label: string;
  entity: string;
  keys: string[];
  filter?: ColumnFilter;
}

interface PluginProps {
  tool: string;
  args: Record<string, unknown>;
  cohorts: PluginCohort[];
  query: (spec: { source: string | string[] }) => Promise<Record<string, unknown>[]>;
  palette: { category?: unknown };
  filters: HostFilter[];
  onFilter: OnFilter;
  openCard?: (tool: string, args: Record<string, unknown>, title?: string) => void;
}

const VIEWS: ChronicleView[] = ['single', 'multi', 'km'];

/** The tool the agent calls to open Chronicle. */
export const CHRONICLE_TOOL = {
  name: 'chronicle_timeline',
  description:
    "Clinical patient timelines for the current cohort of PCX patients: one patient's " +
    'course of disease (diagnosis, surgeries, chemotherapy, radiation, progressions, ' +
    'death) on a time axis; many patients aligned on a clinical anchor; and their ' +
    'overall or event-free survival curves with the patients behind each curve. Use it ' +
    "for questions about patients' treatment histories or courses of disease over time.",
  parameters: {
    type: 'object',
    properties: {
      view: {
        type: 'string',
        enum: VIEWS,
        description:
          "'single': one patient's timeline. 'multi': patients aligned on the anchor. " +
          "'km': survival curves.",
      },
      anchor: {
        type: 'string',
        enum: ANCHORS.map((a) => a.id),
        description: 'The clinical event patients are aligned on (time zero).',
      },
      endpoint: {
        type: 'string',
        enum: ['os', 'efs'],
        description: "Survival endpoint: 'os' overall, 'efs' event-free.",
      },
      patient_id: {
        type: 'string',
        description: 'Open on this patient (their research id), for the single view.',
      },
    },
    additionalProperties: false,
  },
  split: true,
};

/**
 * One event in its own card, opened from a timeline's event panel. Not for
 * the agent: it can't know an event's key.
 */
export const EVENT_TOOL = {
  name: 'chronicle_event',
  description: "One clinical event of one patient, opened from Chronicle's timeline.",
  parameters: {
    type: 'object',
    properties: {
      patient_id: { type: 'string', description: "The patient's research id." },
      event: { type: 'string', description: 'The event: its table and a hash of its row.' },
    },
    required: ['patient_id', 'event'],
    additionalProperties: false,
  },
  agent: false,
};

function pick<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return allowed.includes(value as T) ? (value as T) : undefined;
}

/**
 * The six PCX tables through the host's `query`. A table the package lacks is
 * reported as missing, not fatal. Any other failure (too many rows, say)
 * rejects: a timeline without those rows would be wrong.
 */
export function readTables(query: PluginProps['query']): Promise<PcxBundle> {
  const read = (entity: string) =>
    query({ source: entity }).catch((e: unknown) => {
      if (e instanceof Error && e.name === 'MissingTableError') return undefined;
      throw e;
    });
  return Promise.all(TABLES.map((spec) => read(spec.entity))).then((tables) =>
    parseRows(Object.fromEntries(TABLES.map((spec, i) => [spec.id, tables[i]]))),
  );
}

/** The six PCX tables through the host's `query`, read again when it changes. */
function useTables(query: PluginProps['query']) {
  const [bundle, setBundle] = useState<PcxBundle | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stale = false;
    readTables(query)
      .then((next) => {
        if (stale) return;
        setBundle(next);
        setError(null);
      })
      .catch((e: unknown) => !stale && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      stale = true;
    };
  }, [query]);
  return { bundle, error };
}

/** Reads the six PCX tables through the host, then renders Chronicle for its cohorts. */
function TimelineView({ args, cohorts, query, palette, filters, onFilter, openCard }: PluginProps) {
  const { bundle, error } = useTables(query);
  const colors = Array.isArray(palette.category) ? (palette.category as string[]) : [];
  const colorsKey = colors.join();
  const chronicleCohorts = useMemo<ChronicleCohort[]>(
    () =>
      cohorts.map((c, i) => ({
        key: c.id,
        label: c.label,
        keys: c.keys,
        ...(colors[i] ? { color: colors[i] } : {}),
        ...(c.filter ? { filter: c.filter } : {}),
      })),
    // Keyed by the colors' value: a palette object is often new each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cohorts, colorsKey],
  );

  if (error) return <p className="udi-chronicle">{error}</p>;
  if (!bundle) return <p className="udi-chronicle">reading the PCX tables…</p>;
  return (
    <Chronicle
      bundle={bundle}
      cohorts={chronicleCohorts}
      cohortsLabel={cohorts.map((c) => c.label).join(' vs ')}
      initialView={pick(args.view, VIEWS)}
      initialAnchor={pick(args.anchor, ANCHORS.map((a) => a.id) as AnchorId[])}
      initialEndpoint={pick<Endpoint>(args.endpoint, ['os', 'efs'])}
      initialPatientId={typeof args.patient_id === 'string' ? args.patient_id : undefined}
      chrome={false}
      filters={filters}
      onFilter={onFilter}
      onOpenEvent={
        openCard &&
        ((e) =>
          openCard(
            EVENT_TOOL.name,
            { patient_id: e.patientId, event: eventKey(e) },
            `${e.patientId} · ${e.label}`,
          ))
      }
    />
  );
}

/**
 * One event's panel, found again by its key in what the tab's filters keep: a
 * patient filtered out, or a row since changed, says so rather than show
 * something else.
 */
function EventCardView({ args, query }: PluginProps) {
  const { bundle, error } = useTables(query);
  const patientId = String(args.patient_id ?? '');
  const key = String(args.event ?? '');
  const found = useMemo(() => {
    const patient = bundle?.patients.get(patientId);
    if (!bundle || !patient) return null;
    const story = buildStoryline(patient, bundle.eventsByPatient.get(patientId) ?? []);
    const event = story.events.find((e) => eventKey(e) === key);
    return event && { story, event, track: deriveTrack(story), cohort: computeCohort(bundle) };
  }, [bundle, patientId, key]);

  if (error) return <p className="udi-chronicle">{error}</p>;
  if (!bundle) return <p className="udi-chronicle">reading the PCX tables…</p>;
  if (!found)
    return (
      <p className="udi-chronicle event-card">
        {bundle.patients.has(patientId)
          ? `This event is no longer in ${patientId}'s record.`
          : `${patientId} isn't among the patients this tab's filters keep.`}
      </p>
    );
  const p = found.story.patient;
  return (
    <div className="udi-chronicle event-card">
      <section className="who">
        <div>
          <span className="pid">{p.id}</span>
          <span className="dx">
            {p.integratedDiagnosis ?? p.diagnosisCohort ?? 'diagnosis not reported'}
          </span>
        </div>
      </section>
      <EventPanel event={found.event} track={found.track} cohort={found.cohort} />
    </div>
  );
}

function ChroniclePluginView(props: PluginProps) {
  return props.tool === EVENT_TOOL.name ? (
    <EventCardView {...props} />
  ) : (
    <TimelineView {...props} />
  );
}

/** Chronicle as a udi-yac plugin: pass it in `UDIChat`'s `plugins`. */
export const chroniclePlugin = {
  id: 'chronicle',
  label: 'Patient timelines',
  subject: 'Patient',
  tools: [CHRONICLE_TOOL, EVENT_TOOL],
  Component: ChroniclePluginView,
};
