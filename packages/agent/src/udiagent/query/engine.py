"""QueryEngine: executes compiled grammar queries against a connector and
returns the client-facing result shape.

Mirrors the toolkit's getDataObject contract (DataSourcesStore.ts):
- display pass: named filters applied (the brushed/filtered result)
- extent pass: named filters skipped (unfiltered rows for stable scale
  domains), only when the pipeline contains a named filter and the caller
  didn't opt out
- displayDataOnly defaults to True when the pipeline ends in a rollup
- row-level (non-aggregated) results are capped, with a truncation flag
"""

from __future__ import annotations

import logging
from typing import Any

from .compiler import PipelineCompiler, ends_in_rollup
from .errors import DatabaseAuthError, UnsupportedQueryError
from .kde import gaussian_kde

logger = logging.getLogger(__name__)


DEFAULT_ROW_CAP = 5000
#: Highest cap a request may ask for (`rowCap` on a query), unless the backend
#: configures its own `maxRowCap`. A dashboard plugin asks for it to read every
#: row of a cohort's subjects in one request.
DEFAULT_MAX_ROW_CAP = 50_000
#: Most rows a kde reads. Its Python pass costs rows × samples.
# ponytail: LIMIT takes whichever rows the backend returns first, not a random
# sample; bin the values in SQL first if kde over bigger tables matters.
KDE_ROW_CAP = 50_000


