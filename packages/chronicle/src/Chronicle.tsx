import { useMemo, useState } from 'react';
import { buildStoryline, formatDays, type ClinicalEvent, type PcxBundle } from './core';
import { SketchTimeline } from './components/SketchTimeline';
import { Inspector } from './components/Inspector';
import { Legend } from './components/Legend';
import { computeCohort } from './story/cohort';
import { deriveTrack, human } from './story/states';
import { buildCourseBands } from './story/courses';
import { MultiPatient } from './components/MultiPatient';
import { KaplanMeier } from './components/KaplanMeier';
import { buildProfiles, type AnchorId } from './story/multi';
import { cohortArms, type ChronicleCohort } from './story/arms';
import type { Endpoint } from './story/km';
import type { Selection } from './selection';
import {
  columnOf,
  isFilteredTo,
  toggleFilter,
  type ColumnFilter,
  type OnFilter,
} from './story/filters';

export type ChronicleView = 'single' | 'multi' | 'km';

export interface ChronicleProps {
  /** The parsed PCX tables (`parseTables` / `parseRows`). */
  bundle: PcxBundle;
  /**
   * Who to show. The patients are the union of the cohorts' keys; two or more
   * cohorts (other than one keyed `all`) are also compared as survival curves.
   * Omit to show everyone.
   */
  cohorts?: readonly ChronicleCohort[];
  /** What the cohorts are split by, for the survival view's caption. */
  cohortsLabel?: string;
  initialView?: ChronicleView;
  initialAnchor?: AnchorId;
  initialEndpoint?: Endpoint;
  initialPatientId?: string;
  /** The title and the "what the drawing assumes" footer. Default true. */
  chrome?: boolean;
  /** The host's filters, so the controls that set them show what is in place. */
  filters?: readonly ColumnFilter[];
  /**
   * Set a host filter (a udi-yac plugin's `onFilter`). Given, the patient
   * view can filter to its patient, the multi-patient diagnosis and cohort
   * pickers and pins filter the host, and each survival group can be picked.
   */
  onFilter?: OnFilter;
  /** Given, an event's panel offers to open it as its own card (a udi-yac plugin's `openCard`). */
  onOpenEvent?: (event: ClinicalEvent) => void;
}

/** Keep only the patients in `keys`. */
function restrict(bundle: PcxBundle, keys: Set<string>): PcxBundle {
  return {
    ...bundle,
    patients: new Map([...bundle.patients].filter(([id]) => keys.has(id))),
    eventsByPatient: new Map([...bundle.eventsByPatient].filter(([id]) => keys.has(id))),
  };
}

/**
 * Chronicle: one patient's course of disease on a real time axis, a cohort of
 * patients aligned on a clinical anchor, and their survival curves.
 */
