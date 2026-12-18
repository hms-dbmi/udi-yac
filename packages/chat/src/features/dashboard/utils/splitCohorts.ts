import type { UDIPluginCohort, UDIPluginColumnFilter } from '@/types/plugins';
import { groupingLabels, stratumLabel, type Grouping } from './grouping';

/**
 * Cohorts from (subject key, split value) pairs: one per stratum, keeping only
 * subjects in `keep`. In the grouping's order, else in the toolkit's category
 * order (alphabetical, numbers by value), so a cohort's color matches its
 * value's color in the charts. With `column` (where the values come from),
 * each cohort carries the filter that selects its stratum: the values in it,
 * or for a cut numeric column the range of values seen in it (closed, so it
 * can't reach the next stratum's values the way the open cut would).
 */
// ponytail: a subject with several values on a one-to-many table lands in
// several cohorts; reduce per subject first (as GROUPTAG does) if a plugin
// needs a partition
export function splitCohorts(
  pairs: readonly { key: string; value: unknown }[],
  grouping: Grouping | null,
  keep: ReadonlySet<string>,
  entity: string,
  column?: { entity: string; field: string },
): UDIPluginCohort[] {
  const byLabel = new Map<string, Set<string>>();
  const valuesOf = new Map<string, Set<string>>();
  const rangeOf = new Map<string, [number, number]>();
  for (const label of groupingLabels(grouping)) byLabel.set(label, new Set());
  for (const { key, value } of pairs) {
    const label = stratumLabel(grouping, value);
    if (label == null) continue;
    // Every value seen, kept subject or not: the filter names the stratum.
    if (grouping?.type === 'quantitative') {
      const n = Number(value);
      const [lo, hi] = rangeOf.get(label) ?? [n, n];
      rangeOf.set(label, [Math.min(lo, n), Math.max(hi, n)]);
    } else {
      if (!valuesOf.has(label)) valuesOf.set(label, new Set());
      valuesOf.get(label)!.add(String(value));
    }
    if (!keep.has(key)) continue;
    if (!byLabel.has(label)) byLabel.set(label, new Set());
    byLabel.get(label)!.add(key);
  }
  const filterOf = (label: string): UDIPluginColumnFilter | undefined => {
    if (!column) return undefined;
    const range = rangeOf.get(label);
    if (range) return { ...column, range };
    const values = valuesOf.get(label);
    return values ? { ...column, values: [...values].sort() } : undefined;
  };
  const strata = [...byLabel];
  if (!grouping) strata.sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));
  return strata
    .filter(([, keys]) => keys.size > 0)
    .map(([label, keys]) => {
      const filter = filterOf(label);
      return { id: label, label, entity, keys: [...keys], ...(filter ? { filter } : {}) };
    });
}
