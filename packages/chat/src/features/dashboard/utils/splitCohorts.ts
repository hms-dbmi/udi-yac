import type { UDIPluginCohort } from '@/types/plugins';
import { groupingLabels, stratumLabel, type Grouping } from './grouping';

/**
 * Cohorts from (subject key, split value) pairs: one per stratum, in the
 * grouping's order (else first-seen order), keeping only subjects in `keep`.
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
  return [...byLabel]
    .filter(([, keys]) => keys.size > 0)
    .map(([label, keys]) => ({ id: label, label, entity, keys: [...keys] }));
}
