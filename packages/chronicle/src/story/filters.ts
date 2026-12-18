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
/**
 * One of the host's filters as Chronicle reads it. `readOnly`: the embedding
 * page's own, which `onFilter` can't change or remove; it narrows the data
 * on top of whatever Chronicle sets on that column.
 */
export type HostFilter = ColumnFilter & { readOnly?: boolean };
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

/** The filter on a column that `onFilter` sets, if there is one. */
const writable = (filters: readonly HostFilter[], column: Column) =>
  filters.find((x) => !x.readOnly && sameColumn(x, column));

/** The single value a column is filtered to, if it is filtered to exactly one. */
export function filteredValue(filters: readonly HostFilter[], column: Column | null) {
  const f = column && writable(filters, column);
  return f && 'values' in f && f.values.length === 1 ? f.values[0] : null;
}

/** What the page's read-only filter on a column keeps, in words, if it has one. */
export function lockedValue(filters: readonly HostFilter[], column: Column | null) {
  const f = column && filters.find((x) => x.readOnly && sameColumn(x, column));
  if (!f) return null;
  if ('range' in f) return `${f.range[0]}–${f.range[1]}`;
  return f.values.length === 1 ? f.values[0] : `${f.values.length} values`;
}

/** Whether the filter `onFilter` set on `filter`'s column keeps exactly what it does. */
export function isFilteredTo(filters: readonly HostFilter[], filter: ColumnFilter): boolean {
  const f = writable(filters, filter);
  if (!f) return false;
  if ('range' in filter) return 'range' in f && f.range.join() === filter.range.join();
  return 'values' in f && [...f.values].sort().join('\0') === [...filter.values].sort().join('\0');
}

/** Filter the host to `filter`, or take it off again when it is already in place. */
export function toggleFilter(
  filters: readonly HostFilter[],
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
  filters: readonly HostFilter[];
  onFilter: OnFilter;
  /** Where this delivery keeps what the views filter on (null: not read). */
  columns: { patient: Column | null; diagnosis: Column | null; dataCohort: Column | null };
}
