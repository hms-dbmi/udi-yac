import type { UDIPluginCohort } from '@/types/plugins';
import { groupingLabels, stratumLabel, type Grouping } from './grouping';

/**
 * Cohorts from (subject key, split value) pairs: one per stratum, keeping only
 * subjects in `keep`. In the grouping's order, else in the toolkit's category
 * order (alphabetical, numbers by value), so a cohort's color matches its
 * value's color in the charts.
 */
// ponytail: a subject with several values on a one-to-many table lands in
// several cohorts; reduce per subject first (as GROUPTAG does) if a plugin
// needs a partition
export function splitCohorts(
  pairs: readonly { key: string; value: unknown }[],
  grouping: Grouping | null,
  keep: ReadonlySet<string>,
  entity: string,
): UDIPluginCohort[] {
  const byLabel = new Map<string, Set<string>>();
  for (const label of groupingLabels(grouping)) byLabel.set(label, new Set());
  for (const { key, value } of pairs) {
    if (!keep.has(key)) continue;
    const label = stratumLabel(grouping, value);
    if (label == null) continue;
    if (!byLabel.has(label)) byLabel.set(label, new Set());
    byLabel.get(label)!.add(key);
  }
  const strata = [...byLabel];
  if (!grouping) strata.sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));
  return strata
    .filter(([, keys]) => keys.size > 0)
    .map(([label, keys]) => ({ id: label, label, entity, keys: [...keys] }));
}
