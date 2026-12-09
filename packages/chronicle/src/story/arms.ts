/**
 * Survival comparison groups: the cohorts a host passes in (a plugin's split
 * cohorts, say), each drawn as one curve with its patients beneath.
 */

import type { ColumnFilter } from './filters';

export interface Arm {
  key: string;
  label: string;
  short: string;
  color: string;
  ids: string[];
  /** The host filter that selects this cohort, when the host gives one. */
  filter?: ColumnFilter;
}

/** A cohort to show: who is in it, and optionally its color. */
export interface ChronicleCohort {
  key: string;
  label: string;
  keys: readonly string[];
  color?: string;
  filter?: ColumnFilter;
}

/** Distinguishable curve colors for cohorts that bring none. */
const COHORT_COLORS = ['#3d5f94', '#a3456f', '#3f7a52', '#b0712a', '#6b4f9c', '#2f7f86'];

export function cohortArms(cohorts: readonly ChronicleCohort[]): Arm[] {
  return cohorts.map((c, i) => ({
    key: c.key,
    label: c.label,
    short: c.label.length > 14 ? `${c.label.slice(0, 13)}…` : c.label,
    color: c.color ?? COHORT_COLORS[i % COHORT_COLORS.length],
    ids: [...c.keys],
    ...(c.filter ? { filter: c.filter } : {}),
  }));
}
