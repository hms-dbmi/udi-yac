import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { stretchTransform, useSettled, useTimeZoom } from './useTimeZoom';
import rough from 'roughjs';
import type { EventType } from '../core';
import { DAYS_PER_YEAR } from '../core';
import { COURSE_STYLE } from '../story/courses';
import { INK, INK_SOFT, MARKER, PD, RT, SURG, TX, base, diamond, triangle } from '../rough/pen';
import { Legend } from './Legend';
import {
  filteredValue,
  isFilteredTo,
  lockedValue,
  toggleFilter,
  type HostFilters,
} from '../story/filters';
import {
  ANCHORS,
  METRICS,
  anchorLabel,
  buildRoster,
  formatMetric,
  metricDef,
  type AnchorId,
  type CohortFilter,
  type MetricId,
  type PatientProfile,
  type RosterRow,
  type SelectBy,
} from '../story/multi';

interface Props {
  profiles: PatientProfile[];
  focalId: string;
  onFocus: (id: string) => void;
  anchor: AnchorId;
  onAnchor: (a: AnchorId) => void;
  onOpenSingle: () => void;
  /** start the roster on this filter (e.g. one diagnosis subgroup) */
  initialFilter?: CohortFilter;
  /** keep the diagnosis filter fixed — the panel belongs to one subgroup */
  lockDiagnosis?: boolean;
  /** heading drawn above the panel */
  title?: string;
  /** colour swatch beside the title, matching a survival curve */
  titleColor?: string;
  /** reports the ids on screen, so a survival plot can mark them */
  onRoster?: (ids: string[]) => void;
  /** controlled time window (days from anchor), shared with a plot drawn above */
  xDomain?: [number, number];
  /** null = back to the owner's default window */
  onXDomain?: (d: [number, number] | null) => void;
  /** how far the shared window may pan/zoom out; 'fit' snaps to it */
  xExtent?: [number, number];
  /** stacked under a survival plot: no controls or captions, short rows, every patient in the profiles shown */
  compact?: boolean;
  /** initial sort metric */
  initialRankBy?: MetricId;
  /** initial number of rows besides the focal one (compact defaults to everyone) */
  initialK?: number;
  /** clicking a patient id opens that patient (e.g. in the single-patient view) */
  onOpenPatient?: (id: string) => void;
  /** the host's filters: the diagnosis and cohort pickers set them, and pins can */
  hostFilters?: HostFilters;
}

const GUTTER = 232;
const PAD_R = 104;
const ROW_H = 38;
const FOCAL_H = 72;
const AXIS_H = 48;
const TOP = 26;
const C_ROW_H = 22;
const C_TOP = 4;
const C_AXIS_H = 22;

type WindowId = 'p3m' | 'p6m' | 'p1y' | 'p2y' | 'p5y' | 'fit';
const WINDOWS: { id: WindowId; label: string; days: number | null }[] = [
  { id: 'p3m', label: '±3mo', days: 91 },
  { id: 'p6m', label: '±6mo', days: 183 },
  { id: 'p1y', label: '±1y', days: 365 },
  { id: 'p2y', label: '±2y', days: 730 },
  { id: 'p5y', label: '±5y', days: 1826 },
  { id: 'fit', label: 'fit', days: null },
];

const PROV_LABEL: Record<RosterRow['provenance'], string> = {
  focal: 'focal patient',
  spread: 'spread of cohort',
  neighbour: 'nearest on sort',
  pinned: 'pinned',
  'off-filter': 'pinned · off-filter',
  'no-anchor': 'pinned · no anchor event',
};

const POINT_COLOR: Partial<Record<EventType, string>> = {
  surgery: SURG,
  diagnosis: COURSE_STYLE.initial.color,
  progression: PD,
  recurrence: COURSE_STYLE.recurrence.color,
  second_malignancy: COURSE_STYLE.second.color,
};