export function Chronicle({
  bundle: allPatients,
  cohorts,
  cohortsLabel = 'cohorts',
  initialView = 'single',
  initialAnchor = 'first_progression',
  initialEndpoint,
  initialPatientId = '',
  chrome = true,
  filters = [],
  onFilter,
  onOpenEvent,
}: ChronicleProps) {
  const [patientId, setPatientId] = useState<string>(initialPatientId);
  const [selection, setSelection] = useState<Selection>(null);
  const [selectionFor, setSelectionFor] = useState<string>('');
  const [view, setView] = useState<ChronicleView>(initialView);
  const [anchor, setAnchor] = useState<AnchorId>(initialAnchor);

  const bundle = useMemo(
    () => (cohorts ? restrict(allPatients, new Set(cohorts.flatMap((c) => c.keys))) : allPatients),
    [allPatients, cohorts],
  );
  // A cohort keyed `all` (a host's unsplit cohort) says who is shown; the
  // others are also compared as survival curves.
  const arms = useMemo(() => cohortArms((cohorts ?? []).filter((c) => c.key !== 'all')), [cohorts]);

  const roster = useMemo(() => {
    return [...bundle.patients.values()]
      .map((p) => {
        const events = bundle.eventsByPatient.get(p.id) ?? [];
        return {
          id: p.id,
          n: events.length,
          breadth: new Set(events.map((e) => e.category)).size,
          p,
        };
      })
      .filter((r) => r.n > 0)
      .sort((a, b) => b.breadth - a.breadth || b.n - a.n || a.id.localeCompare(b.id));
  }, [bundle]);

  // the picked patient, or the top of the roster until one is picked (or when the pick drops off it)
  const activeId = roster.some((r) => r.id === patientId) ? patientId : (roster[0]?.id ?? '');

  const cohort = useMemo(() => computeCohort(bundle), [bundle]);

  // The columns Chronicle filters the host on, as this delivery names them.
  const columns = useMemo(
    () => ({
      patient:
        columnOf(allPatients, 'patientLevel', 'patientId') ??
        columnOf(allPatients, 'demographics', 'patientId'),
      diagnosis: columnOf(allPatients, 'demographics', 'diagnosisCohort'),
      dataCohort: columnOf(allPatients, 'demographics', 'dataCohort'),
    }),
    [allPatients],
  );
  const hostFilters = onFilter ? { filters, onFilter, columns } : undefined;

  const profiles = useMemo(() => buildProfiles(bundle), [bundle]);

  const story = useMemo(() => {
    const patient = bundle.patients.get(activeId);
    if (!patient) return null;
    return buildStoryline(patient, bundle.eventsByPatient.get(patient.id) ?? []);
  }, [bundle, activeId]);

  const track = useMemo(() => (story ? deriveTrack(story) : null), [story]);
  const bands = useMemo(
    () => (story && track ? buildCourseBands(story, track) : []),
    [story, track],
  );

  // a new patient starts with nothing selected
  if (selectionFor !== activeId) {
    setSelectionFor(activeId);
    setSelection(null);
  }

  if (!story || !track)
    return (
      <div className="udi-chronicle page">
        <p className="loading">no patients to show</p>
      </div>
    );

  const p = story.patient;
  const relapses = story.events.filter(
    (e) =>
      e.eventType === 'progression' ||
      e.eventType === 'recurrence' ||
      e.eventType === 'second_malignancy',
  ).length;
  const surgeries = story.events.filter((e) => e.eventType === 'surgery').length;
  const regimens = story.events.filter((e) => e.eventType === 'chemotherapy').length;
  const rt = story.events.filter((e) => e.eventType === 'radiation').length;
  const undated = story.events.filter((e) => e.time.startDay == null);

  const readout = [
    `diagnosed at ${formatDays(track.anchorDay)}`,
    `${surgeries} operation${surgeries === 1 ? '' : 's'}`,
    `${regimens} regimen${regimens === 1 ? '' : 's'}`,
    rt ? `${rt} radiation course${rt === 1 ? '' : 's'}` : null,
    `${relapses} relapse${relapses === 1 ? '' : 's'}`,
    `${bands.length} course${bands.length === 1 ? '' : 's'}`,
    ...track.measures.map((m) => `${m.label} ${human(m.days)}`),
  ]
    .filter(Boolean)
    .join('  ·  ');

  return (
    <div className="udi-chronicle page">
      <header>
        {chrome && (
          <>
            <h1>Chronicle</h1>
            <span className="tag">sketch</span>
          </>
        )}
        <nav className="viewswitch" role="tablist" aria-label="view">
          <button
            role="tab"
            aria-selected={view === 'single'}
            className={view === 'single' ? 'on' : ''}
            onClick={() => setView('single')}
          >
            single patient
          </button>
          <button
            role="tab"
            aria-selected={view === 'multi'}
            className={view === 'multi' ? 'on' : ''}
            onClick={() => setView('multi')}
          >
            multi patient
          </button>
          <button
            role="tab"
            aria-selected={view === 'km'}
            className={view === 'km' ? 'on' : ''}
            onClick={() => setView('km')}
          >
            survival
          </button>
        </nav>
      </header>

      <section className="who">
        <div>
          <span className="pid">{p.id}</span>
          <span className="dx">
            {p.integratedDiagnosis ?? p.diagnosisCohort ?? 'diagnosis not reported'}
          </span>
          <span className="meta">
            {[p.sex, p.birthYear ? `b. ${p.birthYear}` : null, p.organization, p.tumorLocations]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </div>
        {hostFilters && columns.patient && (
          <button
            className="link"
            onClick={() =>
              toggleFilter(filters, hostFilters.onFilter, { ...columns.patient!, values: [p.id] })
            }
          >
            {isFilteredTo(filters, { ...columns.patient, values: [p.id] })
              ? 'stop filtering to this patient'
              : 'filter to this patient'}
          </button>
        )}
        <label className="picker">
          another patient
          <select value={activeId} onChange={(e) => setPatientId(e.target.value)}>
            {roster.slice(0, 400).map((r) => (
              <option key={r.id} value={r.id}>
                {r.id} — {r.n} events
              </option>
            ))}
          </select>
        </label>
      </section>

      {view === 'km' ? (
        <KaplanMeier
          profiles={profiles}
          arms={arms}
          armsLabel={cohortsLabel}
          initialEndpoint={initialEndpoint}
          focalId={p.id}
          onFocus={setPatientId}
          onAnchor={setAnchor}
          onOpenSingle={() => setView('single')}
          hostFilters={hostFilters}
        />
      ) : view === 'multi' ? (
        <MultiPatient
          profiles={profiles}
          focalId={p.id}
          onFocus={setPatientId}
          anchor={anchor}
          onAnchor={setAnchor}
          onOpenSingle={() => setView('single')}
          onOpenPatient={(id) => {
            setPatientId(id);
            setView('single');
          }}
          hostFilters={hostFilters}
        />
      ) : (
        <>
          <p className="readout">{readout}</p>

          <div className="sheet">
            <SketchTimeline
              story={story}
              track={track}
              bands={bands}
              selection={selection}
              onSelect={setSelection}
            />
            <Legend />
          </div>

          <Inspector
            story={story}
            track={track}
            bands={bands}
            cohort={cohort}
            selection={selection}
            onOpenEvent={onOpenEvent}
          />
        </>
      )}

      {chrome && view === 'single' && (
        <footer>
          <div className="col">
            <div className="eyebrow">what the drawing assumes</div>
            <ul>
              <li>
                a course runs from one index event to the next; both edges are abstracted dates
              </li>
              {track.assumptions.length === 0 && (
                <li>nothing else beyond the recorded start and stop dates.</li>
              )}
              {track.assumptions.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
          <div className="col">
            <div className="eyebrow">not on the picture</div>
            <ul>
              {undated.length > 0 ? (
                undated.map((e) => (
                  <li key={e.id}>
                    <button
                      className="link"
                      onClick={() => setSelection({ kind: 'event', id: e.id })}
                    >
                      {e.label}
                    </button>{' '}
                    — no usable date (“{e.time.raw.start || 'empty'}”)
                  </li>
                ))
              ) : (
                <li>every abstracted row for this patient landed on the axis.</li>
              )}
              <li>
                imaging, pathology, specimens, labs, CSF, performance status, trial enrollment,
                clinical notes
              </li>
            </ul>
          </div>
          <div className="col">
            <div className="eyebrow">where it comes from</div>
            <ul>
              <li>
                {bundle.patients.size.toLocaleString()} patients across{' '}
                {Object.keys(bundle.health.rowCounts).length} tables; cohort reference values
                computed over {cohort.patientsScanned.toLocaleString()} of them.
              </li>
              <li>
                event spec, adapters, and course composition come from <code>src/core</code>
              </li>

              {bundle.health.unresolved.length > 0 && (
                <li>unresolved columns: {bundle.health.unresolved.join(', ')}</li>
              )}
            </ul>
          </div>
        </footer>
      )}
    </div>
  );
}
