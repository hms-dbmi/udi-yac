import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import rough from 'roughjs';
import { DAYS_PER_YEAR } from '../core';
import { INK, INK_SOFT, MARKER, PD, base } from '../rough/pen';
import { human } from '../story/states';
import {
  ANCHORS,
  anchorLabel,
  buildRoster,
  type AnchorId,
  type PatientProfile,
} from '../story/multi';
import {
  ENDPOINT_LABEL,
  atRiskAt,
  kaplanMeier,
  stepPath,
  subjectsFor,
  survivalAt,
  type Endpoint,
  type KmCurve,
} from '../story/km';
import type { Arm } from '../story/arms';
import { MultiPatient } from './MultiPatient';
import { stretchTransform, useSettled, useTimeZoom } from './useTimeZoom';
import { Legend } from './Legend';
import { isFilteredTo, toggleFilter, type ColumnFilter, type HostFilters } from '../story/filters';

/**
 * Survival tab.
 *
 *  · roster   — one curve over the multi-patient view's default roster, with
 *               the whole cohort as a grey reference.
 *  · arm      — (default) methotrexate vs non-methotrexate, Group 3 MB, from a
 *               hard-coded id list; every patient in each arm is drawn as a
 *               compact row underneath, tight to the plot.
 *  Every mode takes OS or EFS and any clinical anchor as t = 0.
 *  · split    — one curve per diagnosis cohort (MB vs ATRT), as in udi-yac's
 *               stratified KM template; underneath, one multi-patient panel per
 *               subgroup, and the patients on screen in each panel are marked
 *               and labelled on their own subgroup's curve.
 *
 * Same gutter and right pad as MultiPatient so plot areas line up vertically.
 */

interface Props {
  profiles: PatientProfile[];
  /** Cohorts to compare; with two or more, the view opens on them. */
  arms: Arm[];
  /** What the cohorts are split by, for the caption. */
  armsLabel: string;
  initialEndpoint?: Endpoint;
  focalId: string;
  onFocus: (id: string) => void;
  onAnchor: (a: AnchorId) => void;
  onOpenSingle: () => void;
  /** the host's filters: each group can be picked, filtering the host to it */
  hostFilters?: HostFilters;
}

const GUTTER = 232;
const PAD_R = 104;
const TOP = 30;
const PLOT_H = 300;
const TIGHT_PLOT_H = 170;
/** rows per diagnosis-cohort panel: the cohorts run to hundreds */
const DX_PANEL_K = 8;
const AXIS_H = 40;
const RISK_ROW = 18;
const FAINT = '#b9b2a8';

/** subgroup colours: kept off the event palette (teal tx, purple RT, red PD, amber surgery, blue focal) */
const GROUP_STYLE: Record<string, { short: string; color: string }> = {
  Medulloblastoma: { short: 'MB', color: '#3d5f94' },
  'Atypical teratoid/rhabdoid tumor': { short: 'ATRT', color: '#a3456f' },
};
const groupStyle = (g: string) => GROUP_STYLE[g] ?? { short: g, color: INK };

type Mode = 'arm' | 'roster' | 'diagnosis';

/** one curve + one panel: a diagnosis cohort or a treatment arm */
interface Group {
  key: string;
  short: string;
  long: string;
  color: string;
  members: PatientProfile[];
  /** size of the source list, when it differs from what this drop holds */
  listed?: number;
  /** the host filter that selects this group, when there is one */
  filter?: ColumnFilter;
}

interface Series {
  key: string;
  label: string;
  color: string;
  curve: KmCurve;
  /** patients on screen: marked boldly and labelled */
  highlight: Set<string>;
  /** draw a thin censor tick for every censored subject (udi-yac style) */
  ticksAll: boolean;
  faint?: boolean;
  /** label colour for highlighted ids */
  labelColor: string;
}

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
    const abs = Math.abs(d);
    const sign = d > 0 ? '+' : '−';
    const label =
      abs < 1
        ? '0'
        : abs < DAYS_PER_YEAR * 1.5
          ? `${sign}${Math.round(abs / 30.44)}mo`
          : `${sign}${(abs / DAYS_PER_YEAR).toFixed(1)}y`;
    out.push({ day: Math.round(d), label });
  }
  return out;
}

const medianOf = (c: KmCurve): number | null => c.steps.find((s) => s.s <= 0.5)?.t ?? null;