function ticksFor(d0: number, d1: number): { day: number; label: string }[] {
  const years = (d1 - d0) / DAYS_PER_YEAR;
  const step =
    years <= 0.7
      ? 30.44
      : years <= 1.6
        ? 91.31
        : years <= 4
          ? 182.6
          : years <= 9
            ? DAYS_PER_YEAR
            : DAYS_PER_YEAR * 2;
  const out: { day: number; label: string }[] = [];
  const from = Math.ceil(d0 / step) * step;
  for (let d = from; d <= d1 + 1; d += step) {
    const absDays = Math.abs(d);
    const label =
      absDays < 1
        ? '0'
        : absDays < 45
          ? `${d > 0 ? '+' : '−'}${Math.round(absDays / 30.44)}mo`
          : absDays < DAYS_PER_YEAR * 1.5
            ? `${d > 0 ? '+' : '−'}${Math.round(absDays / 30.44)}mo`
            : `${d > 0 ? '+' : '−'}${(absDays / DAYS_PER_YEAR).toFixed(1)}y`;
    out.push({ day: d, label });
  }
  return out;
}

export function MultiPatient({
  profiles,
  focalId,
  onFocus,
  anchor,
  onAnchor,
  onOpenSingle,
  initialFilter,
  lockDiagnosis,
  title,
  titleColor,
  onRoster,
  xDomain,
  onXDomain,
  xExtent,
  compact,
  initialRankBy,
  initialK,
  onOpenPatient,
  hostFilters,
}: Props) {
  const [localFilter, setLocalFilter] = useState<CohortFilter>(
    initialFilter ?? { diagnosis: 'all', dataCohort: 'all' },
  );
  // With a host, a picker shows and sets the host's filter on its column; the
  // cohort narrows with it, as every chart does.
  const hostFilterList = hostFilters?.filters;
  const diagnosisColumn = hostFilters?.columns.diagnosis ?? null;
  const dataCohortColumn = hostFilters?.columns.dataCohort ?? null;
  const filter = useMemo<CohortFilter>(
    () => ({
      diagnosis: diagnosisColumn
        ? (filteredValue(hostFilterList ?? [], diagnosisColumn) ?? 'all')
        : localFilter.diagnosis,
      dataCohort: dataCohortColumn
        ? (filteredValue(hostFilterList ?? [], dataCohortColumn) ?? 'all')
        : localFilter.dataCohort,
    }),
    [hostFilterList, diagnosisColumn, dataCohortColumn, localFilter],
  );
  // The page's own filter on a picker's column fixes it: onFilter can't change it.
  const locked = {
    diagnosis: lockedValue(hostFilterList ?? [], diagnosisColumn),
    dataCohort: lockedValue(hostFilterList ?? [], dataCohortColumn),
  };
  const pick = (key: keyof CohortFilter, value: string) => {
    const column = key === 'diagnosis' ? diagnosisColumn : dataCohortColumn;
    if (hostFilters && column)
      hostFilters.onFilter(
        column.entity,
        column.field,
        value === 'all' ? null : { values: [value] },
      );
    else setLocalFilter((f) => ({ ...f, [key]: value }));
  };
  const [rankBy, setRankBy] = useState<MetricId>(initialRankBy ?? 'gap_after_anchor');
  const [selectBy, setSelectBy] = useState<SelectBy>('spread');
  const [k, setK] = useState(initialK ?? (compact ? Math.max(1, profiles.length - 1) : 4));
  const [pinned, setPinned] = useState<string[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [windowId, setWindowId] = useState<WindowId>(xDomain ? 'fit' : 'p1y');
  const [compare, setCompare] = useState(90);
  const [addId, setAddId] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState(focalId);
  const [viewRange, setViewRange] = useState<[number, number] | null>(null);

  const holder = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const roughLayerRef = useRef<SVGGElement | null>(null);
  const clipId = useId().replace(/:/g, '');
  const onFocusRef = useRef(onFocus);
  useLayoutEffect(() => {
    onFocusRef.current = onFocus;
  });
  const [width, setWidth] = useState(1100);
  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(760, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const diagnoses = useMemo(
    () => [...new Set(profiles.map((p) => p.diagnosisCohort).filter(Boolean))] as string[],
    [profiles],
  );
  const dataCohorts = useMemo(
    () => [...new Set(profiles.map((p) => p.dataCohort).filter(Boolean))] as string[],
    [profiles],
  );

  const roster = useMemo(
    () => buildRoster({ profiles, focalId, anchor, filter, rankBy, selectBy, k, pinned, removed }),
    [profiles, focalId, anchor, filter, rankBy, selectBy, k, pinned, removed],
  );

  // compact: one ordered stack, the focal row sorted in with the rest rather than pinned on top
  const rows = useMemo(() => {
    if (!compact) return roster.rows;
    return [...roster.rows].sort((a, b) => {
      const av = a.metrics[rankBy];
      const bv = b.metrics[rankBy];
      if (av == null) return bv == null ? a.profile.id.localeCompare(b.profile.id) : 1;
      if (bv == null) return -1;
      return av - bv || a.profile.id.localeCompare(b.profile.id);
    });
  }, [compact, roster.rows, rankBy]);
  // a new focal patient becomes the selected row
  const [selectedFor, setSelectedFor] = useState(focalId);
  if (selectedFor !== focalId) {
    setSelectedFor(focalId);
    setSelectedId(focalId);
  }
  const rosterKey = rows.map((r) => r.profile.id).join(',');
  useEffect(() => {
    onRoster?.(rosterKey ? rosterKey.split(',') : []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rosterKey]);

  // scale
  const extent = useMemo(() => {
    let lo = 0;
    let hi = 0;
    for (const r of rows) {
      if (r.anchorDay == null) continue;
      const a = r.anchorDay;
      lo = Math.min(lo, (r.profile.dxDay ?? a) - a);
      hi = Math.max(hi, r.profile.terminalDay - a);
    }
    return [Math.min(lo, -30), Math.max(hi, 30)] as [number, number];
  }, [rows]);

  const win = WINDOWS.find((w) => w.id === windowId) as (typeof WINDOWS)[number];
  const [d0, d1] = win.days == null ? extent : [-win.days, win.days];
  const plotW = Math.max(200, width - GUTTER - PAD_R);
  const view: [number, number] = xDomain ?? viewRange ?? [d0, d1];
  const ext: [number, number] = xExtent ?? extent;
  const setView = (r: [number, number] | null) => (onXDomain ? onXDomain(r) : setViewRange(r));
  const xOf = (day: number) => GUTTER + ((day - view[0]) / (view[1] - view[0] || 1)) * plotW;
  useTimeZoom({ svgRef, view, setView, extent: ext, plotX0: GUTTER, plotW });
  // the rough layer is drawn at `drawn` and stretched onto `view` until a gesture rests
  const drawn = useSettled(view);
  const xOfD = (day: number) => GUTTER + ((day - drawn[0]) / (drawn[1] - drawn[0] || 1)) * plotW;
  const clampX = (x: number) => Math.min(Math.max(x, GUTTER), GUTTER + plotW);
  const openOrFocus = (id: string) => {
    setSelectedId(id);
    if (onOpenPatient) onOpenPatient(id);
    else onFocus(id);
  };

  const top = compact ? C_TOP : TOP;
  const heights = rows.map((r) => (compact ? C_ROW_H : r.provenance === 'focal' ? FOCAL_H : ROW_H));
  const yOf = (i: number) => top + heights.slice(0, i).reduce((a, b) => a + b, 0);
  // an empty compact panel keeps one line for its "nobody has this anchor" note
  const stackH = heights.reduce((a, b) => a + b, 0) || (compact ? 18 : 0);
  const svgH = top + stackH + (compact ? C_AXIS_H : AXIS_H);

  /** vertical layout inside one row: course band, then chemo and RT spans */
  const geom = (focal: boolean) =>
    compact
      ? { bandDy: 3, bandH: 8, txDy: 13, rtDy: 17, spanH: 3.5, mark: 3.6 }
      : focal
        ? { bandDy: 10, bandH: 18, txDy: 36, rtDy: 48, spanH: 7, mark: 4.5 }
        : { bandDy: 6, bandH: 14, txDy: 23, rtDy: 30, spanH: 5.5, mark: 4.5 };

  const addPatient = () => {
    const id = addId.trim();
    if (!id) return;
    if (!profiles.some((p) => p.id === id)) {
      setAddError(`no patient ${id} in this drop`);
      return;
    }
    setAddError(null);
    setRemoved((r) => r.filter((x) => x !== id));
    setPinned((p) => (p.includes(id) ? p : [...p, id]));
    setAddId('');
  };

  const togglePin = (id: string) =>
    setPinned((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const drop = (id: string) => {
    setPinned((p) => p.filter((x) => x !== id));
    setRemoved((r) => (r.includes(id) ? r : [...r, id]));
  };

  const anchorDef = ANCHORS.find((a) => a.id === anchor);

  useLayoutEffect(() => {
    const layer = roughLayerRef.current;
    const svg = svgRef.current;
    if (!layer || !svg) return;
    while (layer.firstChild) layer.removeChild(layer.firstChild);
    const pen = rough.svg(svg);

    const selectedRow = rows.find((r) => r.profile.id === selectedId);
    if (selectedRow) {
      const selectedIdx = rows.findIndex((r) => r.profile.id === selectedId);
      const y = yOf(selectedIdx);
      const h = heights[selectedIdx] ?? ROW_H;
      layer.appendChild(
        pen.rectangle(
          GUTTER - 10,
          y - (compact ? 1 : 3),
          plotW + 20,
          h + (compact ? 2 : 6),
          base(`multi-row-select:${selectedRow.profile.id}`, {
            fill: 'rgba(29, 78, 216, 0.02)',
            stroke: MARKER,
            strokeWidth: 1.5,
            roughness: 1.6,
            bowing: 1.2,
          }),
        ),
      );
    }

    rows.forEach((r, i) => {
      const y = yOf(i);
      const p = r.profile;
      const a = r.anchorDay ?? r.profile.dxDay ?? 0;
      const rel = (day: number) => day - a;
      const g = geom(r.provenance === 'focal');
      const bandY = y + g.bandDy;
      const bandH = g.bandH;

      const rowGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      rowGroup.setAttribute('data-row-id', p.id);
      rowGroup.style.cursor = 'pointer';
      rowGroup.onclick = () => {
        setSelectedId(p.id);
        onFocusRef.current(p.id);
      };

      p.courses.forEach((c) => {
        const x0 = clampX(xOfD(rel(c.startDay)));
        const x1 = clampX(xOfD(rel(c.endDay)));
        const w = Math.max(1, x1 - x0);
        const st = COURSE_STYLE[c.kind];
        rowGroup.appendChild(
          pen.rectangle(
            x0,
            bandY,
            w,
            bandH,
            base(`rough-course:${p.id}:${c.id}`, {
              fill: st.color,
              fillStyle: st.fillStyle,
              hachureAngle: st.hachureAngle,
              hachureGap: st.hachureGap,
              stroke: st.color,
              strokeWidth: 1.1,
              roughness: 1.1,
            }),
          ),
        );
      });

      p.spans.forEach((s, si) => {
        const x0 = clampX(xOfD(rel(s.start)));
        const x1 = clampX(xOfD(rel(s.end)));
        const yy = y + (s.kind === 'radiation' ? g.rtDy : g.txDy);
        rowGroup.appendChild(
          pen.rectangle(
            x0,
            yy,
            Math.max(1.5, x1 - x0),
            g.spanH,
            base(`rough-span:${p.id}:${si}`, {
              fill: s.kind === 'radiation' ? RT : TX,
              fillStyle: s.kind === 'radiation' ? 'zigzag' : 'hachure',
              hachureAngle: s.kind === 'radiation' ? 60 : -41,
              hachureGap: 4,
              stroke: s.kind === 'radiation' ? RT : TX,
              strokeWidth: 1,
              roughness: 1.2,
            }),
          ),
        );
      });

      p.points.forEach((pt, pi) => {
        if (pt.type === 'death' || pt.type === 'last_contact') return;
        const x = xOfD(rel(pt.day));
        if (x < GUTTER || x > GUTTER + plotW) return;
        const col = POINT_COLOR[pt.type] ?? INK_SOFT;
        const cy = bandY + bandH / 2;
        if (pt.type === 'surgery') {
          rowGroup.appendChild(
            triangle(pen, x, cy, g.mark, `rough-point:${p.id}:${pi}`, {
              fill: col,
              stroke: '#fbfaf6',
              strokeWidth: 0.8,
              fillStyle: 'solid',
            }),
          );
        } else {
          rowGroup.appendChild(
            diamond(pen, x, cy, g.mark, `rough-point:${p.id}:${pi}`, {
              fill: col,
              stroke: '#fbfaf6',
              strokeWidth: 0.8,
              fillStyle: 'solid',
            }),
          );
        }
      });

      const terminalX = xOfD(rel(p.terminalDay));
      if (terminalX >= GUTTER && terminalX <= GUTTER + plotW) {
        if (p.terminalKind === 'death') {
          rowGroup.appendChild(
            pen.line(
              terminalX,
              bandY - 3,
              terminalX,
              bandY + bandH + 3,
              base(`rough-end:${p.id}`, { stroke: INK, strokeWidth: 2.4 }),
            ),
          );
        } else {
          rowGroup.appendChild(
            pen.line(
              terminalX,
              bandY + bandH / 2,
              terminalX + 10,
              bandY + bandH / 2,
              base(`rough-end:${p.id}`, { stroke: INK_SOFT, strokeWidth: 1.1 }),
            ),
          );
          rowGroup.appendChild(
            pen.line(
              terminalX + 10,
              bandY + bandH / 2 - 3.4,
              terminalX + 10,
              bandY + bandH / 2 + 3.4,
              base(`rough-end-arrow:${p.id}`, { stroke: INK_SOFT, strokeWidth: 1.1 }),
            ),
          );
        }
      }

      if (r.anchorDay != null) {
        rowGroup.appendChild(
          pen.circle(
            xOfD(0),
            bandY + bandH / 2,
            compact ? 2.8 : 3.6,
            base(`rough-anchor:${p.id}`, { fill: '#fbfaf6', stroke: PD, strokeWidth: 1.8 }),
          ),
        );
      }

      layer.appendChild(rowGroup);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, selectedId, drawn[0], drawn[1], plotW, width, compact]);

  return (
    <div className={compact ? 'mp mp-compact' : 'mp'} ref={holder}>
      {!compact && title && (
        <h2 className="mp-title">
          {titleColor && <span className="mp-swatch" style={{ background: titleColor }} />}
          {title}
        </h2>
      )}
      {!compact && (
        <>
          <div className="mp-controls">
            <label>
              anchor
              <select value={anchor} onChange={(e) => onAnchor(e.target.value as AnchorId)}>
                {ANCHORS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              sort &amp; nearest by
              <select value={rankBy} onChange={(e) => setRankBy(e.target.value as MetricId)}>
                {METRICS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              rows are
              <select value={selectBy} onChange={(e) => setSelectBy(e.target.value as SelectBy)}>
                <option value="spread">a spread across the cohort</option>
                <option value="nearest">nearest to this patient</option>
              </select>
            </label>
            <label>
              diagnosis
              <select
                value={locked.diagnosis ?? filter.diagnosis}
                disabled={lockDiagnosis || locked.diagnosis != null}
                onChange={(e) => pick('diagnosis', e.target.value)}
              >
                {locked.diagnosis != null ? (
                  <option value={locked.diagnosis}>{locked.diagnosis} · set by the page</option>
                ) : (
                  <>
                    <option value="all">all</option>
                    {diagnoses.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </label>
            <label>
              cohort
              <select
                value={locked.dataCohort ?? filter.dataCohort}
                disabled={locked.dataCohort != null}
                onChange={(e) => pick('dataCohort', e.target.value)}
              >
                {locked.dataCohort != null ? (
                  <option value={locked.dataCohort}>{locked.dataCohort} · set by the page</option>
                ) : (
                  <>
                    <option value="all">all</option>
                    {dataCohorts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </label>
            <label>
              rows
              <input
                type="number"
                min={1}
                max={4}
                value={k}
                onChange={(e) => setK(Math.max(1, Math.min(4, Number(e.target.value) || 1)))}
              />
            </label>
            <span className="mp-range">
              {WINDOWS.map((w) => (
                <button
                  key={w.id}
                  className={
                    (
                      xDomain
                        ? w.days == null
                          ? Math.abs(xDomain[0] - ext[0]) < 1 && Math.abs(xDomain[1] - ext[1]) < 1
                          : xDomain[0] === -w.days && xDomain[1] === w.days
                        : w.id === windowId
                    )
                      ? 'on'
                      : ''
                  }
                  onClick={() => {
                    setWindowId(w.id);
                    if (onXDomain) onXDomain(w.days == null ? ext : [-w.days, w.days]);
                    else setViewRange(null);
                  }}
                >
                  {w.label}
                </button>
              ))}
            </span>
            <label>
              compare ±
              <select value={compare} onChange={(e) => setCompare(Number(e.target.value))}>
                {[30, 90, 180, 365].map((d) => (
                  <option key={d} value={d}>
                    {d}d
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mp-roster">
            <span className="eyebrow">roster</span>
            <span>
              showing <b>{rows.length}</b> · <b>{roster.eligible.toLocaleString()}</b> of{' '}
              {roster.matching.toLocaleString()} matching patients have a{' '}
              <em>{anchorLabel(anchor)}</em> to line up on
            </span>
            <span>
              {metricDef(rankBy).label}: median <b>{formatMetric(rankBy, roster.stats.median)}</b>{' '}
              (IQR {formatMetric(rankBy, roster.stats.p25)}–{formatMetric(rankBy, roster.stats.p75)}
              ) over <b>{roster.stats.n}</b>
              {roster.stats.missing > 0 && (
                <>
                  , none recorded for <b>{roster.stats.missing}</b>
                </>
              )}
            </span>
            <span className="mp-add">
              <input
                value={addId}
                placeholder="add by research_id"
                onChange={(e) => setAddId(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addPatient()}
              />
              <button onClick={addPatient}>add</button>
            </span>
            {hostFilters?.columns.patient && pinned.length > 0 && (
              <button
                className="link"
                onClick={() =>
                  toggleFilter(hostFilters.filters, hostFilters.onFilter, {
                    ...hostFilters.columns.patient!,
                    values: pinned,
                  })
                }
              >
                {isFilteredTo(hostFilters.filters, {
                  ...hostFilters.columns.patient,
                  values: pinned,
                })
                  ? 'stop filtering to the pinned patients'
                  : `filter to the ${pinned.length} pinned`}
              </button>
            )}
            {removed.length > 0 && (
              <button className="link" onClick={() => setRemoved([])}>
                restore {removed.length} removed
              </button>
            )}
            {addError && <span className="mp-err">{addError}</span>}
          </div>

          <p className="mp-question">
            Click any row to make it the focal patient; the shared timeline is zoomable with the
            mouse wheel and pannable by dragging the plot.
          </p>
          {anchorDef && <p className="mp-question">{anchorDef.question}</p>}
          {roster.focalMissingAnchor && (
            <p className="mp-warn">
              {focalId} has no {anchorLabel(anchor)} in the record, so it cannot be aligned on this
              anchor — its row is drawn on the diagnosis axis and marked.
            </p>
          )}
        </>
      )}

      <svg ref={svgRef} className="mp-svg" width={width} height={svgH} role="img">
        <defs>
          <clipPath id={clipId}>
            <rect x={GUTTER - 12} y={0} width={plotW + 24} height={svgH} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <g
            ref={roughLayerRef}
            className="zoom-layer"
            transform={stretchTransform(drawn, view, GUTTER, plotW)}
          />
        </g>

        {rows.map((r, i) => {
          const y = yOf(i);
          const h = heights[i];
          const focal = r.provenance === 'focal';
          const p = r.profile;

          if (compact) {
            const sel = p.id === selectedId;
            return (
              <g key={p.id}>
                <text
                  x={14}
                  y={y + 11}
                  fontSize={10.5}
                  fontWeight={sel ? 700 : 500}
                  fill={sel ? MARKER : INK}
                  className="mp-id"
                  onClick={() => openOrFocus(p.id)}
                >
                  <title>{onOpenPatient ? `open ${p.id} in the single-patient view` : p.id}</title>
                  {p.id}
                </text>
                <text x={GUTTER - 14} y={y + 11} fontSize={9.5} fill={INK_SOFT} textAnchor="end">
                  {p.counts.surgeries}S · {p.counts.regimens}R · {p.counts.radiations}RT ·{' '}
                  {p.counts.relapses} rel
                </text>
              </g>
            );
          }
          return (
            <g key={p.id}>
              {(r.provenance === 'off-filter' || r.provenance === 'no-anchor') && (
                <rect
                  x={4}
                  y={y + 1}
                  width={width - 8}
                  height={h - 2}
                  fill={PD}
                  opacity={0.035}
                  stroke={PD}
                  strokeOpacity={0.35}
                  strokeDasharray="4 3"
                />
              )}
              {focal && (
                <rect x={4} y={y + 1} width={width - 8} height={h - 2} fill={INK} opacity={0.035} />
              )}

              {/* gutter */}
              <text
                x={30}
                y={y + (focal ? 20 : 17)}
                fontSize={focal ? 13 : 12}
                fontWeight={focal ? 700 : 600}
                fill={INK}
                className="mp-id"
                onClick={() => openOrFocus(p.id)}
              >
                {onOpenPatient && <title>{`open ${p.id} in the single-patient view`}</title>}
                {p.id}
              </text>
              <text x={30} y={y + (focal ? 34 : 29)} fontSize={9.5} fill={INK_SOFT}>
                {p.counts.surgeries} surg · {p.counts.regimens} reg ·{' '}
                {p.counts.radiations ? `${p.counts.radiations} RT` : 'no RT'} · {p.counts.relapses}{' '}
                rel
              </text>
              <text
                x={GUTTER - 14}
                y={y + (focal ? 20 : 17)}
                fontSize={11.5}
                fill={INK}
                textAnchor="end"
              >
                {r.metrics[rankBy] == null
                  ? 'none recorded'
                  : formatMetric(rankBy, r.metrics[rankBy])}
                {r.centile != null && (
                  <tspan fill={INK_SOFT} fontSize={9}>{`  ${r.centile}c`}</tspan>
                )}
              </text>
              <text
                x={GUTTER - 14}
                y={y + (focal ? 34 : 29)}
                fontSize={9}
                fill={
                  r.provenance === 'pinned' ||
                  r.provenance === 'off-filter' ||
                  r.provenance === 'no-anchor'
                    ? PD
                    : INK_SOFT
                }
                textAnchor="end"
              >
                {PROV_LABEL[r.provenance]}
              </text>
              <g className="mp-rowbtns">
                <text
                  x={10}
                  y={y + (focal ? 20 : 17)}
                  fontSize={11}
                  fill={pinned.includes(p.id) ? PD : INK_SOFT}
                  onClick={() => togglePin(p.id)}
                >
                  {pinned.includes(p.id) ? '◆' : '◇'}
                </text>
                {!focal && (
                  <text
                    x={10}
                    y={y + (focal ? 34 : 29)}
                    fontSize={10}
                    fill={INK_SOFT}
                    onClick={() => drop(p.id)}
                  >
                    ✕
                  </text>
                )}
              </g>
            </g>
          );
        })}

        {compact && rows.length === 0 && (
          <text x={Math.max(GUTTER, xOf(0)) + 8} y={top + 12} fontSize={10.5} fill={INK_SOFT}>
            no patient here has a {anchorLabel(anchor)} on record
          </text>
        )}

        {/* the anchor line */}
        <line
          x1={xOf(0)}
          x2={xOf(0)}
          y1={top - (compact ? 2 : 8)}
          y2={top + stackH + (compact ? 2 : 6)}
          stroke={PD}
          strokeWidth={compact ? 1.2 : 1.8}
        />

        {/* axis */}
        <line
          x1={GUTTER}
          x2={GUTTER + plotW}
          y1={top + stackH + (compact ? 3 : 14)}
          y2={top + stackH + (compact ? 3 : 14)}
          stroke={INK_SOFT}
        />
        {ticksFor(view[0], view[1])
          .filter((t) => xOf(t.day) >= GUTTER - 0.5 && xOf(t.day) <= GUTTER + plotW + 0.5)
          .map((t) => (
            <g key={t.day}>
              <line
                x1={xOf(t.day)}
                x2={xOf(t.day)}
                y1={top + stackH + (compact ? 3 : 14)}
                y2={top + stackH + (compact ? 6 : 18)}
                stroke={INK_SOFT}
              />
              <text
                x={xOf(t.day)}
                y={top + stackH + (compact ? 16 : 30)}
                fontSize={10}
                fill={Math.abs(t.day) < 1 ? PD : INK_SOFT}
                textAnchor="middle"
                fontWeight={Math.abs(t.day) < 1 ? 700 : 400}
              >
                {t.label}
              </text>
            </g>
          ))}
        {!compact && (
          <text x={GUTTER} y={TOP + stackH + 44} fontSize={9.5} fill={INK_SOFT}>
            time from {anchorLabel(anchor)} in days; each row is translated so its own{' '}
            {anchorLabel(anchor)} sits on the line
          </text>
        )}
      </svg>

      {!compact && (
        <>
          <div className="mp-legend-exact">
            <Legend />
            <button className="link" onClick={onOpenSingle}>
              open {focalId} in the single-patient view →
            </button>
          </div>

          <p className="mp-note">
            row has the same composition as the single-patient view (drawn shorter); rows stop where
            the record stops; arrow means child was alive at last contact
          </p>
        </>
      )}
    </div>
  );
}
