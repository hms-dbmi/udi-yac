import type { AnchorId, PatientProfile } from './multi';

/**
 * Kaplan–Meier over profiles, ported from udi-yac's survival templates
 * (packages/agent/scripts/template_viz_generation.py: _kaplan_meier).
 *
 * One row per subject, ordered by time, then events before censorings at a
 * tied time, then id — so rank works as a row number and ties need no special
 * case. at risk = n − rank + 1; S(t) = Π (1 − died / at risk).
 *
 * t0 is the chosen clinical anchor. The endpoint is death; everyone else is
 * censored where their row ends in the multi-patient view (profile.terminalDay),
 * so a censor tick sits exactly under that row's open arrow.
 */

export interface KmSubject {
  id: string;
  /** days from anchor to death or censoring */
  t: number;
  event: boolean;
  /** censored at the last abstracted event rather than a recorded contact */
  censorSource?: 'last_contact' | 'last_event';
}

export interface KmStep {
  id: string;
  t: number;
  event: boolean;
  atRisk: number;
  /** survival just before this subject leaves */
  sBefore: number;
  /** survival after this subject leaves (== sBefore for a censoring) */
  s: number;
}

export interface KmCurve {
  n: number;
  events: number;
  steps: KmStep[];
  maxT: number;
}

/**
 * os  — overall survival: event = death; otherwise censored at last vital status.
 * efs — event-free survival: event = first progression, recurrence or second
 *       malignancy, or death if none came first; otherwise censored at last
 *       vital status. With no relapse event, EFS equals OS.
 */
export type Endpoint = 'os' | 'efs';

export const ENDPOINT_LABEL: Record<Endpoint, string> = {
  os: 'overall survival',
  efs: 'event-free survival',
};

export function subjectsFor(
  profiles: PatientProfile[],
  anchor: AnchorId,
  endpoint: Endpoint = 'os',
): KmSubject[] {
  const out: KmSubject[] = [];
  for (const p of profiles) {
    const a = p.anchorDays[anchor];
    if (a == null) continue;
    const relapse = p.anchorDays.first_relapse;
    if (endpoint === 'efs' && relapse != null && relapse >= a && relapse <= p.terminalDay) {
      out.push({ id: p.id, t: relapse - a, event: true });
      continue;
    }
    const t = p.terminalDay - a;
    if (t < 0) continue;
    const event = p.terminalKind === 'death';
    out.push({
      id: p.id,
      t,
      event,
      censorSource: event
        ? undefined
        : p.terminalKind === 'last_contact'
          ? 'last_contact'
          : 'last_event',
    });
  }
  return out;
}

export function kaplanMeier(subjects: KmSubject[]): KmCurve {
  const rows = [...subjects].sort(
    (a, b) => a.t - b.t || Number(!a.event) - Number(!b.event) || a.id.localeCompare(b.id),
  );
  const n = rows.length;
  let s = 1;
  const steps: KmStep[] = rows.map((r, i) => {
    const atRisk = n - i;
    const sBefore = s;
    if (r.event) s *= 1 - 1 / atRisk;
    return { id: r.id, t: r.t, event: r.event, atRisk, sBefore, s };
  });
  return {
    n,
    events: rows.filter((r) => r.event).length,
    steps,
    maxT: rows.length ? rows[rows.length - 1].t : 0,
  };
}

/** S(t), right-continuous */
export function survivalAt(curve: KmCurve, t: number): number {
  let s = 1;
  for (const st of curve.steps) {
    if (st.t > t) break;
    s = st.s;
  }
  return s;
}

/** number still under observation at time t (left-continuous, as a KM risk table reads) */
export function atRiskAt(curve: KmCurve, t: number): number {
  return curve.steps.filter((st) => st.t >= t).length;
}

/** polyline for a step-after curve, in data units */
export function stepPath(curve: KmCurve, tEnd?: number): [number, number][] {
  const pts: [number, number][] = [[0, 1]];
  let s = 1;
  for (const st of curve.steps) {
    if (!st.event) continue;
    pts.push([st.t, s]);
    s = st.s;
    pts.push([st.t, s]);
  }
  pts.push([Math.max(tEnd ?? curve.maxT, pts[pts.length - 1][0]), s]);
  return pts;
}
