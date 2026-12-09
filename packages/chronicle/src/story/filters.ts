/**
 * The host's filters, as Chronicle reads and writes them (udi-yac's plugin
 * `filters` / `onFilter`, typed structurally so the package needs no runtime
 * import of udi-yac).
 */
import type { PcxBundle } from '../core';
import { TABLES } from '../core/schema';

export type FilterValue = { values: string[] } | { range: [number, number] };
export interface Column {
  entity: string;
  field: string;
}
export type ColumnFilter = Column & FilterValue;
export type OnFilter = (entity: string, field: string, keep: FilterValue | null) => void;

/** Table names compare as the host matches them: case and `_` versus space aside. */
const tableKey = (name: string) =>
  name
    .toLowerCase()
    .replace(/[\s_]+/g, ' ')
    .trim();

const sameColumn = (a: Column, b: Column) =>
  a.field === b.field && tableKey(a.entity) === tableKey(b.entity);

/** The column a table's field was read from in this delivery, if it was. */
export function columnOf(bundle: PcxBundle, tableId: string, field: string): Column | null {
  const entity = TABLES.find((t) => t.id === tableId)?.entity;
  const header = bundle.health.columnMap[tableId]?.[field];
  return entity && header ? { entity, field: header } : null;
}

/** The single value a column is filtered to, if it is filtered to exactly one. */
export function filteredValue(filters: readonly ColumnFilter[], column: Column | null) {
  const f = column && filters.find((x) => sameColumn(x, column));
  return f && 'values' in f && f.values.length === 1 ? f.values[0] : null;
}

/** Whether the host's filter on `filter`'s column keeps exactly what it does. */
export function isFilteredTo(filters: readonly ColumnFilter[], filter: ColumnFilter): boolean {
  const f = filters.find((x) => sameColumn(x, filter));
  if (!f) return false;
  if ('range' in filter) return 'range' in f && f.range.join() === filter.range.join();
  return 'values' in f && [...f.values].sort().join('\0') === [...filter.values].sort().join('\0');
}

/** Filter the host to `filter`, or take it off again when it is already in place. */
export function toggleFilter(
  filters: readonly ColumnFilter[],
  onFilter: OnFilter,
  filter: ColumnFilter,
) {
  const { entity, field } = filter;
  if (isFilteredTo(filters, filter)) onFilter(entity, field, null);
  else
    onFilter(
      entity,
      field,
      'range' in filter ? { range: filter.range } : { values: filter.values },
    );
}

/** What Chronicle's views need to filter the host. */
export interface HostFilters {
  filters: readonly ColumnFilter[];
  onFilter: OnFilter;
  /** Where this delivery keeps what the views filter on (null: not read). */
  columns: { patient: Column | null; diagnosis: Column | null; dataCohort: Column | null };
}