/** richest record in a group, the same rule App uses for its default patient */
function richestIn(members: PatientProfile[], anchor: AnchorId): string | null {
  const pool = members.filter((p) => p.anchorDays[anchor] != null);
  pool.sort(
    (a, b) =>
      b.points.length + b.spans.length - (a.points.length + a.spans.length) ||
      a.id.localeCompare(b.id),
  );
  return pool[0]?.id ?? null;
}

export function KaplanMeier({
  profiles,
  arms,
  armsLabel,
  initialEndpoint = 'os',
  focalId,
  onFocus,
  onAnchor,
  onOpenSingle,
  hostFilters,
}: Props) {
  const holder = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const layerRef = useRef<SVGGElement | null>(null);
  const [width, setWidth] = useState(1100);
  const hasArms = arms.length >= 2;
  const [mode, setMode] = useState<Mode>(hasArms ? 'arm' : 'diagnosis');
  const [endpoint, setEndpoint] = useState<Endpoint>(initialEndpoint);
  // OS/EFS conventionally start at diagnosis, so the tab opens there; a change here still flows back to the app
  const [anchor, setAnchorLocal] = useState<AnchorId>('diagnosis');
  const setAnchor = (a: AnchorId) => {
    setAnchorLocal(a);
    onAnchor(a);
  };
  const isArm = mode === 'arm';
  /** group modes: short plot, compact panels packed under it */
  const tight = mode !== 'roster';
  const plotH = tight ? TIGHT_PLOT_H : PLOT_H;
  const [showCohort, setShowCohort] = useState(true);
  const clipId = useId().replace(/:/g, '');

  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(760, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ── roster mode: the multi-patient view's default roster
  const roster = useMemo(
    () =>
      buildRoster({
        profiles,
        focalId,
        anchor,
        filter: { diagnosis: 'all', dataCohort: 'all' },
        rankBy: 'gap_after_anchor',
        selectBy: 'spread',
        k: 4,
        pinned: [],
        removed: [],
      }),
    [profiles, focalId, anchor],
  );
  const [panelIds, setPanelIds] = useState<Record<string, string[]>>({});
  const byProfile = useMemo(() => new Map(profiles.map((p) => [p.id, p])), [profiles]);
  const rosterIds = panelIds.roster ?? roster.rows.map((r) => r.profile.id);
  const rows = rosterIds
    .map((id) => byProfile.get(id))
    .filter((p): p is PatientProfile => !!p && p.anchorDays[anchor] != null)
    .map((p) => ({
      profile: p,
      anchorDay: p.anchorDays[anchor] as number,
      focal: p.id === focalId,
    }));
  const rosterKey = rosterIds.join();
  const rosterCurve = useMemo(
    () =>
      kaplanMeier(
        subjectsFor(
          rows.map((r) => r.profile),
          anchor,
          endpoint,
        ),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rosterKey, anchor, profiles, endpoint],
  );
  const cohortCurve = useMemo(
    () => kaplanMeier(subjectsFor(profiles, anchor, endpoint)),
    [profiles, anchor, endpoint],
  );

  const diagnosisColumn = hostFilters?.columns.diagnosis ?? null;
  // ── diagnosis / arm modes: one curve and one panel per group
  const groups: Group[] = useMemo(() => {
    if (mode === 'arm')
      return arms.map((a) => ({
        key: a.key,
        short: a.short,
        long: a.label,
        color: a.color,
        members: profiles.filter((p) => a.ids.includes(p.id)),
        listed: a.ids.length,
        ...(a.filter ? { filter: a.filter } : {}),
      }));
    return [...new Set(profiles.map((p) => p.diagnosisCohort).filter((g): g is string => !!g))]
      .sort((a, b) => groupStyle(a).short.localeCompare(groupStyle(b).short) * -1)
      .map((g) => ({
        key: g,
        short: groupStyle(g).short,
        long: g,
        color: groupStyle(g).color,
        members: profiles.filter((p) => p.diagnosisCohort === g),
        ...(diagnosisColumn ? { filter: { ...diagnosisColumn, values: [g] } } : {}),
      }));
  }, [profiles, mode, arms, diagnosisColumn]);
  const groupCurves = useMemo(
    () =>
      Object.fromEntries(
        groups.map((g) => [g.key, kaplanMeier(subjectsFor(g.members, anchor, endpoint))]),
      ),
    [groups, anchor, endpoint],
  ) as Record<string, KmCurve>;

  const [groupFocal, setGroupFocal] = useState<Record<string, string>>({});
  const hasAnchor = (id: string | undefined) =>
    !!id && byProfile.get(id)?.anchorDays[anchor] != null;
  const focalFor = (g: Group) =>
    (hasAnchor(groupFocal[g.key]) ? groupFocal[g.key] : null) ??
    (g.members.some((p) => p.id === focalId && p.anchorDays[anchor] != null)
      ? focalId
      : richestIn(g.members, anchor)) ??
    '';
  // pin each group's default focal when the groups or the anchor change, so a later
  // focal change elsewhere doesn't move it
  const [pinnedFor, setPinnedFor] = useState<{ groups: Group[]; anchor: AnchorId } | null>(null);
  if (mode !== 'roster' && (pinnedFor?.groups !== groups || pinnedFor.anchor !== anchor)) {
    setPinnedFor({ groups, anchor });
    setGroupFocal((m) => {
      const next = { ...m };
      for (const g of groups) if (!hasAnchor(next[g.key])) next[g.key] = focalFor(g);
      return next;
    });
  }

  // ── series to draw
  const series: Series[] =
    mode === 'roster'
      ? [
          ...(showCohort
            ? [
                {
                  key: 'cohort',
                  label: 'cohort',
                  color: FAINT,
                  curve: cohortCurve,
                  highlight: new Set<string>(),
                  ticksAll: false,
                  faint: true,
                  labelColor: INK_SOFT,
                },
              ]
            : []),
          {
            key: 'roster',
            label: `these ${rosterCurve.n}`,
            color: INK,
            curve: rosterCurve,
            highlight: new Set(rows.map((r) => r.profile.id)),
            ticksAll: true,
            labelColor: INK,
          },
        ]
      : groups.map((g) => ({
          key: g.key,
          label: g.short,
          color: g.color,
          curve: groupCurves[g.key],
          // arm panels show every patient, so only the selected one is marked on the curve
          highlight: new Set(isArm ? [focalFor(g)] : (panelIds[g.key] ?? [])),
          ticksAll: true,
          labelColor: g.color,
        }));

  const focalIds = new Set(mode === 'roster' ? [focalId] : groups.map(focalFor));

  // ── scales
  // ── one time window shared by the plot and every panel below it
  const onScreen = (
    mode === 'roster'
      ? rosterIds.map((id) => byProfile.get(id))
      : isArm
        ? groups.flatMap((g) => g.members)
        : groups.flatMap((g) => panelIds[g.key] ?? []).map((id) => byProfile.get(id))
  ).filter((p): p is PatientProfile => !!p && p.anchorDays[anchor] != null);
  let lo = tight && anchor === 'diagnosis' ? 0 : -30;
  let rowsHi = 30;
  for (const p of onScreen) {
    const a = p.anchorDays[anchor] as number;
    lo = Math.min(lo, (p.dxDay ?? a) - a);
    rowsHi = Math.max(rowsHi, p.terminalDay - a);
  }
  const drawn = series.filter((s) => !s.faint);
  const curveHi = Math.max(30, ...drawn.map((s) => s.curve.maxT));
  const xExtent: [number, number] = [lo, Math.max(rowsHi, curveHi)];
  const [xDomain, setXDomain] = useState<[number, number] | null>(null);
  // a new mode, anchor or endpoint starts zoomed out
  const domainKey = `${mode}|${anchor}|${endpoint}`;
  const [domainFor, setDomainFor] = useState(domainKey);
  if (domainFor !== domainKey) {
    setDomainFor(domainKey);
    setXDomain(null);
  }
  // default: fit the rows on screen; the subgroup curves run on past them and are clipped
  const hi0 = mode === 'diagnosis' ? rowsHi : xExtent[1];
  // pre-anchor history can run for years; by default give it at most a quarter of the width (pan/zoom reaches the rest)
  const lo0 = tight ? Math.max(lo, -hi0 / 3) : lo;
  const domain: [number, number] = xDomain ?? [lo0, hi0];
  const [d0, d1] = domain;
  const useStack = d0 < 0;

  const plotW = Math.max(200, width - GUTTER - PAD_R);
  const xOf = (day: number) => GUTTER + ((day - d0) / (d1 - d0 || 1)) * plotW;
  const top = tight ? 12 : TOP;
  const yOf = (s: number) => top + (1 - s) * plotH;
  const axisH = tight ? 24 : AXIS_H;
  const riskRows = series.length;
  const RISK_H = (tight ? 14 : 22) + riskRows * (tight ? 15 : RISK_ROW);
  const gutterRows = mode === 'roster' ? rows.length * 38 : 0;
  const svgH = Math.max(top + plotH + axisH + RISK_H + (tight ? 2 : 10), gutterRows + top);
  const ticks = ticksFor(d0, d1);
  const riskTicks = ticks.filter((t) => t.day >= 0);
  const inPlot = (x: number) => x >= GUTTER - 0.5 && x <= GUTTER + plotW + 0.5;
  const yAxisX = Math.min(Math.max(xOf(0), GUTTER), GUTTER + plotW);

  useTimeZoom({
    svgRef,
    view: domain,
    setView: setXDomain,
    extent: xExtent,
    plotX0: GUTTER,
    plotW,
  });
  // the rough layer is drawn at `painted` and stretched onto the live domain until a gesture rests
  const painted = useSettled(domain);
  const [p0, p1] = painted;
  const xOfP = (day: number) => GUTTER + ((day - p0) / (p1 - p0 || 1)) * plotW;

  /** a click on a drop or tick picks that patient in its group's panel */
  const pick = (seriesKey: string, id: string) => {
    if (mode === 'roster') onFocus(id);
    else setGroupFocal((m) => ({ ...m, [seriesKey]: id }));
  };
  const openPatient = (id: string) => {
    onFocus(id);
    onOpenSingle();
  };

  // memo keys: the series change identity every render, so key on what they draw
  const tickKey = series
    .map((s) => s.key + s.curve.n + s.curve.events + [...s.highlight].join())
    .join('|');
  const labelKey = series.map((s) => s.key + s.curve.n + s.curve.events).join('|');

  // labels for highlighted subjects, nudged apart
  const labels = useMemo(() => {
    const placed: {
      id: string;
      x: number;
      y: number;
      event: boolean;
      flip: boolean;
      color: string;
    }[] = [];
    for (const se of series) {
      for (const st of se.curve.steps) {
        if (!se.highlight.has(st.id)) continue;
        if (tight && !focalIds.has(st.id)) continue;
        const x = xOf(st.t);
        if (!inPlot(x)) continue;
        let y = st.event
          ? yOf((st.sBefore + st.s) / 2) + 4
          : st.s > 0.9
            ? yOf(st.s) + 22
            : yOf(st.s) - 14;
        for (let guard = 0; guard < 12; guard++) {
          const hit = placed.find((p) => Math.abs(p.x - x) < 74 && Math.abs(p.y - y) < 12);
          if (!hit) break;
          y = hit.y + 13;
        }
        placed.push({
          id: st.id,
          x,
          y,
          event: st.event,
          flip: x > GUTTER + plotW - 80,
          color: focalIds.has(st.id) ? MARKER : se.labelColor,
        });
      }
    }
    return placed;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tickKey, width, d0, d1, plotH]);

  // right-edge labels, nudged apart
  const endLabels = useMemo(() => {
    const out: { key: string; y: number; text: string; color: string }[] = [];
    for (const se of series) {
      const s = survivalAt(se.curve, Math.min(d1, se.faint ? d1 : se.curve.maxT));
      let y = yOf(s) + 4;
      for (const o of out) if (Math.abs(o.y - y) < 13) y = o.y + 14;
      out.push({
        key: se.key,
        y,
        text: `${Math.round(s * 100)}% ${se.faint ? 'cohort' : mode === 'roster' ? '' : se.label}`.trim(),
        color: se.faint ? INK_SOFT : se.color,
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [labelKey, d1, mode, endpoint]);

  useLayoutEffect(() => {
    const layer = layerRef.current;
    const svg = svgRef.current;
    if (!layer || !svg) return;
    while (layer.firstChild) layer.removeChild(layer.firstChild);
    const pen = rough.svg(svg);

    layer.appendChild(
      pen.line(
        GUTTER,
        yOf(0),
        GUTTER + plotW,
        yOf(0),
        base('km-x', { stroke: INK_SOFT, strokeWidth: 1.1, roughness: 0.8 }),
      ),
    );
    layer.appendChild(
      pen.line(
        Math.min(Math.max(xOfP(0), GUTTER), GUTTER + plotW),
        yOf(1) - 6,
        Math.min(Math.max(xOfP(0), GUTTER), GUTTER + plotW),
        yOf(0),
        base('km-y', { stroke: INK_SOFT, strokeWidth: 1.1, roughness: 0.8 }),
      ),
    );

    if (p0 < 0) {
      layer.appendChild(
        pen.rectangle(
          GUTTER,
          yOf(1),
          xOfP(0) - GUTTER,
          plotH,
          base('km-pre', {
            fill: 'rgba(47,43,40,0.05)',
            fillStyle: 'hachure',
            hachureGap: 9,
            hachureAngle: -41,
            stroke: 'none',
            roughness: 1,
          }),
        ),
      );
    }

    for (const se of series) {
      const pts = stepPath(se.curve, se.faint ? Math.max(p1, se.curve.maxT) : undefined).map(
        ([t, s]) => [xOfP(t), yOf(s)] as [number, number],
      );
      layer.appendChild(
        pen.linearPath(
          pts,
          base(`km-curve:${se.key}`, {
            stroke: se.color,
            strokeWidth: se.faint ? 1.6 : mode === 'roster' ? 2.2 : 2,
            roughness: se.faint ? 0.6 : 0.8,
            bowing: 0.5,
          }),
        ),
      );

      if (se.faint) continue;
      for (const st of se.curve.steps) {
        const x = xOfP(st.t);
        const on = se.highlight.has(st.id);
        const isFocal = focalIds.has(st.id);
        if (st.event) {
          if (!on) continue;
          layer.appendChild(
            pen.line(
              x,
              yOf(st.sBefore),
              x,
              yOf(st.s),
              base(`km-drop:${se.key}:${st.id}`, {
                stroke: isFocal ? MARKER : PD,
                strokeWidth: 2.8,
                roughness: 0.7,
              }),
            ),
          );
        } else if (on) {
          layer.appendChild(
            pen.line(
              x,
              yOf(st.s) - 8,
              x,
              yOf(st.s) + 8,
              base(`km-tick:${se.key}:${st.id}`, {
                stroke: isFocal ? MARKER : INK,
                strokeWidth: 2.2,
                roughness: 0.6,
              }),
            ),
          );
        } else if (se.ticksAll) {
          // background censor tick: thin, plain svg (hundreds of them; rough would be noise)
          const tick = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          tick.setAttribute('x1', String(x));
          tick.setAttribute('x2', String(x));
          tick.setAttribute('y1', String(yOf(st.s) - 4));
          tick.setAttribute('y2', String(yOf(st.s) + 4));
          tick.setAttribute('stroke', se.color);
          tick.setAttribute('stroke-width', '1');
          tick.setAttribute('opacity', '0.55');
          layer.appendChild(tick);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tickKey, width, focalId, mode, p0, p1, plotH, endpoint]);

  const fmtPct = (s: number) => `${Math.round(s * 100)}%`;
  const byId = new Map(rosterCurve.steps.map((s) => [s.id, s]));
  const eventWord = endpoint === 'os' ? 'death' : 'event';
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

  return (
    <div>
      <div className={tight ? 'mp km km-tight' : 'mp km'} ref={holder}>
        <div className="mp-controls">
          <label>
            curves
            <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              {hasArms && <option value="arm">by {armsLabel}</option>}
              <option value="diagnosis">medulloblastoma vs ATRT</option>
              <option value="roster">single cohort</option>
            </select>
          </label>
          <span className="mp-range" role="radiogroup" aria-label="endpoint">
            {(['os', 'efs'] as Endpoint[]).map((ep) => (
              <button
                key={ep}
                role="radio"
                aria-checked={endpoint === ep}
                className={endpoint === ep ? 'on' : ''}
                onClick={() => setEndpoint(ep)}
                title={ENDPOINT_LABEL[ep]}
              >
                {ep.toUpperCase()}
              </button>
            ))}
          </span>
          <label>
            anchor
            <select value={anchor} onChange={(e) => setAnchor(e.target.value as AnchorId)}>
              {ANCHORS.filter((a) => a.id !== 'terminal').map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>
          {mode === 'roster' && (
            <label className="km-check">
              <input
                type="checkbox"
                checked={showCohort}
                onChange={(e) => setShowCohort(e.target.checked)}
              />
              cohort reference
            </label>
          )}
          {xDomain && (
            <button className="link" onClick={() => setXDomain(null)}>
              reset zoom
            </button>
          )}
          {tight && (
            <span className="km-caption">
              {isArm ? `${armsLabel} · ` : ''}
              {ENDPOINT_LABEL[endpoint]} from {anchorLabel(anchor)}
            </span>
          )}
        </div>

        {!tight && (
          <div className="mp-roster">
            <span className="eyebrow">survival</span>
            {mode === 'roster' ? (
              <>
                <span>
                  {ENDPOINT_LABEL[endpoint]} from <em>{anchorLabel(anchor)}</em> · these{' '}
                  <b>{rosterCurve.n}</b> patients · <b>{rosterCurve.events}</b> {eventWord}
                  {rosterCurve.events === 1 ? '' : 's'}, <b>{rosterCurve.n - rosterCurve.events}</b>{' '}
                  censored
                </span>
                {showCohort && (
                  <span style={{ color: INK_SOFT }}>
                    grey: all <b>{cohortCurve.n}</b> with a {anchorLabel(anchor)} (
                    {plural(cohortCurve.events, eventWord)})
                  </span>
                )}
              </>
            ) : (
              <span>
                {ENDPOINT_LABEL[endpoint]} from <em>{anchorLabel(anchor)}</em>, by diagnosis cohort
                ·{' '}
                {groups.map((g, i) => (
                  <span key={g.key}>
                    {i > 0 && ' vs '}
                    <b style={{ color: g.color }}>{g.short}</b> n={groupCurves[g.key].n}
                  </span>
                ))}
              </span>
            )}
          </div>
        )}

        {!tight && (
          <p className="mp-question">
            {mode === 'roster'
              ? `t = 0 is each child's own ${anchorLabel(anchor)} — the same line the stack is aligned on. A step down is ${endpoint === 'os' ? 'a death' : 'a relapse or death'}; a tick is the last time the child was known alive${endpoint === 'efs' ? ' and event-free' : ''}.`
              : `Each curve is every child in that diagnosis cohort who has a ${anchorLabel(anchor)}. Thin ticks are censorings; the children on screen in each panel below are marked in bold and labelled on their own curve.`}
          </p>
        )}

        <svg
          ref={svgRef}
          className="mp-svg"
          width={width}
          height={svgH}
          role="img"
          aria-label="Kaplan–Meier curve"
        >
          {[0, 0.25, 0.5, 0.75, 1].map((s) => (
            <g key={s}>
              <line
                x1={yAxisX}
                x2={GUTTER + plotW}
                y1={yOf(s)}
                y2={yOf(s)}
                stroke={INK}
                strokeOpacity={s === 0 ? 0 : 0.07}
              />
              <text x={yAxisX - 8} y={yOf(s) + 3.5} fontSize={10} fill={INK_SOFT} textAnchor="end">
                {fmtPct(s)}
              </text>
            </g>
          ))}

          <defs>
            <clipPath id={clipId}>
              <rect x={GUTTER - 4} y={0} width={plotW + 8} height={top + plotH + 10} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            <g
              ref={layerRef}
              className="zoom-layer"
              transform={stretchTransform(painted, domain, GUTTER, plotW)}
            />
            {/* hit targets: every drop and censor tick is clickable */}
            {series
              .filter((se) => !se.faint)
              .map((se) =>
                se.curve.steps.map((st) => {
                  const x = xOf(st.t);
                  if (!inPlot(x)) return null;
                  const y0 = st.event ? yOf(st.sBefore) : yOf(st.s) - 7;
                  const y1 = st.event ? yOf(st.s) : yOf(st.s) + 7;
                  return (
                    <rect
                      key={`${se.key}:${st.id}`}
                      className="km-hit"
                      x={x - 4}
                      y={Math.min(y0, y1) - 2}
                      width={8}
                      height={Math.abs(y1 - y0) + 4}
                      onClick={() => pick(se.key, st.id)}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        openPatient(st.id);
                      }}
                    >
                      <title>
                        {`${st.id} · ${se.label} · ${st.event ? (endpoint === 'os' ? 'deceased' : 'event') : 'censored'} at ${human(st.t)} — click to pick, double-click to open`}
                      </title>
                    </rect>
                  );
                }),
              )}
          </g>

          {!tight && useStack && d0 < 0 && xOf(0) - GUTTER > 140 && (
            <text
              x={(GUTTER + xOf(0)) / 2}
              y={yOf(0.5)}
              fontSize={11}
              fill={INK_SOFT}
              textAnchor="middle"
            >
              before {anchorLabel(anchor)}: not yet at risk
            </text>
          )}

          {/* gutter */}
          {mode === 'roster' &&
            rows.map((r, i) => {
              const st = byId.get(r.profile.id);
              const focal = r.focal;
              const y = TOP + 10 + i * 38;
              return (
                <g key={r.profile.id}>
                  <text
                    x={14}
                    y={y}
                    fontSize={focal ? 13 : 12}
                    fontWeight={focal ? 700 : 600}
                    fill={focal ? MARKER : INK}
                    className="mp-id"
                  >
                    {r.profile.id}
                  </text>
                  <text x={14} y={y + 13} fontSize={9.5} fill={INK_SOFT}>
                    {st == null
                      ? 'not in curve'
                      : st.event
                        ? `${endpoint === 'os' ? 'deceased' : 'event'} ${human(st.t)} after`
                        : `${endpoint === 'os' ? 'alive' : 'event-free'} at ${human(st.t)} — censored`}
                  </text>
                </g>
              );
            })}
          {mode !== 'roster' &&
            groups.map((g, i) => {
              const c = groupCurves[g.key];
              const med = medianOf(c);
              const y = top + 12 + i * 46;
              return (
                <g key={g.key}>
                  <line
                    x1={14}
                    x2={40}
                    y1={y - 4}
                    y2={y - 4}
                    stroke={g.color}
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                  <text x={48} y={y} fontSize={13} fontWeight={700} fill={g.color}>
                    {g.short}
                  </text>
                  <text x={14} y={y + 15} fontSize={9.5} fill={INK_SOFT}>
                    n={c.n}
                    {g.listed != null && g.listed !== c.n ? ` of ${g.listed}` : ''} ·{' '}
                    {plural(c.events, eventWord)} · median{' '}
                    {med == null ? 'not reached' : human(med)}
                  </text>
                </g>
              );
            })}

          {labels.map((l) => (
            <text
              key={l.id}
              x={l.x + (l.event ? (l.flip ? -6 : 6) : 0)}
              y={l.y}
              fontSize={9.5}
              fill={l.color}
              textAnchor={l.event ? (l.flip ? 'end' : 'start') : 'middle'}
              className="km-label"
            >
              {l.id}
            </text>
          ))}

          {/* x axis */}
          {ticks
            .filter((t) => inPlot(xOf(t.day)))
            .map((t) => (
              <g key={t.day}>
                <line
                  x1={xOf(t.day)}
                  x2={xOf(t.day)}
                  y1={yOf(0)}
                  y2={yOf(0) + 4}
                  stroke={INK_SOFT}
                />
                <text
                  x={xOf(t.day)}
                  y={yOf(0) + 16}
                  fontSize={10}
                  fill={t.day === 0 ? PD : INK_SOFT}
                  fontWeight={t.day === 0 ? 700 : 400}
                  textAnchor="middle"
                >
                  {t.label}
                </text>
              </g>
            ))}
          {!tight && (
            <text
              x={GUTTER + plotW}
              y={yOf(0) + 32}
              fontSize={9.5}
              fill={INK_SOFT}
              textAnchor="end"
            >
              time from {anchorLabel(anchor)}
            </text>
          )}

          {/* number at risk */}
          <g transform={`translate(0, ${top + plotH + axisH})`}>
            <text x={14} y={tight ? 9 : 12} fontSize={9.5} fill={INK_SOFT}>
              {tight ? 'at risk' : 'NUMBER AT RISK'}
            </text>
            {series.map((se, i) => {
              const y = tight ? 24 + i * 15 : 30 + i * RISK_ROW;
              return (
                <g key={se.key}>
                  <text
                    x={GUTTER - 14}
                    y={y}
                    fontSize={tight ? 10 : 11}
                    fill={se.faint ? FAINT : se.color}
                    textAnchor="end"
                  >
                    {se.label}
                  </text>
                  {riskTicks
                    .filter((t) => inPlot(xOf(t.day)))
                    .map((t) => (
                      <text
                        key={t.day}
                        x={xOf(t.day)}
                        y={y}
                        fontSize={tight ? 10 : 11}
                        fill={se.faint ? INK_SOFT : INK}
                        textAnchor="middle"
                      >
                        {atRiskAt(se.curve, t.day)}
                      </text>
                    ))}
                </g>
              );
            })}
          </g>

          {endLabels.map((e) => (
            <text key={e.key} x={GUTTER + plotW + 10} y={e.y} fontSize={11} fill={e.color}>
              {e.text}
            </text>
          ))}
        </svg>

        {!tight && (
          <p className="mp-note">
            Kaplan–Meier as in udi-yac: one row per child, events counted before censorings at a
            tied time, S(t) = Π(1 − events / at risk).
            {endpoint === 'efs' &&
              ' EFS event = first progression, recurrence or second malignancy, else death; censored at last vital status.'}
            {mode === 'roster'
              ? ` With n = ${rosterCurve.n} each step is one child — read it as a picture of these patients, not an estimate; the grey curve is the estimate.`
              : ' No confidence bands or log-rank test yet (udi-yac has neither); the at-risk rows say how far right each curve is worth reading.'}
          </p>
        )}
      </div>

      {tight && (
        <>
          {groups.map((g) => (
            <div key={g.key} className="km-arm">
              <div className="km-arm-head">
                <span className="mp-swatch" style={{ background: g.color }} />
                <b style={{ color: g.color }}>{g.short}</b>
                <span>{g.long}</span>
                {hostFilters && g.filter && (
                  <button
                    className="link"
                    onClick={() =>
                      toggleFilter(hostFilters.filters, hostFilters.onFilter, g.filter!)
                    }
                  >
                    {isFilteredTo(hostFilters.filters, g.filter)
                      ? 'stop filtering to this group'
                      : 'filter to this group'}
                  </button>
                )}
              </div>
              <MultiPatient
                key={`${g.key}:${anchor}`}
                profiles={isArm ? g.members : profiles}
                focalId={focalFor(g)}
                onFocus={(id) => setGroupFocal((m) => ({ ...m, [g.key]: id }))}
                anchor={anchor}
                onAnchor={setAnchor}
                onOpenSingle={onOpenSingle}
                onOpenPatient={openPatient}
                compact
                initialRankBy="followup"
                {...(isArm
                  ? {}
                  : {
                      initialFilter: { diagnosis: g.key, dataCohort: 'all' },
                      lockDiagnosis: true,
                      initialK: DX_PANEL_K,
                    })}
                onRoster={(ids) =>
                  setPanelIds((m) => (m[g.key]?.join() === ids.join() ? m : { ...m, [g.key]: ids }))
                }
                xDomain={domain}
                onXDomain={setXDomain}
                xExtent={xExtent}
              />
            </div>
          ))}
          <div className="mp-legend-exact km-arm-foot">
            <Legend />
            <span className="km-caption">
              {endpoint === 'efs'
                ? 'EFS event: first progression, recurrence or second malignancy, else death · censored at last vital status'
                : 'OS event: death · censored at last vital status'}
              {' · '}
              {isArm
                ? 'every patient shown'
                : `${DX_PANEL_K + 1} per cohort, a spread by follow-up, bold on the curve`}
              {'; rows sorted by follow-up'}
              <br />
              pinch or ⌘/ctrl-scroll to zoom · drag or side-scroll to pan · double-click to reset ·
              click a drop or tick to find that patient below · click an id to open it
            </span>
          </div>
        </>
      )}

      {mode === 'roster' && (
        <MultiPatient
          key={`roster:${anchor}`}
          profiles={profiles}
          focalId={focalId}
          onFocus={onFocus}
          anchor={anchor}
          onAnchor={setAnchor}
          onOpenSingle={onOpenSingle}
          onOpenPatient={openPatient}
          title={`the roster · aligned on ${anchorLabel(anchor)}`}
          titleColor={INK}
          onRoster={(ids) =>
            setPanelIds((m) => (m.roster?.join() === ids.join() ? m : { ...m, roster: ids }))
          }
          xDomain={domain}
          onXDomain={setXDomain}
          xExtent={xExtent}
        />
      )}
    </div>
  );
}