class QueryEngine:
    def __init__(
        self,
        connector,
        table_map: dict[str, str],
        row_cap: int = DEFAULT_ROW_CAP,
        entity_schemas: dict[str, dict] | None = None,
        package_extras: dict | None = None,
        max_row_cap: int | None = None,
    ):
        """
        connector: DuckDBConnector / StarRocksConnector (execute + dialect).
        table_map: entity name -> physical table/view name.
        row_cap: max rows returned for row-level (non-aggregated) results.
        max_row_cap: the highest cap a query may request instead (its
            `rowCap`); defaults to DEFAULT_MAX_ROW_CAP, and is never below
            row_cap.
        entity_schemas: entity name -> extra schema metadata that can't be
            introspected from the database — primaryKey/foreignKeys, plus the
            table `description` and per-column `fields` descriptions — merged
            into each resource by introspect(). The chat's cross-entity
            filtering (getEntityRelationship) depends on foreignKeys.
        package_extras: package-level descriptor keys introspection can't
            produce either, such as `udi:prefer` — merged into the package
            descriptor by introspect().
        """
        self.connector = connector
        self.table_map = table_map
        self.row_cap = row_cap
        self.max_row_cap = max(
            row_cap, DEFAULT_MAX_ROW_CAP if max_row_cap is None else max_row_cap
        )
        self.entity_schemas = entity_schemas or {}
        self.package_extras = package_extras or {}
        self._columns_cache: dict[str, list] = {}

    # ── public API ───────────────────────────────────────────────────────────

    def run_batch(
        self, queries: list[dict], selections: dict[str, Any] | None = None
    ) -> dict[str, dict]:
        """Run a batched /v1/yac/query request. Each query dict carries
        {vizId, source, transformation?, displayDataOnly?, offset?, rowCap?}. Errors are
        per-viz: one failing spec doesn't sink the batch."""
        results: dict[str, dict] = {}
        for query in queries:
            viz_id = query.get("vizId")
            if not viz_id:
                continue
            try:
                results[viz_id] = self.run_query(
                    source=query["source"],
                    transformation=query.get("transformation"),
                    selections=selections,
                    display_data_only=query.get("displayDataOnly"),
                    offset=query.get("offset") or 0,
                    row_cap=query.get("rowCap"),
                )
            except UnsupportedQueryError as error:
                results[viz_id] = {"error": str(error)}
            except DatabaseAuthError:
                # A credential problem is not a chart-shaped error: it fails the
                # whole request with a 403 rather than being reported per-viz
                # inside a 200 (which would also echo the DB message to the
                # client). Must stay ahead of the broad catch below.
                raise
            except Exception as error:  # noqa: BLE001 - one bad spec (e.g. a
                # SQL error from an unexpected column) must not sink the batch.
                logger.exception("query failed for viz %s", viz_id)
                results[viz_id] = {"error": f"{type(error).__name__}: {error}"}
        return results

    def run_query(
        self,
        source: list[dict] | dict,
        transformation: list[dict] | None = None,
        selections: dict[str, Any] | None = None,
        display_data_only: bool | None = None,
        offset: int = 0,
        row_cap: int | None = None,
    ) -> dict:
        """`offset` pages row-level results past the cap (LIMIT cap OFFSET n
        on the display pass). ponytail: pages are only deterministic when the
        spec carries an orderby — SQL row order is otherwise unspecified.

        `row_cap` asks for a different cap on row-level results, granted up to
        `max_row_cap`; `truncated.cap` reports the cap that applied."""
        cap = self.row_cap if row_cap is None else min(max(row_cap, 1), self.max_row_cap)
        sources = source if isinstance(source, list) else [source]
        compiler = PipelineCompiler(
            table_map=self.table_map,
            dialect=self.connector.dialect,
            selections=selections,
            probe=self.connector.execute,
            columns_of=self._columns_of,
            dimensions_of=self._dimensions_of,
        )

        # Same default as getDataObject: a trailing rollup yields a small
        # aggregate whose unfiltered twin is rarely consumed.
        if display_data_only is None:
            display_data_only = ends_in_rollup(transformation)

        display = compiler.compile(sources, transformation, skip_named_filters=False)
        display_rows, truncated_at = self._execute(display, offset=offset, row_cap=cap)

        result: dict = {
            "displayData": display_rows,
            # Local parity (getDataObject): true when the pipeline CONTAINS a
            # named filter, even if it was skipped / had no active selection.
            "isSubset": display.contains_named_filter,
            "aggregated": display.aggregated or display.kde_post is not None,
        }
        if truncated_at is not None:
            result["truncated"] = {"cap": truncated_at, "sampled": False}

        if display.contains_named_filter and not display_data_only:
            extent = compiler.compile(sources, transformation, skip_named_filters=True)
            extent_rows, _ = self._execute(extent, row_cap=cap)
            result["extent"] = extent_rows
        return result

    # ── internals ────────────────────────────────────────────────────────────

    def _columns_of(self, entity: str) -> list:
        """Cached physical column names for an entity, in table order
        (DESCRIBE). Order matters: the compiler emits explicit select lists
        from it, so a set would make the generated SQL nondeterministic."""
        if entity not in self._columns_cache:
            from .introspect import _describe

            table = self.table_map[entity]
            self._columns_cache[entity] = [
                name for name, _ in _describe(self.connector, table)
            ]
        return self._columns_cache[entity]

    def _dimensions_of(self, entity: str) -> list | None:
        """Declared cube dimensions for an entity, or None if it isn't a cube.

        Cube roles can't be introspected from the database — a marginal row
        looks like any other row with nulls in it — so they come from the
        configured schemas, same as primaryKey/foreignKeys.
        """
        dimensions = self.entity_schemas.get(entity, {}).get("udi:dimensions")
        return list(dimensions) if dimensions else None

    def _execute(
        self, compiled, offset: int = 0, row_cap: int | None = None
    ) -> tuple[list[dict], int | None]:
        """Rows, and the cap they were cut at (None when they were not)."""
        # Aggregated results are small by construction. A kde's output is too,
        # but its input is raw rows, so it is capped like them.
        if compiled.kde_post:
            cap, offset = KDE_ROW_CAP, 0
        else:
            cap = None if compiled.aggregated else (row_cap or self.row_cap)
        if cap is not None:
            # Re-emit with LIMIT; compile() built the SQL without one.
            sql = f"{compiled.sql} LIMIT {cap + 1}"
            if offset > 0:
                sql += f" OFFSET {int(offset)}"
        else:
            sql = compiled.sql
        try:
            rows = self.connector.execute(sql, compiled.params)
        except Exception:
            # The SQL is the only thing that identifies which compiled shape a
            # backend rejected, and `run_batch` reports the driver's message
            # alone. Server-side log, never the response: it names tables.
            logger.error("query failed; SQL was: %s", sql)
            raise
        truncated = cap is not None and len(rows) > cap
        if truncated:
            rows = rows[:cap]
        if compiled.kde_post:
            rows = self._apply_kde(rows, compiled.kde_post)
        return rows, cap if truncated else None

    @staticmethod
    def _apply_kde(rows: list[dict], post) -> list[dict]:
        """Per-partition Gaussian KDE over the fetched rows — the Python
        analogue of the toolkit's fast-kde pass."""
        groups: dict[tuple, list[float]] = {}
        for row in rows:
            key = tuple(row.get(g) for g in post.groupby)
            value = row.get(post.field)
            if isinstance(value, (int, float)):
                groups.setdefault(key, []).append(float(value))
        out: list[dict] = []
        for key, values in groups.items():
            for sample, density in gaussian_kde(
                values, bandwidth=post.bandwidth, samples=post.samples
            ):
                item = dict(zip(post.groupby, key))
                item[post.output_sample] = sample
                item[post.output_density] = density
                out.append(item)
        return out
