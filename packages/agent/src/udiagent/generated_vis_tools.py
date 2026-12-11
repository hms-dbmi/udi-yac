"""
Auto-generated visualization tool definitions.

Generated from: src/udiagent/data/skills/template_visualizations.json
Tools: 86

Schema-independent: tool params are free-form strings resolved against the
per-request data schema at runtime (see vis_generate._execute_generate).
TOOL_TAGS maps each tool to its template tags for per-request selection.
TOOL_TEXT carries the user-facing title/summary templates.

DO NOT EDIT — regenerate with: python scripts/regenerate_vis_tools.py
"""


# Spec template strings (indexed by position)
TEMPLATES = ['{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F>"}, {"rollup": {"<E> count": '
 '{"op": "count"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": "<F>", "type": '
 '"nominal"}, {"encoding": "y", "field": "<E> count", "type": "quantitative"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F>"}, {"rollup": {"<E> count": '
 '{"op": "count"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": "<E> count", "type": '
 '"quantitative"}, {"encoding": "y", "field": "<F>", "type": "nominal"}]}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"join": {"on": ["<E1.r.E2.id.from>", "<E1.r.E2.id.to>"]}, "in": ["<E1>", "<E2>"], "out": "<E1>__<E2>"}, '
 '{"groupby": "<E2.F>"}, {"rollup": {"<E1> count": {"op": "count"}}}], "representation": {"mark": "bar", "mapping": '
 '[{"encoding": "x", "field": "<E2.F>", "type": "nominal"}, {"encoding": "y", "field": "<E1> count", "type": '
 '"quantitative"}]}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"join": {"on": ["<E1.r.E2.id.from>", "<E1.r.E2.id.to>"]}, "in": ["<E1>", "<E2>"], "out": "<E1>__<E2>"}, '
 '{"groupby": "<E2.F>"}, {"rollup": {"<E1> count": {"op": "count"}}}], "representation": {"mark": "bar", "mapping": '
 '[{"encoding": "x", "field": "<E1> count", "type": "quantitative"}, {"encoding": "y", "field": "<E2.F>", "type": '
 '"nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D>"}], "representation": '
 '{"mark": "bar", "mapping": [{"encoding": "x", "field": "<M>", "type": "quantitative"}, {"encoding": "y", "field": '
 '"<D:n>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D>"}], "representation": '
 '{"mark": "bar", "mapping": [{"encoding": "x", "field": "<D:q>", "type": "quantitative"}, {"encoding": "y", "field": '
 '"<M>", "type": "quantitative"}]}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"join": {"on": ["<E1.r.E2.id.from>", "<E1.r.E2.id.to>"]}, "in": ["<E1>", "<E2>"], "out": "<E1>__<E2>"}, '
 '{"groupby": ["<E2.F2>", "<E1.F1>"]}, {"rollup": {"count <E1>": {"op": "count"}}}], "representation": {"mark": "bar", '
 '"mapping": [{"encoding": "y", "field": "count <E1>", "type": "quantitative"}, {"encoding": "color", "field": '
 '"<E2.F2>", "type": "nominal"}, {"encoding": "x", "field": "<E1.F1>", "type": "nominal"}]}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"join": {"on": ["<E1.r.E2.id.from>", "<E1.r.E2.id.to>"]}, "in": ["<E1>", "<E2>"], "out": "<E1>__<E2>"}, '
 '{"groupby": ["<E2.F2>", "<E1.F1>"]}, {"rollup": {"count <E1>": {"op": "count"}}}], "representation": {"mark": "bar", '
 '"mapping": [{"encoding": "x", "field": "count <E1>", "type": "quantitative"}, {"encoding": "color", "field": '
 '"<E1.F1>", "type": "nominal"}, {"encoding": "y", "field": "<E2.F2>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": ["<F2>", "<F1>"]}, {"rollup": '
 '{"count <E>": {"op": "count"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "y", "field": "count '
 '<E>", "type": "quantitative"}, {"encoding": "color", "field": "<F1>", "type": "nominal"}, {"encoding": "x", "field": '
 '"<F2>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": ["<F1>", "<F2>"]}, {"rollup": '
 '{"count <E>": {"op": "count"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": "count '
 '<E>", "type": "quantitative"}, {"encoding": "color", "field": "<F1>", "type": "nominal"}, {"encoding": "y", "field": '
 '"<F2>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D1,D2>"}], '
 '"representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": "<D1:n>", "type": "nominal"}, {"encoding": '
 '"y", "field": "<M>", "type": "quantitative"}, {"encoding": "color", "field": "<D2:n>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": ["<F1>", "<F2>"]}, {"rollup": '
 '{"count <E>": {"op": "count"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "y", "field": "count '
 '<E>", "type": "quantitative"}, {"encoding": "xOffset", "field": "<F1>", "type": "nominal"}, {"encoding": "color", '
 '"field": "<F1>", "type": "nominal"}, {"encoding": "x", "field": "<F2>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": ["<F1>", "<F2>"]}, {"rollup": '
 '{"count <E>": {"op": "count"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": "count '
 '<E>", "type": "quantitative"}, {"encoding": "yOffset", "field": "<F1>", "type": "nominal"}, {"encoding": "color", '
 '"field": "<F1>", "type": "nominal"}, {"encoding": "y", "field": "<F2>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D1,D2>"}], '
 '"representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": "<D1:n>", "type": "nominal"}, {"encoding": '
 '"y", "field": "<M>", "type": "quantitative"}, {"encoding": "xOffset", "field": "<D2:n>", "type": "nominal"}, '
 '{"encoding": "color", "field": "<D2:n>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F2>", "out": "groupCounts"}, '
 '{"rollup": {"<F2>_count": {"op": "count"}}}, {"groupby": ["<F1>", "<F2>"], "in": "<E>"}, {"rollup": '
 '{"<F1>_and_<F2>_count": {"op": "count"}}}, {"join": {"on": "<F2>"}, "in": ["<E>", "groupCounts"], "out": '
 '"datasets"}, {"derive": {"proportion": {"op": "/", "left": {"field": "<F1>_and_<F2>_count"}, "right": {"field": '
 '"<F2>_count"}}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "y", "field": "proportion", "type": '
 '"quantitative"}, {"encoding": "color", "field": "<F1>", "type": "nominal"}, {"encoding": "x", "field": "<F2>", '
 '"type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F2>", "out": "groupCounts"}, '
 '{"rollup": {"<F2>_count": {"op": "count"}}}, {"groupby": ["<F1>", "<F2>"], "in": "<E>"}, {"rollup": '
 '{"<F1>_and_<F2>_count": {"op": "count"}}}, {"join": {"on": "<F2>"}, "in": ["<E>", "groupCounts"], "out": '
 '"datasets"}, {"derive": {"proportion": {"op": "/", "left": {"field": "<F1>_and_<F2>_count"}, "right": {"field": '
 '"<F2>_count"}}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": "proportion", "type": '
 '"quantitative"}, {"encoding": "color", "field": "<F1>", "type": "nominal"}, {"encoding": "y", "field": "<F2>", '
 '"type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D1,D2>"}, {"groupby": '
 '"<D1>", "out": "groupTotals"}, {"rollup": {"axis_total": {"op": "sum", "field": "<M>"}}}, {"groupby": ["<D2>", '
 '"<D1>"], "in": "<E>"}, {"rollup": {"cell_total": {"op": "sum", "field": "<M>"}}}, {"join": {"on": "<D1>"}, "in": '
 '["<E>", "groupTotals"], "out": "datasets"}, {"derive": {"proportion": {"op": "/", "left": {"field": "cell_total"}, '
 '"right": {"field": "axis_total"}}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": '
 '"<D1:n>", "type": "nominal"}, {"encoding": "y", "field": "proportion", "type": "quantitative"}, {"encoding": '
 '"color", "field": "<D2:n>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F2>"}, {"rollup": {"minimum <F1>": '
 '{"op": "min", "field": "<F1:q>"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": '
 '"minimum <F1>", "type": "quantitative"}, {"encoding": "y", "field": "<F2>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F2>"}, {"rollup": {"minimum <F1>": '
 '{"op": "min", "field": "<F1:q>"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": '
 '"<F2>", "type": "nominal"}, {"encoding": "y", "field": "minimum <F1>", "type": "quantitative"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F2>"}, {"rollup": {"maximum <F1>": '
 '{"op": "max", "field": "<F1:q>"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": '
 '"maximum <F1>", "type": "quantitative"}, {"encoding": "y", "field": "<F2>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F2>"}, {"rollup": {"maximum <F1>": '
 '{"op": "max", "field": "<F1:q>"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": '
 '"<F2>", "type": "nominal"}, {"encoding": "y", "field": "maximum <F1>", "type": "quantitative"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F2>"}, {"rollup": {"average <F1>": '
 '{"op": "mean", "field": "<F1:q>"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": '
 '"average <F1>", "type": "quantitative"}, {"encoding": "y", "field": "<F2>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F2>"}, {"rollup": {"average <F1>": '
 '{"op": "mean", "field": "<F1:q>"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": '
 '"<F2>", "type": "nominal"}, {"encoding": "y", "field": "average <F1>", "type": "quantitative"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F2>"}, {"rollup": {"median <F1>": '
 '{"op": "median", "field": "<F1:q>"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": '
 '"median <F1>", "type": "quantitative"}, {"encoding": "y", "field": "<F2>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F2>"}, {"rollup": {"median <F1>": '
 '{"op": "median", "field": "<F1:q>"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": '
 '"<F2>", "type": "nominal"}, {"encoding": "y", "field": "median <F1>", "type": "quantitative"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F2>"}, {"rollup": {"total <F1>": '
 '{"op": "sum", "field": "<F1:q>"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": "total '
 '<F1>", "type": "quantitative"}, {"encoding": "y", "field": "<F2>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F2>"}, {"rollup": {"total <F1>": '
 '{"op": "sum", "field": "<F1:q>"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": '
 '"<F2>", "type": "nominal"}, {"encoding": "y", "field": "total <F1>", "type": "quantitative"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "representation": {"mark": "point", "mapping": [{"encoding": "x", '
 '"field": "<F1>", "type": "quantitative"}, {"encoding": "y", "field": "<F2>", "type": "quantitative"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": ["<F1>", "<F2>"]}, {"rollup": '
 '{"count": {"op": "count"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": "<F1>", '
 '"type": "nominal"}, {"encoding": "y", "field": "count", "type": "quantitative"}, {"encoding": "color", "field": '
 '"<F2>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": ["<F1>", "<F2>"]}, {"rollup": '
 '{"count": {"op": "count"}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": "count", '
 '"type": "quantitative"}, {"encoding": "y", "field": "<F1>", "type": "nominal"}, {"encoding": "color", "field": '
 '"<F2>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F>"}, {"rollup": {"<E> count": '
 '{"op": "count"}}}], "representation": {"mark": "arc", "mapping": [{"encoding": "theta", "field": "<E> count", '
 '"type": "quantitative", "domainWhenFiltered": "filtered"}, {"encoding": "color", "field": "<F>", "type": '
 '"nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": "<F>"}, {"rollup": {"<E> count": '
 '{"op": "count"}}}], "representation": {"mark": "arc", "mapping": [{"encoding": "theta", "field": "<E> count", '
 '"type": "quantitative", "domainWhenFiltered": "filtered"}, {"encoding": "color", "field": "<F>", "type": "nominal"}, '
 '{"encoding": "radius", "value": 60}, {"encoding": "radius2", "value": 80}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D>"}], "representation": '
 '{"mark": "arc", "mapping": [{"encoding": "theta", "field": "<M>", "type": "quantitative"}, {"encoding": "color", '
 '"field": "<D:n>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D>"}], "representation": '
 '{"mark": "arc", "mapping": [{"encoding": "theta", "field": "<M>", "type": "quantitative"}, {"encoding": "color", '
 '"field": "<D:n>", "type": "nominal"}, {"encoding": "radius", "value": 60}, {"encoding": "radius2", "value": 80}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"rollup": {"<E> Records": {"op": "count"}}}]}',
 '{"source": {"name": "<E>", "source": "<E.url>"}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"join": {"on": ["<E1.r.E2.id.from>", "<E1.r.E2.id.to>"]}, "in": ["<E1>", "<E2>"], "out": "<E1>__<E2>"}]}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"join": {"on": ["<E1.r.E2.id.from>", "<E1.r.E2.id.to>"]}, "in": ["<E1>", "<E2>"], "out": "<E1>__<E2>"}, '
 '{"groupby": "<E1.r.E2.id.from>"}, {"rollup": {"<E1> count": {"op": "count"}}}, {"orderby": {"field": "<E1> count", '
 '"order": "desc"}}, {"derive": {"rank": {"window": "rank"}}}, {"derive": {"most frequent": {"if": {"op": "==", '
 '"left": {"field": "rank"}, "right": {"literal": 1}}, "then": {"literal": "yes"}, "else": {"literal": "no"}}}}], '
 '"representation": [{"mark": "row", "mapping": [{"encoding": "x", "field": "<E1> count", "mark": "bar", "type": '
 '"quantitative", "domain": {"min": 0}}, {"encoding": "color", "column": "<E1> count", "mark": "bar", "field": "most '
 'frequent", "type": "nominal", "domain": ["yes", "no"], "range": ["#FFA500", "#c6cfd8"]}]}, {"mark": "row", '
 '"mapping": {"encoding": "text", "field": "*", "mark": "text", "type": "nominal"}}]}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": {"op": "!=", "left": {"field": '
 '"<F>"}, "right": {"literal": null}}}, {"orderby": {"field": "<F>", "order": "desc"}}, {"derive": {"largest": {"if": '
 '{"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": {"literal": "largest"}, "else": '
 '{"literal": "not"}}}}], "representation": {"mark": "row", "mapping": [{"encoding": "x", "field": "<F>", "mark": '
 '"bar", "type": "quantitative"}, {"encoding": "color", "column": "<F>", "mark": "bar", "field": "largest", "type": '
 '"nominal", "domain": ["largest", "not"], "range": ["#FFA500", "c6cfd8"]}, {"encoding": "text", "field": "*", "mark": '
 '"text", "type": "nominal"}]}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"join": {"on": ["<E1.r.E2.id.from>", "<E1.r.E2.id.to>"]}, "in": ["<E1>", "<E2>"], "out": "<E1>__<E2>"}, '
 '{"groupby": "<E1.r.E2.id.from>"}, {"rollup": {"Largest <E1.F>": {"op": "max", "field": "<E1.F:q>"}}}, {"filter": '
 '{"op": "!=", "left": {"field": "Largest <E1.F>"}, "right": {"literal": null}}}, {"orderby": {"field": "Largest '
 '<E1.F>", "order": "desc"}}, {"derive": {"rank": {"window": "rank"}}}, {"derive": {"largest": {"if": {"op": "==", '
 '"left": {"field": "rank"}, "right": {"literal": 1}}, "then": {"literal": "yes"}, "else": {"literal": "no"}}}}], '
 '"representation": {"mark": "row", "mapping": [{"encoding": "x", "field": "Largest <E1.F>", "mark": "bar", "type": '
 '"quantitative"}, {"encoding": "color", "column": "Largest <E1.F>", "mark": "bar", "field": "largest", "type": '
 '"nominal", "domain": ["yes", "no"], "range": ["#FFA500", "#c6cfd8"]}, {"encoding": "text", "field": "*", "mark": '
 '"text", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": {"op": "!=", "left": {"field": '
 '"<F>"}, "right": {"literal": null}}}, {"orderby": {"field": "<F:q>", "order": "asc"}}, {"derive": {"smallest": '
 '{"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": {"literal": "smallest"}, "else": '
 '{"literal": "not"}}}}], "representation": {"mark": "row", "mapping": [{"encoding": "color", "column": "<F>", "mark": '
 '"rect", "orderby": "<F>", "field": "smallest", "type": "nominal", "domain": ["smallest", "not"], "range": '
 '["#ffdb9a", "white"]}, {"encoding": "text", "field": "*", "mark": "text", "type": "nominal"}]}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"join": {"on": ["<E1.r.E2.id.from>", "<E1.r.E2.id.to>"]}, "in": ["<E1>", "<E2>"], "out": "<E1>__<E2>"}, '
 '{"groupby": "<E1.r.E2.id.from>"}, {"rollup": {"Smallest <E1.F>": {"op": "min", "field": "<E1.F:q>"}}}, {"filter": '
 '{"op": "!=", "left": {"field": "Smallest <E1.F>"}, "right": {"literal": null}}}, {"orderby": {"field": "Smallest '
 '<E1.F>", "order": "asc"}}, {"derive": {"rank": {"window": "rank"}}}, {"derive": {"smallest": {"if": {"op": "==", '
 '"left": {"field": "rank"}, "right": {"literal": 1}}, "then": {"literal": "yes"}, "else": {"literal": "no"}}}}], '
 '"representation": {"mark": "row", "mapping": [{"encoding": "color", "column": "Smallest <E1.F>", "mark": "bar", '
 '"orderby": "Smallest <E1.F>", "field": "smallest", "type": "nominal", "domain": ["yes", "no"], "range": ["#ffdb9a", '
 '"white"]}, {"encoding": "text", "field": "*", "mark": "text", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": {"op": "!=", "left": {"field": '
 '"<F>"}, "right": {"literal": null}}}, {"orderby": {"field": "<F>", "order": "asc"}}], "representation": {"mark": '
 '"row", "mapping": [{"encoding": "x", "column": "<F>", "mark": "bar", "field": "<F>", "type": "quantitative", '
 '"range": {"min": 0.2, "max": 1}}, {"encoding": "text", "field": "*", "mark": "text", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": {"op": "!=", "left": {"field": '
 '"<F>"}, "right": {"literal": null}}}, {"rollup": {"<F> min": {"op": "min", "field": "<F:q>"}, "<F> max": {"op": '
 '"max", "field": "<F:q>"}}}], "representation": {"mark": "row", "mapping": [{"encoding": "text", "field": "<F> min", '
 '"mark": "text", "type": "nominal"}, {"encoding": "text", "field": "<F> max", "mark": "text", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": {"op": "!=", "left": {"field": '
 '"<F>"}, "right": {"literal": null}}}, {"groupby": "<F:n>"}, {"rollup": {"count": {"op": "count"}}}, {"orderby": '
 '{"field": "count", "order": "desc"}}], "representation": {"mark": "row", "mapping": [{"encoding": "text", "field": '
 '"<F>", "mark": "text", "type": "nominal"}, {"encoding": "x", "column": "count", "field": "count", "mark": "bar", '
 '"type": "quantitative", "range": {"min": 0.1, "max": 1}}, {"encoding": "text", "column": "count", "field": "count", '
 '"mark": "text", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": {"op": "!=", "left": {"field": '
 '"<F1>"}, "right": {"literal": null}}}, {"groupby": "<F2>"}, {"rollup": {"<F1> min": {"op": "min", "field": '
 '"<F1:q>"}, "<F1> max": {"op": "max", "field": "<F1:q>"}}}, {"derive": {"range": {"op": "-", "left": {"field": "<F1> '
 'max"}, "right": {"field": "<F1> min"}}}}, {"orderby": {"field": "range", "order": "desc"}}], "representation": '
 '{"mark": "row", "mapping": [{"encoding": "text", "field": "<F2>", "mark": "text", "type": "nominal"}, {"encoding": '
 '"text", "field": "<F1> min", "mark": "text", "type": "nominal"}, {"encoding": "x", "column": "range", "mark": "bar", '
 '"field": "<F1> min", "type": "quantitative", "domain": {"numberFields": ["<F1> min", "<F1> max"]}}, {"encoding": '
 '"x2", "column": "range", "mark": "bar", "field": "<F1> max", "type": "quantitative", "domain": {"numberFields": '
 '["<F1> min", "<F1> max"]}}, {"encoding": "text", "field": "<F1> max", "mark": "text", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": {"field": "<F>"}}, {"groupby": '
 '"<F>"}, {"rollup": {"count": {"op": "count"}}}, {"orderby": {"field": "count", "order": "desc"}}, {"derive": '
 '{"rank": {"window": "rank"}}}, {"derive": {"most frequent": {"if": {"op": "==", "left": {"field": "rank"}, "right": '
 '{"literal": 1}}, "then": {"literal": "yes"}, "else": {"literal": "no"}}}}], "representation": {"mark": "row", '
 '"mapping": [{"encoding": "color", "column": "<F>", "mark": "bar", "orderby": "<F>", "field": "most frequent", '
 '"type": "nominal", "domain": ["yes", "no"], "range": ["#ffdb9a", "white"]}, {"encoding": "text", "field": "<F>", '
 '"mark": "text", "type": "nominal"}, {"encoding": "x", "column": "count", "field": "count", "mark": "bar", "type": '
 '"quantitative", "domain": {"min": 0}}, {"encoding": "color", "column": "count", "mark": "bar", "field": "most '
 'frequent", "type": "nominal", "domain": ["yes", "no"], "range": ["#FFA500", "#c6cfd8"]}, {"encoding": "text", '
 '"column": "count", "field": "count", "mark": "text", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL>"}], "representation": '
 '{"mark": "row", "mapping": {"encoding": "text", "field": "<M>", "mark": "text", "type": "nominal"}}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D>"}, {"orderby": '
 '{"field": "<M>", "order": "desc"}}], "representation": {"mark": "row", "mapping": [{"encoding": "text", "field": '
 '"<D:n>", "mark": "text", "type": "nominal"}, {"encoding": "x", "column": "<M>", "field": "<M>", "mark": "bar", '
 '"type": "quantitative", "range": {"min": 0.1, "max": 1}}, {"encoding": "text", "column": "<M>", "field": "<M>", '
 '"mark": "text", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": {"op": "!=", "left": {"field": '
 '"<F>"}, "right": {"literal": null}}}, {"orderby": {"field": "<F>", "order": "asc"}}, {"derive": {"total": {"agg": '
 '"count"}}}, {"derive": {"percentile": {"rolling": {"expression": {"op": "/", "left": {"agg": "count"}, "right": '
 '{"field": "total"}}}}}}, {"orderby": {"field": "percentile", "order": "asc"}}], "representation": {"mark": "line", '
 '"mapping": [{"encoding": "x", "field": "<F>", "type": "quantitative"}, {"encoding": "y", "field": "percentile", '
 '"type": "quantitative"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": {"op": "!=", "left": {"field": '
 '"<F1>"}, "right": {"literal": null}}}, {"groupby": "<F2>"}, {"orderby": {"field": "<F1>", "order": "asc"}}, '
 '{"derive": {"total": {"agg": "count"}}}, {"derive": {"percentile": {"rolling": {"expression": {"op": "/", "left": '
 '{"agg": "count"}, "right": {"field": "total"}}}}}}, {"orderby": {"field": "percentile", "order": "asc"}}], '
 '"representation": {"mark": "line", "mapping": [{"encoding": "x", "field": "<F1>", "type": "quantitative"}, '
 '{"encoding": "y", "field": "percentile", "type": "quantitative"}, {"encoding": "color", "field": "<F2>", "type": '
 '"nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D>"}, {"orderby": '
 '{"field": "<D>", "order": "asc"}}], "representation": {"mark": "line", "mapping": [{"encoding": "x", "field": '
 '"<D:o>", "type": "ordinal"}, {"encoding": "y", "field": "<M>", "type": "quantitative"}]}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"derive": {"censor day": {"if": {"op": "==", "left": {"field": "<E2.F2:n>"}, "right": {"literal": "<V3>"}}, '
 '"then": {"field": "<E2.F3:q>"}, "else": {"literal": null}}}, "in": "<E2>", "out": "<E2>__c"}, {"groupby": '
 '"<E2.F1:n>", "in": "<E2>__c"}, {"rollup": {"censor day": {"op": "max", "field": "censor day"}}, "in": "<E2>__c", '
 '"out": "<E2>__by_subject"}, {"join": {"on": ["<E1.F1>", "<E2.F1>"], "kind": "left"}, "in": ["<E1>", '
 '"<E2>__by_subject"], "out": "<E1>__cens"}, {"filter": {"op": "!=", "left": {"field": "<E1.F3:q>"}, "right": '
 '{"literal": null}}}, {"derive": {"start day": {"if": {"op": "==", "left": {"field": "<E1.F2:n>"}, "right": '
 '{"literal": "<V1>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": null}}, "end day": {"if": {"op": "==", '
 '"left": {"field": "<E1.F2>"}, "right": {"literal": "<V2:list>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": '
 'null}}}}, {"groupby": "<E1.F1:n>"}, {"rollup": {"start day": {"op": "min", "field": "start day"}, "end day": {"op": '
 '"min", "field": "end day"}, "censor day": {"op": "max", "field": "censor day"}}}, {"filter": {"op": "!=", "left": '
 '{"field": "start day"}, "right": {"literal": null}}}, {"derive": {"died": {"if": {"op": "!=", "left": {"field": "end '
 'day"}, "right": {"literal": null}}, "then": {"literal": 1}, "else": {"literal": 0}}, "censored last": {"if": {"op": '
 '"!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"literal": 0}, "else": {"literal": 1}}, '
 '"survival days": {"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"op": "-", '
 '"left": {"field": "end day"}, "right": {"field": "start day"}}, "else": {"if": {"op": "!=", "left": {"field": '
 '"censor day"}, "right": {"literal": null}}, "then": {"op": "-", "left": {"field": "censor day"}, "right": {"field": '
 '"start day"}}, "else": {"literal": 0}}}}}, {"filter": {"op": ">=", "left": {"field": "survival days"}, "right": '
 '{"literal": 0}}}, {"derive": {"survival years": {"op": "/", "left": {"field": "survival days"}, "right": {"literal": '
 '365.25}}}}, {"derive": {"censor year": {"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": '
 'null}}, "then": {"literal": null}, "else": {"if": {"op": "!=", "left": {"field": "censor day"}, "right": {"literal": '
 'null}}, "then": {"field": "survival years"}, "else": {"literal": null}}}}}, {"derive": {"cohort end": {"agg": "max", '
 '"field": "survival years"}}}, {"derive": {"subjects": {"agg": "count"}, "deaths": {"agg": "sum", "field": "died"}}}, '
 '{"orderby": {"field": ["survival years", "censored last", "<E1.F1>"], "order": "asc"}}, {"derive": {"at risk": '
 '{"op": "+", "left": {"op": "-", "left": {"field": "subjects"}, "right": {"window": "rank"}}, "right": {"literal": '
 '1}}}}, {"derive": {"km factor": {"op": "-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": "died"}, '
 '"right": {"field": "at risk"}}}}}, {"derive": {"km log": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": '
 '"km factor"}, "right": {"literal": 0}}, "then": {"field": "km factor"}, "else": {"literal": 1}}]}, "km exhausted": '
 '{"if": {"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"literal": 1}}}}, {"derive": {"greenwood term": {"if": {"op": ">", "left": {"field": "at risk"}, "right": {"field": '
 '"died"}}, "then": {"op": "/", "left": {"field": "died"}, "right": {"op": "*", "left": {"field": "at risk"}, "right": '
 '{"op": "-", "left": {"field": "at risk"}, "right": {"field": "died"}}}}, "else": {"literal": 0}}}}, {"derive": {"km '
 'log sum": {"rolling": {"expression": {"agg": "sum", "field": "km log"}}}, "km exhausted so far": {"rolling": '
 '{"expression": {"agg": "sum", "field": "km exhausted"}}}, "greenwood sum": {"rolling": {"expression": {"agg": "sum", '
 '"field": "greenwood term"}}}, "events so far": {"rolling": {"expression": {"agg": "sum", "field": "died"}}}}}, '
 '{"derive": {"km percentage": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, '
 '"then": {"literal": 0}, "else": {"op": "*", "left": {"fn": "exp", "args": [{"field": "km log sum"}]}, "right": '
 '{"literal": 100}}}}}, {"derive": {"basic percentage": {"op": "*", "left": {"op": "-", "left": {"literal": 1}, '
 '"right": {"op": "/", "left": {"field": "events so far"}, "right": {"field": "subjects"}}}, "right": {"literal": '
 '100}}, "kaplan meier": "<ESTIMATOR>"}}, {"derive": {"survival percentage": {"if": {"op": "==", "left": {"field": '
 '"kaplan meier"}, "right": {"literal": 1}}, "then": {"field": "km percentage"}, "else": {"field": "basic '
 'percentage"}}}}, {"derive": {"km log se": {"op": "/", "left": {"fn": "exp", "args": [{"op": "*", "left": {"fn": '
 '"log", "args": [{"if": {"op": ">", "left": {"field": "greenwood sum"}, "right": {"literal": 0}}, "then": {"field": '
 '"greenwood sum"}, "else": {"literal": 1}}]}, "right": {"literal": 0.5}}]}, "right": {"if": {"op": "<", "left": '
 '{"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "-", "left": {"literal": 0}, "right": {"field": '
 '"km log sum"}}, "else": {"literal": 1}}}}}, {"derive": {"ci requested": "<CI>"}}, {"derive": {"ci lower": {"if": '
 '{"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": {"literal": 1}}, "right": {"op": "==", '
 '"left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": {"op": ">", "left": {"field": "km '
 'exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"if": {"op": "<", "left": {"field": '
 '"km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": {"literal": 1.959963984540054}, '
 '"right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": {"field": "km percentage"}}}, "else": '
 '{"literal": null}}, "ci upper": {"if": {"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": '
 '{"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": '
 '{"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": '
 '"exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"literal": -1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": '
 '{"field": "km percentage"}}}, "else": {"literal": null}}}}, {"derive": {"horizon years": "<HORIZON>"}}, {"derive": '
 '{"horizon time": {"op": "*", "left": {"field": "horizon years"}, "right": {"literal": 1}}}}, {"derive": {"curve '
 'cut": {"if": {"op": ">", "left": {"field": "cohort end"}, "right": {"field": "horizon time"}}, "then": {"literal": '
 '1}, "else": {"literal": 0}}}}, {"filter": {"op": "<=", "left": {"field": "survival years"}, "right": {"field": '
 '"horizon time"}}}, {"derive": {"curve end": {"agg": "max", "field": "survival years"}, "events in window": {"agg": '
 '"sum", "field": "died"}}}, {"derive": {"final percentage": {"agg": "min", "field": "survival percentage"}}}, '
 '{"derive": {"label year": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": '
 '{"field": "curve end"}, "else": {"literal": null}}}}, {"derive": {"full survival": {"literal": 100}}}, {"derive": '
 '{"first year": {"agg": "min", "field": "survival years"}}}, {"derive": {"first percentage": {"agg": "max", "field": '
 '"survival percentage"}}}, {"derive": {"lead year": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 1}}, "then": {"literal": 0}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}}, "drop year": {"if": {"op": "<=", '
 '"left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}, '
 '"drop percentage": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": {"field": "full '
 'survival"}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": '
 '"first percentage"}, "else": {"literal": null}}}}}, {"derive": {"_label_offset": {"op": "+", "left": {"field": '
 '"final percentage"}, "right": {"literal": 0.5}}}}, {"derive": {"final survival": {"op": "-", "left": {"field": '
 '"_label_offset"}, "right": {"op": "%", "left": {"field": "_label_offset"}, "right": {"literal": 1}}}}}, {"derive": '
 '{"final label": {"concat": [{"field": "final survival"}, {"literal": "%"}, {"if": {"op": "==", "left": {"field": '
 '"curve cut"}, "right": {"literal": 1}}, "then": {"concat": [{"literal": " at "}, {"field": "horizon years"}, '
 '{"literal": "y"}]}, "else": {"literal": ""}}, {"literal": " (n="}, {"field": "subjects"}, {"literal": ", "}, '
 '{"field": "events in window"}, {"literal": " events)"}]}}}, {"derive": {"label year above": {"if": {"op": ">=", '
 '"left": {"field": "final percentage"}, "right": {"literal": 85}}, "then": {"literal": null}, "else": {"field": '
 '"label year"}}, "label year below": {"if": {"op": ">=", "left": {"field": "final percentage"}, "right": {"literal": '
 '85}}, "then": {"field": "label year"}, "else": {"literal": null}}}}], "representation": [{"mark": "line", "mapping": '
 '[{"encoding": "x", "field": "lead year", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, '
 '{"encoding": "y", "field": "full survival", "type": "quantitative", "domain": {"min": 0, "max": 100}}]}, {"mark": '
 '"line", "mapping": [{"encoding": "x", "field": "drop year", "type": "quantitative", "title": "survival years", '
 '"domain": {"min": 0}}, {"encoding": "y", "field": "drop percentage", "type": "quantitative", "domain": {"min": 0, '
 '"max": 100}}]}, {"mark": "area", "mapping": [{"encoding": "x", "field": "survival years", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "ci lower", "type": "quantitative", '
 '"domain": {"min": 0, "max": 100}, "title": "survival (%)"}, {"encoding": "y2", "field": "ci upper", "type": '
 '"quantitative"}, {"encoding": "opacity", "value": 0.12}], "interpolate": "step-after"}, {"mark": "line", "mapping": '
 '[{"encoding": "x", "field": "survival years", "type": "quantitative", "title": "survival years", "domain": {"min": '
 '0}}, {"encoding": "y", "field": "survival percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}, '
 '"title": "survival (%)"}], "interpolate": "step-after"}, {"mark": "point", "mapping": [{"encoding": "x", "field": '
 '"censor year", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": '
 '"survival percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "shape", "value": '
 '"M-0.09,-0.5L0.09,-0.5L0.09,0.5L-0.09,0.5Z"}, {"encoding": "size", "value": 500}]}, {"mark": "text", "mapping": '
 '[{"encoding": "x", "field": "label year above", "type": "quantitative", "title": "survival years", "domain": {"min": '
 '0}}, {"encoding": "y", "field": "final percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, '
 '{"encoding": "text", "field": "final label", "type": "nominal"}], "align": "right", "dy": -9, "stroke": "white", '
 '"strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}, {"mark": "text", "mapping": [{"encoding": "x", "field": '
 '"label year below", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", '
 '"field": "final percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "text", '
 '"field": "final label", "type": "nominal"}], "align": "right", "dy": 10, "stroke": "white", "strokeWidth": 3, '
 '"strokeOpacity": 0.7, "avoidOverlap": 8}]}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"derive": {"censor day": {"if": {"op": "==", "left": {"field": "<E2.F2:n>"}, "right": {"literal": "<V3>"}}, '
 '"then": {"field": "<E2.F3:q>"}, "else": {"literal": null}}}, "in": "<E2>", "out": "<E2>__c"}, {"groupby": '
 '"<E2.F1:n>", "in": "<E2>__c"}, {"rollup": {"censor day": {"op": "max", "field": "censor day"}}, "in": "<E2>__c", '
 '"out": "<E2>__by_subject"}, {"join": {"on": ["<E1.F1>", "<E2.F1>"], "kind": "left"}, "in": ["<E1>", '
 '"<E2>__by_subject"], "out": "<E1>__cens"}, {"filter": {"op": "!=", "left": {"field": "<E1.F3:q>"}, "right": '
 '{"literal": null}}}, {"derive": {"start day": {"if": {"op": "==", "left": {"field": "<E1.F2:n>"}, "right": '
 '{"literal": "<V1>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": null}}, "end day": {"if": {"op": "==", '
 '"left": {"field": "<E1.F2>"}, "right": {"literal": "<V2:list>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": '
 'null}}, "baseline stratum": {"if": {"op": "==", "left": {"field": "<E1.F2>"}, "right": {"literal": "<V1>"}}, "then": '
 '{"field": "<E1.F4:n>"}, "else": {"literal": null}}}}, {"groupby": "<E1.F1:n>"}, {"rollup": {"start day": {"op": '
 '"min", "field": "start day"}, "end day": {"op": "min", "field": "end day"}, "censor day": {"op": "max", "field": '
 '"censor day"}, "<E1.F4>": {"op": "max", "field": "baseline stratum"}}}, {"filter": {"op": "!=", "left": {"field": '
 '"start day"}, "right": {"literal": null}}}, {"filter": {"op": "!=", "left": {"field": "<E1.F4>"}, "right": '
 '{"literal": null}}}, {"derive": {"stratum": "<GROUP:E1.F4>"}}, {"filter": {"op": "!=", "left": {"field": "stratum"}, '
 '"right": {"literal": null}}}, {"derive": {"died": {"if": {"op": "!=", "left": {"field": "end day"}, "right": '
 '{"literal": null}}, "then": {"literal": 1}, "else": {"literal": 0}}, "censored last": {"if": {"op": "!=", "left": '
 '{"field": "end day"}, "right": {"literal": null}}, "then": {"literal": 0}, "else": {"literal": 1}}, "survival days": '
 '{"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"op": "-", "left": {"field": '
 '"end day"}, "right": {"field": "start day"}}, "else": {"if": {"op": "!=", "left": {"field": "censor day"}, "right": '
 '{"literal": null}}, "then": {"op": "-", "left": {"field": "censor day"}, "right": {"field": "start day"}}, "else": '
 '{"literal": 0}}}}}, {"filter": {"op": ">=", "left": {"field": "survival days"}, "right": {"literal": 0}}}, '
 '{"derive": {"survival years": {"op": "/", "left": {"field": "survival days"}, "right": {"literal": 365.25}}}}, '
 '{"derive": {"censor year": {"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": '
 '{"literal": null}, "else": {"if": {"op": "!=", "left": {"field": "censor day"}, "right": {"literal": null}}, "then": '
 '{"field": "survival years"}, "else": {"literal": null}}}}}, {"derive": {"cohort end": {"agg": "max", "field": '
 '"survival years"}}}, {"groupby": "stratum"}, {"derive": {"subjects": {"agg": "count"}, "deaths": {"agg": "sum", '
 '"field": "died"}}}, {"orderby": {"field": ["survival years", "censored last", "<E1.F1>"], "order": "asc"}}, '
 '{"derive": {"at risk": {"op": "+", "left": {"op": "-", "left": {"field": "subjects"}, "right": {"window": "rank"}}, '
 '"right": {"literal": 1}}}}, {"derive": {"km factor": {"op": "-", "left": {"literal": 1}, "right": {"op": "/", '
 '"left": {"field": "died"}, "right": {"field": "at risk"}}}}}, {"derive": {"km log": {"fn": "log", "args": [{"if": '
 '{"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, "then": {"field": "km factor"}, "else": '
 '{"literal": 1}}]}, "km exhausted": {"if": {"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, '
 '"then": {"literal": 0}, "else": {"literal": 1}}}}, {"derive": {"greenwood term": {"if": {"op": ">", "left": '
 '{"field": "at risk"}, "right": {"field": "died"}}, "then": {"op": "/", "left": {"field": "died"}, "right": {"op": '
 '"*", "left": {"field": "at risk"}, "right": {"op": "-", "left": {"field": "at risk"}, "right": {"field": "died"}}}}, '
 '"else": {"literal": 0}}}}, {"derive": {"km log sum": {"rolling": {"expression": {"agg": "sum", "field": "km log"}}}, '
 '"km exhausted so far": {"rolling": {"expression": {"agg": "sum", "field": "km exhausted"}}}, "greenwood sum": '
 '{"rolling": {"expression": {"agg": "sum", "field": "greenwood term"}}}, "events so far": {"rolling": {"expression": '
 '{"agg": "sum", "field": "died"}}}}}, {"derive": {"km percentage": {"if": {"op": ">", "left": {"field": "km exhausted '
 'so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"op": "*", "left": {"fn": "exp", "args": '
 '[{"field": "km log sum"}]}, "right": {"literal": 100}}}}}, {"derive": {"basic percentage": {"op": "*", "left": '
 '{"op": "-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": "events so far"}, "right": {"field": '
 '"subjects"}}}, "right": {"literal": 100}}, "kaplan meier": "<ESTIMATOR>"}}, {"derive": {"survival percentage": '
 '{"if": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}, "then": {"field": "km percentage"}, '
 '"else": {"field": "basic percentage"}}}}, {"derive": {"km log se": {"op": "/", "left": {"fn": "exp", "args": [{"op": '
 '"*", "left": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": "greenwood sum"}, "right": {"literal": 0}}, '
 '"then": {"field": "greenwood sum"}, "else": {"literal": 1}}]}, "right": {"literal": 0.5}}]}, "right": {"if": {"op": '
 '"<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "-", "left": {"literal": 0}, "right": '
 '{"field": "km log sum"}}, "else": {"literal": 1}}}}}, {"derive": {"ci requested": "<CI>"}}, {"derive": {"ci lower": '
 '{"if": {"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": {"literal": 1}}, "right": '
 '{"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": {"op": ">", "left": '
 '{"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"if": {"op": "<", '
 '"left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": "exp", "args": [{"op": '
 '"*", "left": {"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": {"literal": '
 '1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": {"field": "km '
 'percentage"}}}, "else": {"literal": null}}, "ci upper": {"if": {"op": "&&", "left": {"op": "==", "left": {"field": '
 '"ci requested"}, "right": {"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, "right": '
 '{"literal": 1}}}, "then": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, '
 '"then": {"literal": 0}, "else": {"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, '
 '"then": {"op": "*", "left": {"fn": "exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": '
 '"exp", "args": [{"op": "*", "left": {"literal": -1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": '
 '{"literal": 100}}, "else": {"field": "km percentage"}}}, "else": {"literal": null}}}}, {"derive": {"horizon years": '
 '"<HORIZON>"}}, {"derive": {"horizon time": {"op": "*", "left": {"field": "horizon years"}, "right": {"literal": '
 '1}}}}, {"derive": {"curve cut": {"if": {"op": ">", "left": {"field": "cohort end"}, "right": {"field": "horizon '
 'time"}}, "then": {"literal": 1}, "else": {"literal": 0}}}}, {"filter": {"op": "<=", "left": {"field": "survival '
 'years"}, "right": {"field": "horizon time"}}}, {"derive": {"curve end": {"agg": "max", "field": "survival years"}, '
 '"events in window": {"agg": "sum", "field": "died"}}}, {"derive": {"final percentage": {"agg": "min", "field": '
 '"survival percentage"}}}, {"derive": {"label year": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 1}}, "then": {"field": "curve end"}, "else": {"literal": null}}}}, {"derive": {"full survival": '
 '{"literal": 100}}}, {"derive": {"first year": {"agg": "min", "field": "survival years"}}}, {"derive": {"first '
 'percentage": {"agg": "max", "field": "survival percentage"}}}, {"derive": {"lead year": {"if": {"op": "==", "left": '
 '{"window": "rank"}, "right": {"literal": 1}}, "then": {"literal": 0}, "else": {"if": {"op": "==", "left": {"window": '
 '"rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}}, "drop year": {"if": '
 '{"op": "<=", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": '
 '{"literal": null}}, "drop percentage": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, '
 '"then": {"field": "full survival"}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": '
 '2}}, "then": {"field": "first percentage"}, "else": {"literal": null}}}}}, {"derive": {"_label_offset": {"op": "+", '
 '"left": {"field": "final percentage"}, "right": {"literal": 0.5}}}}, {"derive": {"final survival": {"op": "-", '
 '"left": {"field": "_label_offset"}, "right": {"op": "%", "left": {"field": "_label_offset"}, "right": {"literal": '
 '1}}}}}, {"derive": {"final label": {"concat": [{"field": "stratum"}, {"literal": " "}, {"field": "final survival"}, '
 '{"literal": "%"}, {"if": {"op": "==", "left": {"field": "curve cut"}, "right": {"literal": 1}}, "then": {"concat": '
 '[{"literal": " at "}, {"field": "horizon years"}, {"literal": "y"}]}, "else": {"literal": ""}}, {"literal": " (n="}, '
 '{"field": "subjects"}, {"literal": ", "}, {"field": "events in window"}, {"literal": " events)"}]}}}, {"derive": '
 '{"label year above": {"if": {"op": ">=", "left": {"field": "final percentage"}, "right": {"literal": 85}}, "then": '
 '{"literal": null}, "else": {"field": "label year"}}, "label year below": {"if": {"op": ">=", "left": {"field": '
 '"final percentage"}, "right": {"literal": 85}}, "then": {"field": "label year"}, "else": {"literal": null}}}}], '
 '"representation": [{"mark": "line", "mapping": [{"encoding": "x", "field": "lead year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "full survival", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "line", "mapping": [{"encoding": "x", "field": "drop year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "drop percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "area", "mapping": [{"encoding": "x", "field": "survival years", "type": '
 '"quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "ci lower", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}, "title": "survival (%)"}, {"encoding": "y2", "field": "ci upper", '
 '"type": "quantitative"}, {"encoding": "opacity", "value": 0.12}, {"encoding": "color", "field": "stratum", "type": '
 '"nominal", "omitLegend": true}], "interpolate": "step-after"}, {"mark": "line", "mapping": [{"encoding": "x", '
 '"field": "survival years", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": '
 '"y", "field": "survival percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}, "title": "survival '
 '(%)"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], "interpolate": '
 '"step-after"}, {"mark": "point", "mapping": [{"encoding": "x", "field": "censor year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "survival percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "shape", "value": '
 '"M-0.09,-0.5L0.09,-0.5L0.09,0.5L-0.09,0.5Z"}, {"encoding": "size", "value": 500}, {"encoding": "color", "field": '
 '"stratum", "type": "nominal", "omitLegend": true}]}, {"mark": "text", "mapping": [{"encoding": "x", "field": "label '
 'year above", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": '
 '"final percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "text", "field": "final '
 'label", "type": "nominal"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], '
 '"align": "right", "dy": -9, "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}, {"mark": '
 '"text", "mapping": [{"encoding": "x", "field": "label year below", "type": "quantitative", "title": "survival '
 'years", "domain": {"min": 0}}, {"encoding": "y", "field": "final percentage", "type": "quantitative", "domain": '
 '{"min": 0, "max": 100}}, {"encoding": "text", "field": "final label", "type": "nominal"}, {"encoding": "color", '
 '"field": "stratum", "type": "nominal", "omitLegend": true}], "align": "right", "dy": 10, "stroke": "white", '
 '"strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}], "title": {"text": "<E1.F4>", "align": "right"}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"derive": {"censor day": {"if": {"op": "==", "left": {"field": "<E2.F2:n>"}, "right": {"literal": "<V3>"}}, '
 '"then": {"field": "<E2.F3:q>"}, "else": {"literal": null}}}, "in": "<E2>", "out": "<E2>__c"}, {"groupby": '
 '"<E2.F1:n>", "in": "<E2>__c"}, {"rollup": {"censor day": {"op": "max", "field": "censor day"}}, "in": "<E2>__c", '
 '"out": "<E2>__by_subject"}, {"join": {"on": ["<E1.F1>", "<E2.F1>"], "kind": "left"}, "in": ["<E1>", '
 '"<E2>__by_subject"], "out": "<E1>__cens"}, {"filter": {"op": "!=", "left": {"field": "<E1.F3:q>"}, "right": '
 '{"literal": null}}}, {"derive": {"start day": {"if": {"op": "==", "left": {"field": "<E1.F2:n>"}, "right": '
 '{"literal": "<V1>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": null}}, "end day": {"if": {"op": "==", '
 '"left": {"field": "<E1.F2>"}, "right": {"literal": "<V2:list>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": '
 'null}}, "baseline stratum": {"if": {"op": "==", "left": {"field": "<E1.F2>"}, "right": {"literal": "<V1>"}}, "then": '
 '{"field": "<E1.F4:n>"}, "else": {"literal": null}}}}, {"groupby": "<E1.F1:n>"}, {"rollup": {"start day": {"op": '
 '"min", "field": "start day"}, "end day": {"op": "min", "field": "end day"}, "censor day": {"op": "max", "field": '
 '"censor day"}, "<E1.F4>": {"op": "max", "field": "baseline stratum"}}}, {"filter": {"op": "!=", "left": {"field": '
 '"start day"}, "right": {"literal": null}}}, {"filter": {"op": "!=", "left": {"field": "<E1.F4>"}, "right": '
 '{"literal": null}}}, {"unnest": {"field": "<E1.F4>", "separator": ";"}}, {"derive": {"stratum": "<GROUP:E1.F4>"}}, '
 '{"filter": {"op": "!=", "left": {"field": "stratum"}, "right": {"literal": null}}}, {"derive": {"died": {"if": '
 '{"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"literal": 1}, "else": {"literal": '
 '0}}, "censored last": {"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": '
 '{"literal": 0}, "else": {"literal": 1}}, "survival days": {"if": {"op": "!=", "left": {"field": "end day"}, "right": '
 '{"literal": null}}, "then": {"op": "-", "left": {"field": "end day"}, "right": {"field": "start day"}}, "else": '
 '{"if": {"op": "!=", "left": {"field": "censor day"}, "right": {"literal": null}}, "then": {"op": "-", "left": '
 '{"field": "censor day"}, "right": {"field": "start day"}}, "else": {"literal": 0}}}}}, {"filter": {"op": ">=", '
 '"left": {"field": "survival days"}, "right": {"literal": 0}}}, {"derive": {"survival years": {"op": "/", "left": '
 '{"field": "survival days"}, "right": {"literal": 365.25}}}}, {"derive": {"censor year": {"if": {"op": "!=", "left": '
 '{"field": "end day"}, "right": {"literal": null}}, "then": {"literal": null}, "else": {"if": {"op": "!=", "left": '
 '{"field": "censor day"}, "right": {"literal": null}}, "then": {"field": "survival years"}, "else": {"literal": '
 'null}}}}}, {"derive": {"cohort end": {"agg": "max", "field": "survival years"}}}, {"groupby": "stratum"}, {"derive": '
 '{"subjects": {"agg": "count"}, "deaths": {"agg": "sum", "field": "died"}}}, {"orderby": {"field": ["survival years", '
 '"censored last", "<E1.F1>"], "order": "asc"}}, {"derive": {"at risk": {"op": "+", "left": {"op": "-", "left": '
 '{"field": "subjects"}, "right": {"window": "rank"}}, "right": {"literal": 1}}}}, {"derive": {"km factor": {"op": '
 '"-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": "died"}, "right": {"field": "at risk"}}}}}, '
 '{"derive": {"km log": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": "km factor"}, "right": {"literal": '
 '0}}, "then": {"field": "km factor"}, "else": {"literal": 1}}]}, "km exhausted": {"if": {"op": ">", "left": {"field": '
 '"km factor"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"literal": 1}}}}, {"derive": {"greenwood '
 'term": {"if": {"op": ">", "left": {"field": "at risk"}, "right": {"field": "died"}}, "then": {"op": "/", "left": '
 '{"field": "died"}, "right": {"op": "*", "left": {"field": "at risk"}, "right": {"op": "-", "left": {"field": "at '
 'risk"}, "right": {"field": "died"}}}}, "else": {"literal": 0}}}}, {"derive": {"km log sum": {"rolling": '
 '{"expression": {"agg": "sum", "field": "km log"}}}, "km exhausted so far": {"rolling": {"expression": {"agg": "sum", '
 '"field": "km exhausted"}}}, "greenwood sum": {"rolling": {"expression": {"agg": "sum", "field": "greenwood term"}}}, '
 '"events so far": {"rolling": {"expression": {"agg": "sum", "field": "died"}}}}}, {"derive": {"km percentage": {"if": '
 '{"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"op": "*", "left": {"fn": "exp", "args": [{"field": "km log sum"}]}, "right": {"literal": 100}}}}}, {"derive": '
 '{"basic percentage": {"op": "*", "left": {"op": "-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": '
 '"events so far"}, "right": {"field": "subjects"}}}, "right": {"literal": 100}}, "kaplan meier": "<ESTIMATOR>"}}, '
 '{"derive": {"survival percentage": {"if": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}, '
 '"then": {"field": "km percentage"}, "else": {"field": "basic percentage"}}}}, {"derive": {"km log se": {"op": "/", '
 '"left": {"fn": "exp", "args": [{"op": "*", "left": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": '
 '"greenwood sum"}, "right": {"literal": 0}}, "then": {"field": "greenwood sum"}, "else": {"literal": 1}}]}, "right": '
 '{"literal": 0.5}}]}, "right": {"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": '
 '{"op": "-", "left": {"literal": 0}, "right": {"field": "km log sum"}}, "else": {"literal": 1}}}}}, {"derive": {"ci '
 'requested": "<CI>"}}, {"derive": {"ci lower": {"if": {"op": "&&", "left": {"op": "==", "left": {"field": "ci '
 'requested"}, "right": {"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": '
 '1}}}, "then": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": '
 '{"literal": 0}, "else": {"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": '
 '"*", "left": {"fn": "exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": "exp", "args": '
 '[{"op": "*", "left": {"literal": 1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": {"literal": '
 '100}}, "else": {"field": "km percentage"}}}, "else": {"literal": null}}, "ci upper": {"if": {"op": "&&", "left": '
 '{"op": "==", "left": {"field": "ci requested"}, "right": {"literal": 1}}, "right": {"op": "==", "left": {"field": '
 '"kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, '
 '"right": {"literal": 0}}, "then": {"literal": 0}, "else": {"if": {"op": "<", "left": {"field": "km log sum"}, '
 '"right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": "exp", "args": [{"op": "*", "left": {"field": "km log '
 'sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": {"literal": -1.959963984540054}, "right": {"field": "km '
 'log se"}}]}}]}, "right": {"literal": 100}}, "else": {"field": "km percentage"}}}, "else": {"literal": null}}}}, '
 '{"derive": {"horizon years": "<HORIZON>"}}, {"derive": {"horizon time": {"op": "*", "left": {"field": "horizon '
 'years"}, "right": {"literal": 1}}}}, {"derive": {"curve cut": {"if": {"op": ">", "left": {"field": "cohort end"}, '
 '"right": {"field": "horizon time"}}, "then": {"literal": 1}, "else": {"literal": 0}}}}, {"filter": {"op": "<=", '
 '"left": {"field": "survival years"}, "right": {"field": "horizon time"}}}, {"derive": {"curve end": {"agg": "max", '
 '"field": "survival years"}, "events in window": {"agg": "sum", "field": "died"}}}, {"derive": {"final percentage": '
 '{"agg": "min", "field": "survival percentage"}}}, {"derive": {"label year": {"if": {"op": "==", "left": {"window": '
 '"rank"}, "right": {"literal": 1}}, "then": {"field": "curve end"}, "else": {"literal": null}}}}, {"derive": {"full '
 'survival": {"literal": 100}}}, {"derive": {"first year": {"agg": "min", "field": "survival years"}}}, {"derive": '
 '{"first percentage": {"agg": "max", "field": "survival percentage"}}}, {"derive": {"lead year": {"if": {"op": "==", '
 '"left": {"window": "rank"}, "right": {"literal": 1}}, "then": {"literal": 0}, "else": {"if": {"op": "==", "left": '
 '{"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}}, "drop '
 'year": {"if": {"op": "<=", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, '
 '"else": {"literal": null}}, "drop percentage": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": '
 '1}}, "then": {"field": "full survival"}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 2}}, "then": {"field": "first percentage"}, "else": {"literal": null}}}}}, {"derive": {"_label_offset": '
 '{"op": "+", "left": {"field": "final percentage"}, "right": {"literal": 0.5}}}}, {"derive": {"final survival": '
 '{"op": "-", "left": {"field": "_label_offset"}, "right": {"op": "%", "left": {"field": "_label_offset"}, "right": '
 '{"literal": 1}}}}}, {"derive": {"final label": {"concat": [{"field": "stratum"}, {"literal": " "}, {"field": "final '
 'survival"}, {"literal": "%"}, {"if": {"op": "==", "left": {"field": "curve cut"}, "right": {"literal": 1}}, "then": '
 '{"concat": [{"literal": " at "}, {"field": "horizon years"}, {"literal": "y"}]}, "else": {"literal": ""}}, '
 '{"literal": " (n="}, {"field": "subjects"}, {"literal": ", "}, {"field": "events in window"}, {"literal": " '
 'events)"}]}}}, {"derive": {"label year above": {"if": {"op": ">=", "left": {"field": "final percentage"}, "right": '
 '{"literal": 85}}, "then": {"literal": null}, "else": {"field": "label year"}}, "label year below": {"if": {"op": '
 '">=", "left": {"field": "final percentage"}, "right": {"literal": 85}}, "then": {"field": "label year"}, "else": '
 '{"literal": null}}}}], "representation": [{"mark": "line", "mapping": [{"encoding": "x", "field": "lead year", '
 '"type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "full '
 'survival", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", '
 '"type": "nominal", "omitLegend": true}]}, {"mark": "line", "mapping": [{"encoding": "x", "field": "drop year", '
 '"type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "drop '
 'percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", '
 '"type": "nominal", "omitLegend": true}]}, {"mark": "area", "mapping": [{"encoding": "x", "field": "survival years", '
 '"type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "ci lower", '
 '"type": "quantitative", "domain": {"min": 0, "max": 100}, "title": "survival (%)"}, {"encoding": "y2", "field": "ci '
 'upper", "type": "quantitative"}, {"encoding": "opacity", "value": 0.12}, {"encoding": "color", "field": "stratum", '
 '"type": "nominal", "omitLegend": true}], "interpolate": "step-after"}, {"mark": "line", "mapping": [{"encoding": '
 '"x", "field": "survival years", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, '
 '{"encoding": "y", "field": "survival percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}, "title": '
 '"survival (%)"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], "interpolate": '
 '"step-after"}, {"mark": "point", "mapping": [{"encoding": "x", "field": "censor year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "survival percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "shape", "value": '
 '"M-0.09,-0.5L0.09,-0.5L0.09,0.5L-0.09,0.5Z"}, {"encoding": "size", "value": 500}, {"encoding": "color", "field": '
 '"stratum", "type": "nominal", "omitLegend": true}]}, {"mark": "text", "mapping": [{"encoding": "x", "field": "label '
 'year above", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": '
 '"final percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "text", "field": "final '
 'label", "type": "nominal"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], '
 '"align": "right", "dy": -9, "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}, {"mark": '
 '"text", "mapping": [{"encoding": "x", "field": "label year below", "type": "quantitative", "title": "survival '
 'years", "domain": {"min": 0}}, {"encoding": "y", "field": "final percentage", "type": "quantitative", "domain": '
 '{"min": 0, "max": 100}}, {"encoding": "text", "field": "final label", "type": "nominal"}, {"encoding": "color", '
 '"field": "stratum", "type": "nominal", "omitLegend": true}], "align": "right", "dy": 10, "stroke": "white", '
 '"strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}], "title": {"text": "<E1.F4>", "align": "right"}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"derive": {"censor day": {"if": {"op": "==", "left": {"field": "<E2.F2:n>"}, "right": {"literal": "<V3>"}}, '
 '"then": {"field": "<E2.F3:q>"}, "else": {"literal": null}}}, "in": "<E2>", "out": "<E2>__c"}, {"groupby": '
 '"<E2.F1:n>", "in": "<E2>__c"}, {"rollup": {"censor day": {"op": "max", "field": "censor day"}}, "in": "<E2>__c", '
 '"out": "<E2>__by_subject"}, {"join": {"on": ["<E1.F1>", "<E2.F1>"], "kind": "left"}, "in": ["<E1>", '
 '"<E2>__by_subject"], "out": "<E1>__cens"}, {"filter": {"op": "!=", "left": {"field": "<E1.F3:q>"}, "right": '
 '{"literal": null}}}, {"derive": {"start day": {"if": {"op": "==", "left": {"field": "<E1.F2:n>"}, "right": '
 '{"literal": "<V1>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": null}}, "end day": {"if": {"op": "==", '
 '"left": {"field": "<E1.F2>"}, "right": {"literal": "<V2:list>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": '
 'null}}}}, {"groupby": "<E1.F1:n>"}, {"derive": {"subject start": {"agg": "min", "field": "start day"}, "subject '
 'end": {"agg": "min", "field": "end day"}}}, {"filter": {"op": "!=", "left": {"field": "<E1.F4:n>"}, "right": '
 '{"literal": null}}}, {"derive": {"stratum": "<GROUP:E1.F4>"}}, {"filter": {"op": "!=", "left": {"field": "stratum"}, '
 '"right": {"literal": null}}}, {"groupby": ["<E1.F1>", "stratum"]}, {"rollup": {"start day": {"op": "min", "field": '
 '"subject start"}, "end day": {"op": "max", "field": "subject end"}, "censor day": {"op": "max", "field": "censor '
 'day"}}}, {"filter": {"op": "!=", "left": {"field": "start day"}, "right": {"literal": null}}}, {"derive": {"died": '
 '{"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"literal": 1}, "else": '
 '{"literal": 0}}, "censored last": {"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, '
 '"then": {"literal": 0}, "else": {"literal": 1}}, "survival days": {"if": {"op": "!=", "left": {"field": "end day"}, '
 '"right": {"literal": null}}, "then": {"op": "-", "left": {"field": "end day"}, "right": {"field": "start day"}}, '
 '"else": {"if": {"op": "!=", "left": {"field": "censor day"}, "right": {"literal": null}}, "then": {"op": "-", '
 '"left": {"field": "censor day"}, "right": {"field": "start day"}}, "else": {"literal": 0}}}}}, {"filter": {"op": '
 '">=", "left": {"field": "survival days"}, "right": {"literal": 0}}}, {"derive": {"survival years": {"op": "/", '
 '"left": {"field": "survival days"}, "right": {"literal": 365.25}}}}, {"derive": {"censor year": {"if": {"op": "!=", '
 '"left": {"field": "end day"}, "right": {"literal": null}}, "then": {"literal": null}, "else": {"if": {"op": "!=", '
 '"left": {"field": "censor day"}, "right": {"literal": null}}, "then": {"field": "survival years"}, "else": '
 '{"literal": null}}}}}, {"derive": {"cohort end": {"agg": "max", "field": "survival years"}}}, {"groupby": '
 '"stratum"}, {"derive": {"subjects": {"agg": "count"}, "deaths": {"agg": "sum", "field": "died"}}}, {"orderby": '
 '{"field": ["survival years", "censored last", "<E1.F1>"], "order": "asc"}}, {"derive": {"at risk": {"op": "+", '
 '"left": {"op": "-", "left": {"field": "subjects"}, "right": {"window": "rank"}}, "right": {"literal": 1}}}}, '
 '{"derive": {"km factor": {"op": "-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": "died"}, '
 '"right": {"field": "at risk"}}}}}, {"derive": {"km log": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": '
 '"km factor"}, "right": {"literal": 0}}, "then": {"field": "km factor"}, "else": {"literal": 1}}]}, "km exhausted": '
 '{"if": {"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"literal": 1}}}}, {"derive": {"greenwood term": {"if": {"op": ">", "left": {"field": "at risk"}, "right": {"field": '
 '"died"}}, "then": {"op": "/", "left": {"field": "died"}, "right": {"op": "*", "left": {"field": "at risk"}, "right": '
 '{"op": "-", "left": {"field": "at risk"}, "right": {"field": "died"}}}}, "else": {"literal": 0}}}}, {"derive": {"km '
 'log sum": {"rolling": {"expression": {"agg": "sum", "field": "km log"}}}, "km exhausted so far": {"rolling": '
 '{"expression": {"agg": "sum", "field": "km exhausted"}}}, "greenwood sum": {"rolling": {"expression": {"agg": "sum", '
 '"field": "greenwood term"}}}, "events so far": {"rolling": {"expression": {"agg": "sum", "field": "died"}}}}}, '
 '{"derive": {"km percentage": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, '
 '"then": {"literal": 0}, "else": {"op": "*", "left": {"fn": "exp", "args": [{"field": "km log sum"}]}, "right": '
 '{"literal": 100}}}}}, {"derive": {"basic percentage": {"op": "*", "left": {"op": "-", "left": {"literal": 1}, '
 '"right": {"op": "/", "left": {"field": "events so far"}, "right": {"field": "subjects"}}}, "right": {"literal": '
 '100}}, "kaplan meier": "<ESTIMATOR>"}}, {"derive": {"survival percentage": {"if": {"op": "==", "left": {"field": '
 '"kaplan meier"}, "right": {"literal": 1}}, "then": {"field": "km percentage"}, "else": {"field": "basic '
 'percentage"}}}}, {"derive": {"km log se": {"op": "/", "left": {"fn": "exp", "args": [{"op": "*", "left": {"fn": '
 '"log", "args": [{"if": {"op": ">", "left": {"field": "greenwood sum"}, "right": {"literal": 0}}, "then": {"field": '
 '"greenwood sum"}, "else": {"literal": 1}}]}, "right": {"literal": 0.5}}]}, "right": {"if": {"op": "<", "left": '
 '{"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "-", "left": {"literal": 0}, "right": {"field": '
 '"km log sum"}}, "else": {"literal": 1}}}}}, {"derive": {"ci requested": "<CI>"}}, {"derive": {"ci lower": {"if": '
 '{"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": {"literal": 1}}, "right": {"op": "==", '
 '"left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": {"op": ">", "left": {"field": "km '
 'exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"if": {"op": "<", "left": {"field": '
 '"km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": {"literal": 1.959963984540054}, '
 '"right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": {"field": "km percentage"}}}, "else": '
 '{"literal": null}}, "ci upper": {"if": {"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": '
 '{"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": '
 '{"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": '
 '"exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"literal": -1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": '
 '{"field": "km percentage"}}}, "else": {"literal": null}}}}, {"derive": {"horizon years": "<HORIZON>"}}, {"derive": '
 '{"horizon time": {"op": "*", "left": {"field": "horizon years"}, "right": {"literal": 1}}}}, {"derive": {"curve '
 'cut": {"if": {"op": ">", "left": {"field": "cohort end"}, "right": {"field": "horizon time"}}, "then": {"literal": '
 '1}, "else": {"literal": 0}}}}, {"filter": {"op": "<=", "left": {"field": "survival years"}, "right": {"field": '
 '"horizon time"}}}, {"derive": {"curve end": {"agg": "max", "field": "survival years"}, "events in window": {"agg": '
 '"sum", "field": "died"}}}, {"derive": {"final percentage": {"agg": "min", "field": "survival percentage"}}}, '
 '{"derive": {"label year": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": '
 '{"field": "curve end"}, "else": {"literal": null}}}}, {"derive": {"full survival": {"literal": 100}}}, {"derive": '
 '{"first year": {"agg": "min", "field": "survival years"}}}, {"derive": {"first percentage": {"agg": "max", "field": '
 '"survival percentage"}}}, {"derive": {"lead year": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 1}}, "then": {"literal": 0}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}}, "drop year": {"if": {"op": "<=", '
 '"left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}, '
 '"drop percentage": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": {"field": "full '
 'survival"}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": '
 '"first percentage"}, "else": {"literal": null}}}}}, {"derive": {"_label_offset": {"op": "+", "left": {"field": '
 '"final percentage"}, "right": {"literal": 0.5}}}}, {"derive": {"final survival": {"op": "-", "left": {"field": '
 '"_label_offset"}, "right": {"op": "%", "left": {"field": "_label_offset"}, "right": {"literal": 1}}}}}, {"derive": '
 '{"final label": {"concat": [{"field": "stratum"}, {"literal": " "}, {"field": "final survival"}, {"literal": "%"}, '
 '{"if": {"op": "==", "left": {"field": "curve cut"}, "right": {"literal": 1}}, "then": {"concat": [{"literal": " at '
 '"}, {"field": "horizon years"}, {"literal": "y"}]}, "else": {"literal": ""}}, {"literal": " (n="}, {"field": '
 '"subjects"}, {"literal": ", "}, {"field": "events in window"}, {"literal": " events)"}]}}}, {"derive": {"label year '
 'above": {"if": {"op": ">=", "left": {"field": "final percentage"}, "right": {"literal": 85}}, "then": {"literal": '
 'null}, "else": {"field": "label year"}}, "label year below": {"if": {"op": ">=", "left": {"field": "final '
 'percentage"}, "right": {"literal": 85}}, "then": {"field": "label year"}, "else": {"literal": null}}}}], '
 '"representation": [{"mark": "line", "mapping": [{"encoding": "x", "field": "lead year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "full survival", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "line", "mapping": [{"encoding": "x", "field": "drop year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "drop percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "area", "mapping": [{"encoding": "x", "field": "survival years", "type": '
 '"quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "ci lower", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}, "title": "survival (%)"}, {"encoding": "y2", "field": "ci upper", '
 '"type": "quantitative"}, {"encoding": "opacity", "value": 0.12}, {"encoding": "color", "field": "stratum", "type": '
 '"nominal", "omitLegend": true}], "interpolate": "step-after"}, {"mark": "line", "mapping": [{"encoding": "x", '
 '"field": "survival years", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": '
 '"y", "field": "survival percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}, "title": "survival '
 '(%)"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], "interpolate": '
 '"step-after"}, {"mark": "point", "mapping": [{"encoding": "x", "field": "censor year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "survival percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "shape", "value": '
 '"M-0.09,-0.5L0.09,-0.5L0.09,0.5L-0.09,0.5Z"}, {"encoding": "size", "value": 500}, {"encoding": "color", "field": '
 '"stratum", "type": "nominal", "omitLegend": true}]}, {"mark": "text", "mapping": [{"encoding": "x", "field": "label '
 'year above", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": '
 '"final percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "text", "field": "final '
 'label", "type": "nominal"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], '
 '"align": "right", "dy": -9, "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}, {"mark": '
 '"text", "mapping": [{"encoding": "x", "field": "label year below", "type": "quantitative", "title": "survival '
 'years", "domain": {"min": 0}}, {"encoding": "y", "field": "final percentage", "type": "quantitative", "domain": '
 '{"min": 0, "max": 100}}, {"encoding": "text", "field": "final label", "type": "nominal"}, {"encoding": "color", '
 '"field": "stratum", "type": "nominal", "omitLegend": true}], "align": "right", "dy": 10, "stroke": "white", '
 '"strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}], "title": {"text": "<E1.F4>", "align": "right"}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"derive": {"censor day": {"if": {"op": "==", "left": {"field": "<E2.F2:n>"}, "right": {"literal": "<V3>"}}, '
 '"then": {"field": "<E2.F3:q>"}, "else": {"literal": null}}}, "in": "<E2>", "out": "<E2>__c"}, {"groupby": '
 '"<E2.F1:n>", "in": "<E2>__c"}, {"rollup": {"censor day": {"op": "max", "field": "censor day"}}, "in": "<E2>__c", '
 '"out": "<E2>__by_subject"}, {"join": {"on": ["<E1.F1>", "<E2.F1>"], "kind": "left"}, "in": ["<E1>", '
 '"<E2>__by_subject"], "out": "<E1>__cens"}, {"unnest": {"field": "<E1.F4:n>", "separator": ";"}}, {"filter": {"op": '
 '"!=", "left": {"field": "<E1.F3:q>"}, "right": {"literal": null}}}, {"derive": {"start day": {"if": {"op": "==", '
 '"left": {"field": "<E1.F2:n>"}, "right": {"literal": "<V1>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": '
 'null}}, "end day": {"if": {"op": "==", "left": {"field": "<E1.F2>"}, "right": {"literal": "<V2:list>"}}, "then": '
 '{"field": "<E1.F3>"}, "else": {"literal": null}}}}, {"groupby": "<E1.F1:n>"}, {"derive": {"subject start": {"agg": '
 '"min", "field": "start day"}, "subject end": {"agg": "min", "field": "end day"}}}, {"filter": {"op": "!=", "left": '
 '{"field": "<E1.F4:n>"}, "right": {"literal": null}}}, {"derive": {"stratum": "<GROUP:E1.F4>"}}, {"filter": {"op": '
 '"!=", "left": {"field": "stratum"}, "right": {"literal": null}}}, {"groupby": ["<E1.F1>", "stratum"]}, {"rollup": '
 '{"start day": {"op": "min", "field": "subject start"}, "end day": {"op": "max", "field": "subject end"}, "censor '
 'day": {"op": "max", "field": "censor day"}}}, {"filter": {"op": "!=", "left": {"field": "start day"}, "right": '
 '{"literal": null}}}, {"derive": {"died": {"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": '
 'null}}, "then": {"literal": 1}, "else": {"literal": 0}}, "censored last": {"if": {"op": "!=", "left": {"field": "end '
 'day"}, "right": {"literal": null}}, "then": {"literal": 0}, "else": {"literal": 1}}, "survival days": {"if": {"op": '
 '"!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"op": "-", "left": {"field": "end day"}, '
 '"right": {"field": "start day"}}, "else": {"if": {"op": "!=", "left": {"field": "censor day"}, "right": {"literal": '
 'null}}, "then": {"op": "-", "left": {"field": "censor day"}, "right": {"field": "start day"}}, "else": {"literal": '
 '0}}}}}, {"filter": {"op": ">=", "left": {"field": "survival days"}, "right": {"literal": 0}}}, {"derive": {"survival '
 'years": {"op": "/", "left": {"field": "survival days"}, "right": {"literal": 365.25}}}}, {"derive": {"censor year": '
 '{"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"literal": null}, "else": '
 '{"if": {"op": "!=", "left": {"field": "censor day"}, "right": {"literal": null}}, "then": {"field": "survival '
 'years"}, "else": {"literal": null}}}}}, {"derive": {"cohort end": {"agg": "max", "field": "survival years"}}}, '
 '{"groupby": "stratum"}, {"derive": {"subjects": {"agg": "count"}, "deaths": {"agg": "sum", "field": "died"}}}, '
 '{"orderby": {"field": ["survival years", "censored last", "<E1.F1>"], "order": "asc"}}, {"derive": {"at risk": '
 '{"op": "+", "left": {"op": "-", "left": {"field": "subjects"}, "right": {"window": "rank"}}, "right": {"literal": '
 '1}}}}, {"derive": {"km factor": {"op": "-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": "died"}, '
 '"right": {"field": "at risk"}}}}}, {"derive": {"km log": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": '
 '"km factor"}, "right": {"literal": 0}}, "then": {"field": "km factor"}, "else": {"literal": 1}}]}, "km exhausted": '
 '{"if": {"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"literal": 1}}}}, {"derive": {"greenwood term": {"if": {"op": ">", "left": {"field": "at risk"}, "right": {"field": '
 '"died"}}, "then": {"op": "/", "left": {"field": "died"}, "right": {"op": "*", "left": {"field": "at risk"}, "right": '
 '{"op": "-", "left": {"field": "at risk"}, "right": {"field": "died"}}}}, "else": {"literal": 0}}}}, {"derive": {"km '
 'log sum": {"rolling": {"expression": {"agg": "sum", "field": "km log"}}}, "km exhausted so far": {"rolling": '
 '{"expression": {"agg": "sum", "field": "km exhausted"}}}, "greenwood sum": {"rolling": {"expression": {"agg": "sum", '
 '"field": "greenwood term"}}}, "events so far": {"rolling": {"expression": {"agg": "sum", "field": "died"}}}}}, '
 '{"derive": {"km percentage": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, '
 '"then": {"literal": 0}, "else": {"op": "*", "left": {"fn": "exp", "args": [{"field": "km log sum"}]}, "right": '
 '{"literal": 100}}}}}, {"derive": {"basic percentage": {"op": "*", "left": {"op": "-", "left": {"literal": 1}, '
 '"right": {"op": "/", "left": {"field": "events so far"}, "right": {"field": "subjects"}}}, "right": {"literal": '
 '100}}, "kaplan meier": "<ESTIMATOR>"}}, {"derive": {"survival percentage": {"if": {"op": "==", "left": {"field": '
 '"kaplan meier"}, "right": {"literal": 1}}, "then": {"field": "km percentage"}, "else": {"field": "basic '
 'percentage"}}}}, {"derive": {"km log se": {"op": "/", "left": {"fn": "exp", "args": [{"op": "*", "left": {"fn": '
 '"log", "args": [{"if": {"op": ">", "left": {"field": "greenwood sum"}, "right": {"literal": 0}}, "then": {"field": '
 '"greenwood sum"}, "else": {"literal": 1}}]}, "right": {"literal": 0.5}}]}, "right": {"if": {"op": "<", "left": '
 '{"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "-", "left": {"literal": 0}, "right": {"field": '
 '"km log sum"}}, "else": {"literal": 1}}}}}, {"derive": {"ci requested": "<CI>"}}, {"derive": {"ci lower": {"if": '
 '{"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": {"literal": 1}}, "right": {"op": "==", '
 '"left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": {"op": ">", "left": {"field": "km '
 'exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"if": {"op": "<", "left": {"field": '
 '"km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": {"literal": 1.959963984540054}, '
 '"right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": {"field": "km percentage"}}}, "else": '
 '{"literal": null}}, "ci upper": {"if": {"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": '
 '{"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": '
 '{"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": '
 '"exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"literal": -1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": '
 '{"field": "km percentage"}}}, "else": {"literal": null}}}}, {"derive": {"horizon years": "<HORIZON>"}}, {"derive": '
 '{"horizon time": {"op": "*", "left": {"field": "horizon years"}, "right": {"literal": 1}}}}, {"derive": {"curve '
 'cut": {"if": {"op": ">", "left": {"field": "cohort end"}, "right": {"field": "horizon time"}}, "then": {"literal": '
 '1}, "else": {"literal": 0}}}}, {"filter": {"op": "<=", "left": {"field": "survival years"}, "right": {"field": '
 '"horizon time"}}}, {"derive": {"curve end": {"agg": "max", "field": "survival years"}, "events in window": {"agg": '
 '"sum", "field": "died"}}}, {"derive": {"final percentage": {"agg": "min", "field": "survival percentage"}}}, '
 '{"derive": {"label year": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": '
 '{"field": "curve end"}, "else": {"literal": null}}}}, {"derive": {"full survival": {"literal": 100}}}, {"derive": '
 '{"first year": {"agg": "min", "field": "survival years"}}}, {"derive": {"first percentage": {"agg": "max", "field": '
 '"survival percentage"}}}, {"derive": {"lead year": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 1}}, "then": {"literal": 0}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}}, "drop year": {"if": {"op": "<=", '
 '"left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}, '
 '"drop percentage": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": {"field": "full '
 'survival"}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": '
 '"first percentage"}, "else": {"literal": null}}}}}, {"derive": {"_label_offset": {"op": "+", "left": {"field": '
 '"final percentage"}, "right": {"literal": 0.5}}}}, {"derive": {"final survival": {"op": "-", "left": {"field": '
 '"_label_offset"}, "right": {"op": "%", "left": {"field": "_label_offset"}, "right": {"literal": 1}}}}}, {"derive": '
 '{"final label": {"concat": [{"field": "stratum"}, {"literal": " "}, {"field": "final survival"}, {"literal": "%"}, '
 '{"if": {"op": "==", "left": {"field": "curve cut"}, "right": {"literal": 1}}, "then": {"concat": [{"literal": " at '
 '"}, {"field": "horizon years"}, {"literal": "y"}]}, "else": {"literal": ""}}, {"literal": " (n="}, {"field": '
 '"subjects"}, {"literal": ", "}, {"field": "events in window"}, {"literal": " events)"}]}}}, {"derive": {"label year '
 'above": {"if": {"op": ">=", "left": {"field": "final percentage"}, "right": {"literal": 85}}, "then": {"literal": '
 'null}, "else": {"field": "label year"}}, "label year below": {"if": {"op": ">=", "left": {"field": "final '
 'percentage"}, "right": {"literal": 85}}, "then": {"field": "label year"}, "else": {"literal": null}}}}], '
 '"representation": [{"mark": "line", "mapping": [{"encoding": "x", "field": "lead year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "full survival", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "line", "mapping": [{"encoding": "x", "field": "drop year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "drop percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "area", "mapping": [{"encoding": "x", "field": "survival years", "type": '
 '"quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "ci lower", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}, "title": "survival (%)"}, {"encoding": "y2", "field": "ci upper", '
 '"type": "quantitative"}, {"encoding": "opacity", "value": 0.12}, {"encoding": "color", "field": "stratum", "type": '
 '"nominal", "omitLegend": true}], "interpolate": "step-after"}, {"mark": "line", "mapping": [{"encoding": "x", '
 '"field": "survival years", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": '
 '"y", "field": "survival percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}, "title": "survival '
 '(%)"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], "interpolate": '
 '"step-after"}, {"mark": "point", "mapping": [{"encoding": "x", "field": "censor year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "survival percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "shape", "value": '
 '"M-0.09,-0.5L0.09,-0.5L0.09,0.5L-0.09,0.5Z"}, {"encoding": "size", "value": 500}, {"encoding": "color", "field": '
 '"stratum", "type": "nominal", "omitLegend": true}]}, {"mark": "text", "mapping": [{"encoding": "x", "field": "label '
 'year above", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": '
 '"final percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "text", "field": "final '
 'label", "type": "nominal"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], '
 '"align": "right", "dy": -9, "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}, {"mark": '
 '"text", "mapping": [{"encoding": "x", "field": "label year below", "type": "quantitative", "title": "survival '
 'years", "domain": {"min": 0}}, {"encoding": "y", "field": "final percentage", "type": "quantitative", "domain": '
 '{"min": 0, "max": 100}}, {"encoding": "text", "field": "final label", "type": "nominal"}, {"encoding": "color", '
 '"field": "stratum", "type": "nominal", "omitLegend": true}], "align": "right", "dy": 10, "stroke": "white", '
 '"strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}], "title": {"text": "<E1.F4>", "align": "right"}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}, {"name": "<E3>", '
 '"source": "<E3.url>"}], "transformation": [{"join": {"on": ["<E1.F1>", "<E2.F1:n>"]}, "in": ["<E1>", "<E2>"], "out": '
 '"<E1>__<E2>"}, {"derive": {"censor day": {"if": {"op": "==", "left": {"field": "<E3.F2:n>"}, "right": {"literal": '
 '"<V3>"}}, "then": {"field": "<E3.F3:q>"}, "else": {"literal": null}}}, "in": "<E3>", "out": "<E3>__c"}, {"groupby": '
 '"<E3.F1:n>", "in": "<E3>__c"}, {"rollup": {"censor day": {"op": "max", "field": "censor day"}}, "in": "<E3>__c", '
 '"out": "<E3>__by_subject"}, {"join": {"on": ["<E1.F1>", "<E3.F1>"], "kind": "left"}, "in": ["<E1>__<E2>", '
 '"<E3>__by_subject"], "out": "<E1>__cens"}, {"filter": {"op": "!=", "left": {"field": "<E1.F3:q>"}, "right": '
 '{"literal": null}}}, {"derive": {"start day": {"if": {"op": "==", "left": {"field": "<E1.F2:n>"}, "right": '
 '{"literal": "<V1>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": null}}, "end day": {"if": {"op": "==", '
 '"left": {"field": "<E1.F2>"}, "right": {"literal": "<V2:list>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": '
 'null}}}}, {"groupby": "<E1.F1:n>"}, {"derive": {"subject start": {"agg": "min", "field": "start day"}, "subject '
 'end": {"agg": "min", "field": "end day"}}}, {"filter": {"op": "!=", "left": {"field": "<E2.F:n>"}, "right": '
 '{"literal": null}}}, {"derive": {"stratum": "<GROUP:E2.F>"}}, {"filter": {"op": "!=", "left": {"field": "stratum"}, '
 '"right": {"literal": null}}}, {"groupby": ["<E1.F1>", "stratum"]}, {"rollup": {"start day": {"op": "min", "field": '
 '"subject start"}, "end day": {"op": "max", "field": "subject end"}, "censor day": {"op": "max", "field": "censor '
 'day"}}}, {"filter": {"op": "!=", "left": {"field": "start day"}, "right": {"literal": null}}}, {"derive": {"died": '
 '{"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"literal": 1}, "else": '
 '{"literal": 0}}, "censored last": {"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, '
 '"then": {"literal": 0}, "else": {"literal": 1}}, "survival days": {"if": {"op": "!=", "left": {"field": "end day"}, '
 '"right": {"literal": null}}, "then": {"op": "-", "left": {"field": "end day"}, "right": {"field": "start day"}}, '
 '"else": {"if": {"op": "!=", "left": {"field": "censor day"}, "right": {"literal": null}}, "then": {"op": "-", '
 '"left": {"field": "censor day"}, "right": {"field": "start day"}}, "else": {"literal": 0}}}}}, {"filter": {"op": '
 '">=", "left": {"field": "survival days"}, "right": {"literal": 0}}}, {"derive": {"survival years": {"op": "/", '
 '"left": {"field": "survival days"}, "right": {"literal": 365.25}}}}, {"derive": {"censor year": {"if": {"op": "!=", '
 '"left": {"field": "end day"}, "right": {"literal": null}}, "then": {"literal": null}, "else": {"if": {"op": "!=", '
 '"left": {"field": "censor day"}, "right": {"literal": null}}, "then": {"field": "survival years"}, "else": '
 '{"literal": null}}}}}, {"derive": {"cohort end": {"agg": "max", "field": "survival years"}}}, {"groupby": '
 '"stratum"}, {"derive": {"subjects": {"agg": "count"}, "deaths": {"agg": "sum", "field": "died"}}}, {"orderby": '
 '{"field": ["survival years", "censored last", "<E1.F1>"], "order": "asc"}}, {"derive": {"at risk": {"op": "+", '
 '"left": {"op": "-", "left": {"field": "subjects"}, "right": {"window": "rank"}}, "right": {"literal": 1}}}}, '
 '{"derive": {"km factor": {"op": "-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": "died"}, '
 '"right": {"field": "at risk"}}}}}, {"derive": {"km log": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": '
 '"km factor"}, "right": {"literal": 0}}, "then": {"field": "km factor"}, "else": {"literal": 1}}]}, "km exhausted": '
 '{"if": {"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"literal": 1}}}}, {"derive": {"greenwood term": {"if": {"op": ">", "left": {"field": "at risk"}, "right": {"field": '
 '"died"}}, "then": {"op": "/", "left": {"field": "died"}, "right": {"op": "*", "left": {"field": "at risk"}, "right": '
 '{"op": "-", "left": {"field": "at risk"}, "right": {"field": "died"}}}}, "else": {"literal": 0}}}}, {"derive": {"km '
 'log sum": {"rolling": {"expression": {"agg": "sum", "field": "km log"}}}, "km exhausted so far": {"rolling": '
 '{"expression": {"agg": "sum", "field": "km exhausted"}}}, "greenwood sum": {"rolling": {"expression": {"agg": "sum", '
 '"field": "greenwood term"}}}, "events so far": {"rolling": {"expression": {"agg": "sum", "field": "died"}}}}}, '
 '{"derive": {"km percentage": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, '
 '"then": {"literal": 0}, "else": {"op": "*", "left": {"fn": "exp", "args": [{"field": "km log sum"}]}, "right": '
 '{"literal": 100}}}}}, {"derive": {"basic percentage": {"op": "*", "left": {"op": "-", "left": {"literal": 1}, '
 '"right": {"op": "/", "left": {"field": "events so far"}, "right": {"field": "subjects"}}}, "right": {"literal": '
 '100}}, "kaplan meier": "<ESTIMATOR>"}}, {"derive": {"survival percentage": {"if": {"op": "==", "left": {"field": '
 '"kaplan meier"}, "right": {"literal": 1}}, "then": {"field": "km percentage"}, "else": {"field": "basic '
 'percentage"}}}}, {"derive": {"km log se": {"op": "/", "left": {"fn": "exp", "args": [{"op": "*", "left": {"fn": '
 '"log", "args": [{"if": {"op": ">", "left": {"field": "greenwood sum"}, "right": {"literal": 0}}, "then": {"field": '
 '"greenwood sum"}, "else": {"literal": 1}}]}, "right": {"literal": 0.5}}]}, "right": {"if": {"op": "<", "left": '
 '{"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "-", "left": {"literal": 0}, "right": {"field": '
 '"km log sum"}}, "else": {"literal": 1}}}}}, {"derive": {"ci requested": "<CI>"}}, {"derive": {"ci lower": {"if": '
 '{"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": {"literal": 1}}, "right": {"op": "==", '
 '"left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": {"op": ">", "left": {"field": "km '
 'exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"if": {"op": "<", "left": {"field": '
 '"km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": {"literal": 1.959963984540054}, '
 '"right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": {"field": "km percentage"}}}, "else": '
 '{"literal": null}}, "ci upper": {"if": {"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": '
 '{"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": '
 '{"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": '
 '"exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"literal": -1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": '
 '{"field": "km percentage"}}}, "else": {"literal": null}}}}, {"derive": {"horizon years": "<HORIZON>"}}, {"derive": '
 '{"horizon time": {"op": "*", "left": {"field": "horizon years"}, "right": {"literal": 1}}}}, {"derive": {"curve '
 'cut": {"if": {"op": ">", "left": {"field": "cohort end"}, "right": {"field": "horizon time"}}, "then": {"literal": '
 '1}, "else": {"literal": 0}}}}, {"filter": {"op": "<=", "left": {"field": "survival years"}, "right": {"field": '
 '"horizon time"}}}, {"derive": {"curve end": {"agg": "max", "field": "survival years"}, "events in window": {"agg": '
 '"sum", "field": "died"}}}, {"derive": {"final percentage": {"agg": "min", "field": "survival percentage"}}}, '
 '{"derive": {"label year": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": '
 '{"field": "curve end"}, "else": {"literal": null}}}}, {"derive": {"full survival": {"literal": 100}}}, {"derive": '
 '{"first year": {"agg": "min", "field": "survival years"}}}, {"derive": {"first percentage": {"agg": "max", "field": '
 '"survival percentage"}}}, {"derive": {"lead year": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 1}}, "then": {"literal": 0}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}}, "drop year": {"if": {"op": "<=", '
 '"left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}, '
 '"drop percentage": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": {"field": "full '
 'survival"}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": '
 '"first percentage"}, "else": {"literal": null}}}}}, {"derive": {"_label_offset": {"op": "+", "left": {"field": '
 '"final percentage"}, "right": {"literal": 0.5}}}}, {"derive": {"final survival": {"op": "-", "left": {"field": '
 '"_label_offset"}, "right": {"op": "%", "left": {"field": "_label_offset"}, "right": {"literal": 1}}}}}, {"derive": '
 '{"final label": {"concat": [{"field": "stratum"}, {"literal": " "}, {"field": "final survival"}, {"literal": "%"}, '
 '{"if": {"op": "==", "left": {"field": "curve cut"}, "right": {"literal": 1}}, "then": {"concat": [{"literal": " at '
 '"}, {"field": "horizon years"}, {"literal": "y"}]}, "else": {"literal": ""}}, {"literal": " (n="}, {"field": '
 '"subjects"}, {"literal": ", "}, {"field": "events in window"}, {"literal": " events)"}]}}}, {"derive": {"label year '
 'above": {"if": {"op": ">=", "left": {"field": "final percentage"}, "right": {"literal": 85}}, "then": {"literal": '
 'null}, "else": {"field": "label year"}}, "label year below": {"if": {"op": ">=", "left": {"field": "final '
 'percentage"}, "right": {"literal": 85}}, "then": {"field": "label year"}, "else": {"literal": null}}}}], '
 '"representation": [{"mark": "line", "mapping": [{"encoding": "x", "field": "lead year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "full survival", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "line", "mapping": [{"encoding": "x", "field": "drop year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "drop percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "area", "mapping": [{"encoding": "x", "field": "survival years", "type": '
 '"quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "ci lower", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}, "title": "survival (%)"}, {"encoding": "y2", "field": "ci upper", '
 '"type": "quantitative"}, {"encoding": "opacity", "value": 0.12}, {"encoding": "color", "field": "stratum", "type": '
 '"nominal", "omitLegend": true}], "interpolate": "step-after"}, {"mark": "line", "mapping": [{"encoding": "x", '
 '"field": "survival years", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": '
 '"y", "field": "survival percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}, "title": "survival '
 '(%)"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], "interpolate": '
 '"step-after"}, {"mark": "point", "mapping": [{"encoding": "x", "field": "censor year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "survival percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "shape", "value": '
 '"M-0.09,-0.5L0.09,-0.5L0.09,0.5L-0.09,0.5Z"}, {"encoding": "size", "value": 500}, {"encoding": "color", "field": '
 '"stratum", "type": "nominal", "omitLegend": true}]}, {"mark": "text", "mapping": [{"encoding": "x", "field": "label '
 'year above", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": '
 '"final percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "text", "field": "final '
 'label", "type": "nominal"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], '
 '"align": "right", "dy": -9, "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}, {"mark": '
 '"text", "mapping": [{"encoding": "x", "field": "label year below", "type": "quantitative", "title": "survival '
 'years", "domain": {"min": 0}}, {"encoding": "y", "field": "final percentage", "type": "quantitative", "domain": '
 '{"min": 0, "max": 100}}, {"encoding": "text", "field": "final label", "type": "nominal"}, {"encoding": "color", '
 '"field": "stratum", "type": "nominal", "omitLegend": true}], "align": "right", "dy": 10, "stroke": "white", '
 '"strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}], "title": {"text": "<E2.F>", "align": "right"}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}, {"name": "<E3>", '
 '"source": "<E3.url>"}], "transformation": [{"join": {"on": ["<E1.F1>", "<E2.F1:n>"]}, "in": ["<E1>", "<E2>"], "out": '
 '"<E1>__<E2>"}, {"derive": {"censor day": {"if": {"op": "==", "left": {"field": "<E3.F2:n>"}, "right": {"literal": '
 '"<V3>"}}, "then": {"field": "<E3.F3:q>"}, "else": {"literal": null}}}, "in": "<E3>", "out": "<E3>__c"}, {"groupby": '
 '"<E3.F1:n>", "in": "<E3>__c"}, {"rollup": {"censor day": {"op": "max", "field": "censor day"}}, "in": "<E3>__c", '
 '"out": "<E3>__by_subject"}, {"join": {"on": ["<E1.F1>", "<E3.F1>"], "kind": "left"}, "in": ["<E1>__<E2>", '
 '"<E3>__by_subject"], "out": "<E1>__cens"}, {"filter": {"op": "!=", "left": {"field": "<E1.F3:q>"}, "right": '
 '{"literal": null}}}, {"derive": {"start day": {"if": {"op": "==", "left": {"field": "<E1.F2:n>"}, "right": '
 '{"literal": "<V1>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": null}}, "end day": {"if": {"op": "==", '
 '"left": {"field": "<E1.F2>"}, "right": {"literal": "<V2:list>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": '
 'null}}}}, {"groupby": "<E1.F1:n>"}, {"derive": {"subject start": {"agg": "min", "field": "start day"}, "subject '
 'end": {"agg": "min", "field": "end day"}}}, {"filter": {"op": "!=", "left": {"field": "<E2.F:q>"}, "right": '
 '{"literal": null}}}, {"derive": {"stratum": "<GROUP:E2.F>"}}, {"filter": {"op": "!=", "left": {"field": "stratum"}, '
 '"right": {"literal": null}}}, {"groupby": ["<E1.F1>", "stratum"]}, {"rollup": {"start day": {"op": "min", "field": '
 '"subject start"}, "end day": {"op": "max", "field": "subject end"}, "censor day": {"op": "max", "field": "censor '
 'day"}}}, {"filter": {"op": "!=", "left": {"field": "start day"}, "right": {"literal": null}}}, {"derive": {"died": '
 '{"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"literal": 1}, "else": '
 '{"literal": 0}}, "censored last": {"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, '
 '"then": {"literal": 0}, "else": {"literal": 1}}, "survival days": {"if": {"op": "!=", "left": {"field": "end day"}, '
 '"right": {"literal": null}}, "then": {"op": "-", "left": {"field": "end day"}, "right": {"field": "start day"}}, '
 '"else": {"if": {"op": "!=", "left": {"field": "censor day"}, "right": {"literal": null}}, "then": {"op": "-", '
 '"left": {"field": "censor day"}, "right": {"field": "start day"}}, "else": {"literal": 0}}}}}, {"filter": {"op": '
 '">=", "left": {"field": "survival days"}, "right": {"literal": 0}}}, {"derive": {"survival years": {"op": "/", '
 '"left": {"field": "survival days"}, "right": {"literal": 365.25}}}}, {"derive": {"censor year": {"if": {"op": "!=", '
 '"left": {"field": "end day"}, "right": {"literal": null}}, "then": {"literal": null}, "else": {"if": {"op": "!=", '
 '"left": {"field": "censor day"}, "right": {"literal": null}}, "then": {"field": "survival years"}, "else": '
 '{"literal": null}}}}}, {"derive": {"cohort end": {"agg": "max", "field": "survival years"}}}, {"groupby": '
 '"stratum"}, {"derive": {"subjects": {"agg": "count"}, "deaths": {"agg": "sum", "field": "died"}}}, {"orderby": '
 '{"field": ["survival years", "censored last", "<E1.F1>"], "order": "asc"}}, {"derive": {"at risk": {"op": "+", '
 '"left": {"op": "-", "left": {"field": "subjects"}, "right": {"window": "rank"}}, "right": {"literal": 1}}}}, '
 '{"derive": {"km factor": {"op": "-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": "died"}, '
 '"right": {"field": "at risk"}}}}}, {"derive": {"km log": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": '
 '"km factor"}, "right": {"literal": 0}}, "then": {"field": "km factor"}, "else": {"literal": 1}}]}, "km exhausted": '
 '{"if": {"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"literal": 1}}}}, {"derive": {"greenwood term": {"if": {"op": ">", "left": {"field": "at risk"}, "right": {"field": '
 '"died"}}, "then": {"op": "/", "left": {"field": "died"}, "right": {"op": "*", "left": {"field": "at risk"}, "right": '
 '{"op": "-", "left": {"field": "at risk"}, "right": {"field": "died"}}}}, "else": {"literal": 0}}}}, {"derive": {"km '
 'log sum": {"rolling": {"expression": {"agg": "sum", "field": "km log"}}}, "km exhausted so far": {"rolling": '
 '{"expression": {"agg": "sum", "field": "km exhausted"}}}, "greenwood sum": {"rolling": {"expression": {"agg": "sum", '
 '"field": "greenwood term"}}}, "events so far": {"rolling": {"expression": {"agg": "sum", "field": "died"}}}}}, '
 '{"derive": {"km percentage": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, '
 '"then": {"literal": 0}, "else": {"op": "*", "left": {"fn": "exp", "args": [{"field": "km log sum"}]}, "right": '
 '{"literal": 100}}}}}, {"derive": {"basic percentage": {"op": "*", "left": {"op": "-", "left": {"literal": 1}, '
 '"right": {"op": "/", "left": {"field": "events so far"}, "right": {"field": "subjects"}}}, "right": {"literal": '
 '100}}, "kaplan meier": "<ESTIMATOR>"}}, {"derive": {"survival percentage": {"if": {"op": "==", "left": {"field": '
 '"kaplan meier"}, "right": {"literal": 1}}, "then": {"field": "km percentage"}, "else": {"field": "basic '
 'percentage"}}}}, {"derive": {"km log se": {"op": "/", "left": {"fn": "exp", "args": [{"op": "*", "left": {"fn": '
 '"log", "args": [{"if": {"op": ">", "left": {"field": "greenwood sum"}, "right": {"literal": 0}}, "then": {"field": '
 '"greenwood sum"}, "else": {"literal": 1}}]}, "right": {"literal": 0.5}}]}, "right": {"if": {"op": "<", "left": '
 '{"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "-", "left": {"literal": 0}, "right": {"field": '
 '"km log sum"}}, "else": {"literal": 1}}}}}, {"derive": {"ci requested": "<CI>"}}, {"derive": {"ci lower": {"if": '
 '{"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": {"literal": 1}}, "right": {"op": "==", '
 '"left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": {"op": ">", "left": {"field": "km '
 'exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"if": {"op": "<", "left": {"field": '
 '"km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": {"literal": 1.959963984540054}, '
 '"right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": {"field": "km percentage"}}}, "else": '
 '{"literal": null}}, "ci upper": {"if": {"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": '
 '{"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": '
 '{"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": '
 '"exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"literal": -1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": '
 '{"field": "km percentage"}}}, "else": {"literal": null}}}}, {"derive": {"horizon years": "<HORIZON>"}}, {"derive": '
 '{"horizon time": {"op": "*", "left": {"field": "horizon years"}, "right": {"literal": 1}}}}, {"derive": {"curve '
 'cut": {"if": {"op": ">", "left": {"field": "cohort end"}, "right": {"field": "horizon time"}}, "then": {"literal": '
 '1}, "else": {"literal": 0}}}}, {"filter": {"op": "<=", "left": {"field": "survival years"}, "right": {"field": '
 '"horizon time"}}}, {"derive": {"curve end": {"agg": "max", "field": "survival years"}, "events in window": {"agg": '
 '"sum", "field": "died"}}}, {"derive": {"final percentage": {"agg": "min", "field": "survival percentage"}}}, '
 '{"derive": {"label year": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": '
 '{"field": "curve end"}, "else": {"literal": null}}}}, {"derive": {"full survival": {"literal": 100}}}, {"derive": '
 '{"first year": {"agg": "min", "field": "survival years"}}}, {"derive": {"first percentage": {"agg": "max", "field": '
 '"survival percentage"}}}, {"derive": {"lead year": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 1}}, "then": {"literal": 0}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}}, "drop year": {"if": {"op": "<=", '
 '"left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}, '
 '"drop percentage": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": {"field": "full '
 'survival"}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": '
 '"first percentage"}, "else": {"literal": null}}}}}, {"derive": {"_label_offset": {"op": "+", "left": {"field": '
 '"final percentage"}, "right": {"literal": 0.5}}}}, {"derive": {"final survival": {"op": "-", "left": {"field": '
 '"_label_offset"}, "right": {"op": "%", "left": {"field": "_label_offset"}, "right": {"literal": 1}}}}}, {"derive": '
 '{"final label": {"concat": [{"field": "stratum"}, {"literal": " "}, {"field": "final survival"}, {"literal": "%"}, '
 '{"if": {"op": "==", "left": {"field": "curve cut"}, "right": {"literal": 1}}, "then": {"concat": [{"literal": " at '
 '"}, {"field": "horizon years"}, {"literal": "y"}]}, "else": {"literal": ""}}, {"literal": " (n="}, {"field": '
 '"subjects"}, {"literal": ", "}, {"field": "events in window"}, {"literal": " events)"}]}}}, {"derive": {"label year '
 'above": {"if": {"op": ">=", "left": {"field": "final percentage"}, "right": {"literal": 85}}, "then": {"literal": '
 'null}, "else": {"field": "label year"}}, "label year below": {"if": {"op": ">=", "left": {"field": "final '
 'percentage"}, "right": {"literal": 85}}, "then": {"field": "label year"}, "else": {"literal": null}}}}], '
 '"representation": [{"mark": "line", "mapping": [{"encoding": "x", "field": "lead year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "full survival", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "line", "mapping": [{"encoding": "x", "field": "drop year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "drop percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "area", "mapping": [{"encoding": "x", "field": "survival years", "type": '
 '"quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "ci lower", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}, "title": "survival (%)"}, {"encoding": "y2", "field": "ci upper", '
 '"type": "quantitative"}, {"encoding": "opacity", "value": 0.12}, {"encoding": "color", "field": "stratum", "type": '
 '"nominal", "omitLegend": true}], "interpolate": "step-after"}, {"mark": "line", "mapping": [{"encoding": "x", '
 '"field": "survival years", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": '
 '"y", "field": "survival percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}, "title": "survival '
 '(%)"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], "interpolate": '
 '"step-after"}, {"mark": "point", "mapping": [{"encoding": "x", "field": "censor year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "survival percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "shape", "value": '
 '"M-0.09,-0.5L0.09,-0.5L0.09,0.5L-0.09,0.5Z"}, {"encoding": "size", "value": 500}, {"encoding": "color", "field": '
 '"stratum", "type": "nominal", "omitLegend": true}]}, {"mark": "text", "mapping": [{"encoding": "x", "field": "label '
 'year above", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": '
 '"final percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "text", "field": "final '
 'label", "type": "nominal"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], '
 '"align": "right", "dy": -9, "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}, {"mark": '
 '"text", "mapping": [{"encoding": "x", "field": "label year below", "type": "quantitative", "title": "survival '
 'years", "domain": {"min": 0}}, {"encoding": "y", "field": "final percentage", "type": "quantitative", "domain": '
 '{"min": 0, "max": 100}}, {"encoding": "text", "field": "final label", "type": "nominal"}, {"encoding": "color", '
 '"field": "stratum", "type": "nominal", "omitLegend": true}], "align": "right", "dy": 10, "stroke": "white", '
 '"strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}], "title": {"text": "<E2.F>", "align": "right"}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}, {"name": "<E3>", '
 '"source": "<E3.url>"}], "transformation": [{"join": {"on": ["<E1.F1>", "<E2.F1:n>"]}, "in": ["<E1>", "<E2>"], "out": '
 '"<E1>__<E2>"}, {"derive": {"censor day": {"if": {"op": "==", "left": {"field": "<E3.F2:n>"}, "right": {"literal": '
 '"<V3>"}}, "then": {"field": "<E3.F3:q>"}, "else": {"literal": null}}}, "in": "<E3>", "out": "<E3>__c"}, {"groupby": '
 '"<E3.F1:n>", "in": "<E3>__c"}, {"rollup": {"censor day": {"op": "max", "field": "censor day"}}, "in": "<E3>__c", '
 '"out": "<E3>__by_subject"}, {"join": {"on": ["<E1.F1>", "<E3.F1>"], "kind": "left"}, "in": ["<E1>__<E2>", '
 '"<E3>__by_subject"], "out": "<E1>__cens"}, {"unnest": {"field": "<E2.F:n>", "separator": ";"}}, {"filter": {"op": '
 '"!=", "left": {"field": "<E1.F3:q>"}, "right": {"literal": null}}}, {"derive": {"start day": {"if": {"op": "==", '
 '"left": {"field": "<E1.F2:n>"}, "right": {"literal": "<V1>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": '
 'null}}, "end day": {"if": {"op": "==", "left": {"field": "<E1.F2>"}, "right": {"literal": "<V2:list>"}}, "then": '
 '{"field": "<E1.F3>"}, "else": {"literal": null}}}}, {"groupby": "<E1.F1:n>"}, {"derive": {"subject start": {"agg": '
 '"min", "field": "start day"}, "subject end": {"agg": "min", "field": "end day"}}}, {"filter": {"op": "!=", "left": '
 '{"field": "<E2.F:n>"}, "right": {"literal": null}}}, {"derive": {"stratum": "<GROUP:E2.F>"}}, {"filter": {"op": '
 '"!=", "left": {"field": "stratum"}, "right": {"literal": null}}}, {"groupby": ["<E1.F1>", "stratum"]}, {"rollup": '
 '{"start day": {"op": "min", "field": "subject start"}, "end day": {"op": "max", "field": "subject end"}, "censor '
 'day": {"op": "max", "field": "censor day"}}}, {"filter": {"op": "!=", "left": {"field": "start day"}, "right": '
 '{"literal": null}}}, {"derive": {"died": {"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": '
 'null}}, "then": {"literal": 1}, "else": {"literal": 0}}, "censored last": {"if": {"op": "!=", "left": {"field": "end '
 'day"}, "right": {"literal": null}}, "then": {"literal": 0}, "else": {"literal": 1}}, "survival days": {"if": {"op": '
 '"!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"op": "-", "left": {"field": "end day"}, '
 '"right": {"field": "start day"}}, "else": {"if": {"op": "!=", "left": {"field": "censor day"}, "right": {"literal": '
 'null}}, "then": {"op": "-", "left": {"field": "censor day"}, "right": {"field": "start day"}}, "else": {"literal": '
 '0}}}}}, {"filter": {"op": ">=", "left": {"field": "survival days"}, "right": {"literal": 0}}}, {"derive": {"survival '
 'years": {"op": "/", "left": {"field": "survival days"}, "right": {"literal": 365.25}}}}, {"derive": {"censor year": '
 '{"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"literal": null}, "else": '
 '{"if": {"op": "!=", "left": {"field": "censor day"}, "right": {"literal": null}}, "then": {"field": "survival '
 'years"}, "else": {"literal": null}}}}}, {"derive": {"cohort end": {"agg": "max", "field": "survival years"}}}, '
 '{"groupby": "stratum"}, {"derive": {"subjects": {"agg": "count"}, "deaths": {"agg": "sum", "field": "died"}}}, '
 '{"orderby": {"field": ["survival years", "censored last", "<E1.F1>"], "order": "asc"}}, {"derive": {"at risk": '
 '{"op": "+", "left": {"op": "-", "left": {"field": "subjects"}, "right": {"window": "rank"}}, "right": {"literal": '
 '1}}}}, {"derive": {"km factor": {"op": "-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": "died"}, '
 '"right": {"field": "at risk"}}}}}, {"derive": {"km log": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": '
 '"km factor"}, "right": {"literal": 0}}, "then": {"field": "km factor"}, "else": {"literal": 1}}]}, "km exhausted": '
 '{"if": {"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"literal": 1}}}}, {"derive": {"greenwood term": {"if": {"op": ">", "left": {"field": "at risk"}, "right": {"field": '
 '"died"}}, "then": {"op": "/", "left": {"field": "died"}, "right": {"op": "*", "left": {"field": "at risk"}, "right": '
 '{"op": "-", "left": {"field": "at risk"}, "right": {"field": "died"}}}}, "else": {"literal": 0}}}}, {"derive": {"km '
 'log sum": {"rolling": {"expression": {"agg": "sum", "field": "km log"}}}, "km exhausted so far": {"rolling": '
 '{"expression": {"agg": "sum", "field": "km exhausted"}}}, "greenwood sum": {"rolling": {"expression": {"agg": "sum", '
 '"field": "greenwood term"}}}, "events so far": {"rolling": {"expression": {"agg": "sum", "field": "died"}}}}}, '
 '{"derive": {"km percentage": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, '
 '"then": {"literal": 0}, "else": {"op": "*", "left": {"fn": "exp", "args": [{"field": "km log sum"}]}, "right": '
 '{"literal": 100}}}}}, {"derive": {"basic percentage": {"op": "*", "left": {"op": "-", "left": {"literal": 1}, '
 '"right": {"op": "/", "left": {"field": "events so far"}, "right": {"field": "subjects"}}}, "right": {"literal": '
 '100}}, "kaplan meier": "<ESTIMATOR>"}}, {"derive": {"survival percentage": {"if": {"op": "==", "left": {"field": '
 '"kaplan meier"}, "right": {"literal": 1}}, "then": {"field": "km percentage"}, "else": {"field": "basic '
 'percentage"}}}}, {"derive": {"km log se": {"op": "/", "left": {"fn": "exp", "args": [{"op": "*", "left": {"fn": '
 '"log", "args": [{"if": {"op": ">", "left": {"field": "greenwood sum"}, "right": {"literal": 0}}, "then": {"field": '
 '"greenwood sum"}, "else": {"literal": 1}}]}, "right": {"literal": 0.5}}]}, "right": {"if": {"op": "<", "left": '
 '{"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "-", "left": {"literal": 0}, "right": {"field": '
 '"km log sum"}}, "else": {"literal": 1}}}}}, {"derive": {"ci requested": "<CI>"}}, {"derive": {"ci lower": {"if": '
 '{"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": {"literal": 1}}, "right": {"op": "==", '
 '"left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": {"op": ">", "left": {"field": "km '
 'exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"if": {"op": "<", "left": {"field": '
 '"km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": {"literal": 1.959963984540054}, '
 '"right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": {"field": "km percentage"}}}, "else": '
 '{"literal": null}}, "ci upper": {"if": {"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": '
 '{"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": '
 '{"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": '
 '"exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"literal": -1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": '
 '{"field": "km percentage"}}}, "else": {"literal": null}}}}, {"derive": {"horizon years": "<HORIZON>"}}, {"derive": '
 '{"horizon time": {"op": "*", "left": {"field": "horizon years"}, "right": {"literal": 1}}}}, {"derive": {"curve '
 'cut": {"if": {"op": ">", "left": {"field": "cohort end"}, "right": {"field": "horizon time"}}, "then": {"literal": '
 '1}, "else": {"literal": 0}}}}, {"filter": {"op": "<=", "left": {"field": "survival years"}, "right": {"field": '
 '"horizon time"}}}, {"derive": {"curve end": {"agg": "max", "field": "survival years"}, "events in window": {"agg": '
 '"sum", "field": "died"}}}, {"derive": {"final percentage": {"agg": "min", "field": "survival percentage"}}}, '
 '{"derive": {"label year": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": '
 '{"field": "curve end"}, "else": {"literal": null}}}}, {"derive": {"full survival": {"literal": 100}}}, {"derive": '
 '{"first year": {"agg": "min", "field": "survival years"}}}, {"derive": {"first percentage": {"agg": "max", "field": '
 '"survival percentage"}}}, {"derive": {"lead year": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 1}}, "then": {"literal": 0}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}}, "drop year": {"if": {"op": "<=", '
 '"left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}, '
 '"drop percentage": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": {"field": "full '
 'survival"}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": '
 '"first percentage"}, "else": {"literal": null}}}}}, {"derive": {"_label_offset": {"op": "+", "left": {"field": '
 '"final percentage"}, "right": {"literal": 0.5}}}}, {"derive": {"final survival": {"op": "-", "left": {"field": '
 '"_label_offset"}, "right": {"op": "%", "left": {"field": "_label_offset"}, "right": {"literal": 1}}}}}, {"derive": '
 '{"final label": {"concat": [{"field": "stratum"}, {"literal": " "}, {"field": "final survival"}, {"literal": "%"}, '
 '{"if": {"op": "==", "left": {"field": "curve cut"}, "right": {"literal": 1}}, "then": {"concat": [{"literal": " at '
 '"}, {"field": "horizon years"}, {"literal": "y"}]}, "else": {"literal": ""}}, {"literal": " (n="}, {"field": '
 '"subjects"}, {"literal": ", "}, {"field": "events in window"}, {"literal": " events)"}]}}}, {"derive": {"label year '
 'above": {"if": {"op": ">=", "left": {"field": "final percentage"}, "right": {"literal": 85}}, "then": {"literal": '
 'null}, "else": {"field": "label year"}}, "label year below": {"if": {"op": ">=", "left": {"field": "final '
 'percentage"}, "right": {"literal": 85}}, "then": {"field": "label year"}, "else": {"literal": null}}}}], '
 '"representation": [{"mark": "line", "mapping": [{"encoding": "x", "field": "lead year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "full survival", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "line", "mapping": [{"encoding": "x", "field": "drop year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "drop percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "area", "mapping": [{"encoding": "x", "field": "survival years", "type": '
 '"quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "ci lower", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}, "title": "survival (%)"}, {"encoding": "y2", "field": "ci upper", '
 '"type": "quantitative"}, {"encoding": "opacity", "value": 0.12}, {"encoding": "color", "field": "stratum", "type": '
 '"nominal", "omitLegend": true}], "interpolate": "step-after"}, {"mark": "line", "mapping": [{"encoding": "x", '
 '"field": "survival years", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": '
 '"y", "field": "survival percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}, "title": "survival '
 '(%)"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], "interpolate": '
 '"step-after"}, {"mark": "point", "mapping": [{"encoding": "x", "field": "censor year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "survival percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "shape", "value": '
 '"M-0.09,-0.5L0.09,-0.5L0.09,0.5L-0.09,0.5Z"}, {"encoding": "size", "value": 500}, {"encoding": "color", "field": '
 '"stratum", "type": "nominal", "omitLegend": true}]}, {"mark": "text", "mapping": [{"encoding": "x", "field": "label '
 'year above", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": '
 '"final percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "text", "field": "final '
 'label", "type": "nominal"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], '
 '"align": "right", "dy": -9, "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}, {"mark": '
 '"text", "mapping": [{"encoding": "x", "field": "label year below", "type": "quantitative", "title": "survival '
 'years", "domain": {"min": 0}}, {"encoding": "y", "field": "final percentage", "type": "quantitative", "domain": '
 '{"min": 0, "max": 100}}, {"encoding": "text", "field": "final label", "type": "nominal"}, {"encoding": "color", '
 '"field": "stratum", "type": "nominal", "omitLegend": true}], "align": "right", "dy": 10, "stroke": "white", '
 '"strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}], "title": {"text": "<E2.F>", "align": "right"}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}, {"name": "<E3>", '
 '"source": "<E3.url>"}], "transformation": [{"derive": {"membership tag": "<GROUPTAG:E2.F>"}, "in": "<E2>", "out": '
 '"<E2>__m"}, {"groupby": "<E2.F1:n>", "in": "<E2>__m"}, {"rollup": {"membership tag": {"op": "min", "field": '
 '"membership tag"}}, "in": "<E2>__m", "out": "<E2>__by_subject"}, {"join": {"on": ["<E1.F1>", "<E2.F1>"], "kind": '
 '"left"}, "in": ["<E1>", "<E2>__by_subject"], "out": "<E1>__p"}, {"derive": {"censor day": {"if": {"op": "==", '
 '"left": {"field": "<E3.F2:n>"}, "right": {"literal": "<V3>"}}, "then": {"field": "<E3.F3:q>"}, "else": {"literal": '
 'null}}}, "in": "<E3>", "out": "<E3>__c"}, {"groupby": "<E3.F1:n>", "in": "<E3>__c"}, {"rollup": {"censor day": '
 '{"op": "max", "field": "censor day"}}, "in": "<E3>__c", "out": "<E3>__by_subject"}, {"join": {"on": ["<E1.F1>", '
 '"<E3.F1>"], "kind": "left"}, "in": ["<E1>__p", "<E3>__by_subject"], "out": "<E1>__cens"}, {"filter": {"op": "!=", '
 '"left": {"field": "<E1.F3:q>"}, "right": {"literal": null}}}, {"derive": {"start day": {"if": {"op": "==", "left": '
 '{"field": "<E1.F2:n>"}, "right": {"literal": "<V1>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": null}}, '
 '"end day": {"if": {"op": "==", "left": {"field": "<E1.F2>"}, "right": {"literal": "<V2:list>"}}, "then": {"field": '
 '"<E1.F3>"}, "else": {"literal": null}}, "stratum": "<GROUPLABEL:E2.F>"}}, {"groupby": "<E1.F1:n>"}, {"rollup": '
 '{"start day": {"op": "min", "field": "start day"}, "end day": {"op": "min", "field": "end day"}, "censor day": '
 '{"op": "max", "field": "censor day"}, "stratum": {"op": "max", "field": "stratum"}}}, {"filter": {"op": "!=", '
 '"left": {"field": "start day"}, "right": {"literal": null}}}, {"derive": {"died": {"if": {"op": "!=", "left": '
 '{"field": "end day"}, "right": {"literal": null}}, "then": {"literal": 1}, "else": {"literal": 0}}, "censored last": '
 '{"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"literal": 0}, "else": '
 '{"literal": 1}}, "survival days": {"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, '
 '"then": {"op": "-", "left": {"field": "end day"}, "right": {"field": "start day"}}, "else": {"if": {"op": "!=", '
 '"left": {"field": "censor day"}, "right": {"literal": null}}, "then": {"op": "-", "left": {"field": "censor day"}, '
 '"right": {"field": "start day"}}, "else": {"literal": 0}}}}}, {"filter": {"op": ">=", "left": {"field": "survival '
 'days"}, "right": {"literal": 0}}}, {"derive": {"survival years": {"op": "/", "left": {"field": "survival days"}, '
 '"right": {"literal": 365.25}}}}, {"derive": {"censor year": {"if": {"op": "!=", "left": {"field": "end day"}, '
 '"right": {"literal": null}}, "then": {"literal": null}, "else": {"if": {"op": "!=", "left": {"field": "censor day"}, '
 '"right": {"literal": null}}, "then": {"field": "survival years"}, "else": {"literal": null}}}}}, {"derive": {"cohort '
 'end": {"agg": "max", "field": "survival years"}}}, {"groupby": "stratum"}, {"derive": {"subjects": {"agg": "count"}, '
 '"deaths": {"agg": "sum", "field": "died"}}}, {"orderby": {"field": ["survival years", "censored last", "<E1.F1>"], '
 '"order": "asc"}}, {"derive": {"at risk": {"op": "+", "left": {"op": "-", "left": {"field": "subjects"}, "right": '
 '{"window": "rank"}}, "right": {"literal": 1}}}}, {"derive": {"km factor": {"op": "-", "left": {"literal": 1}, '
 '"right": {"op": "/", "left": {"field": "died"}, "right": {"field": "at risk"}}}}}, {"derive": {"km log": {"fn": '
 '"log", "args": [{"if": {"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, "then": {"field": "km '
 'factor"}, "else": {"literal": 1}}]}, "km exhausted": {"if": {"op": ">", "left": {"field": "km factor"}, "right": '
 '{"literal": 0}}, "then": {"literal": 0}, "else": {"literal": 1}}}}, {"derive": {"greenwood term": {"if": {"op": ">", '
 '"left": {"field": "at risk"}, "right": {"field": "died"}}, "then": {"op": "/", "left": {"field": "died"}, "right": '
 '{"op": "*", "left": {"field": "at risk"}, "right": {"op": "-", "left": {"field": "at risk"}, "right": {"field": '
 '"died"}}}}, "else": {"literal": 0}}}}, {"derive": {"km log sum": {"rolling": {"expression": {"agg": "sum", "field": '
 '"km log"}}}, "km exhausted so far": {"rolling": {"expression": {"agg": "sum", "field": "km exhausted"}}}, "greenwood '
 'sum": {"rolling": {"expression": {"agg": "sum", "field": "greenwood term"}}}, "events so far": {"rolling": '
 '{"expression": {"agg": "sum", "field": "died"}}}}}, {"derive": {"km percentage": {"if": {"op": ">", "left": '
 '{"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"op": "*", "left": '
 '{"fn": "exp", "args": [{"field": "km log sum"}]}, "right": {"literal": 100}}}}}, {"derive": {"basic percentage": '
 '{"op": "*", "left": {"op": "-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": "events so far"}, '
 '"right": {"field": "subjects"}}}, "right": {"literal": 100}}, "kaplan meier": "<ESTIMATOR>"}}, {"derive": {"survival '
 'percentage": {"if": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}, "then": {"field": "km '
 'percentage"}, "else": {"field": "basic percentage"}}}}, {"derive": {"km log se": {"op": "/", "left": {"fn": "exp", '
 '"args": [{"op": "*", "left": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": "greenwood sum"}, "right": '
 '{"literal": 0}}, "then": {"field": "greenwood sum"}, "else": {"literal": 1}}]}, "right": {"literal": 0.5}}]}, '
 '"right": {"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "-", "left": '
 '{"literal": 0}, "right": {"field": "km log sum"}}, "else": {"literal": 1}}}}}, {"derive": {"ci requested": "<CI>"}}, '
 '{"derive": {"ci lower": {"if": {"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": '
 '{"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": '
 '{"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": '
 '"exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"literal": 1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": {"field": '
 '"km percentage"}}}, "else": {"literal": null}}, "ci upper": {"if": {"op": "&&", "left": {"op": "==", "left": '
 '{"field": "ci requested"}, "right": {"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, '
 '"right": {"literal": 1}}}, "then": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": '
 '0}}, "then": {"literal": 0}, "else": {"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, '
 '"then": {"op": "*", "left": {"fn": "exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": '
 '"exp", "args": [{"op": "*", "left": {"literal": -1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": '
 '{"literal": 100}}, "else": {"field": "km percentage"}}}, "else": {"literal": null}}}}, {"derive": {"horizon years": '
 '"<HORIZON>"}}, {"derive": {"horizon time": {"op": "*", "left": {"field": "horizon years"}, "right": {"literal": '
 '1}}}}, {"derive": {"curve cut": {"if": {"op": ">", "left": {"field": "cohort end"}, "right": {"field": "horizon '
 'time"}}, "then": {"literal": 1}, "else": {"literal": 0}}}}, {"filter": {"op": "<=", "left": {"field": "survival '
 'years"}, "right": {"field": "horizon time"}}}, {"derive": {"curve end": {"agg": "max", "field": "survival years"}, '
 '"events in window": {"agg": "sum", "field": "died"}}}, {"derive": {"final percentage": {"agg": "min", "field": '
 '"survival percentage"}}}, {"derive": {"label year": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 1}}, "then": {"field": "curve end"}, "else": {"literal": null}}}}, {"derive": {"full survival": '
 '{"literal": 100}}}, {"derive": {"first year": {"agg": "min", "field": "survival years"}}}, {"derive": {"first '
 'percentage": {"agg": "max", "field": "survival percentage"}}}, {"derive": {"lead year": {"if": {"op": "==", "left": '
 '{"window": "rank"}, "right": {"literal": 1}}, "then": {"literal": 0}, "else": {"if": {"op": "==", "left": {"window": '
 '"rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}}, "drop year": {"if": '
 '{"op": "<=", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": '
 '{"literal": null}}, "drop percentage": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, '
 '"then": {"field": "full survival"}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": '
 '2}}, "then": {"field": "first percentage"}, "else": {"literal": null}}}}}, {"derive": {"_label_offset": {"op": "+", '
 '"left": {"field": "final percentage"}, "right": {"literal": 0.5}}}}, {"derive": {"final survival": {"op": "-", '
 '"left": {"field": "_label_offset"}, "right": {"op": "%", "left": {"field": "_label_offset"}, "right": {"literal": '
 '1}}}}}, {"derive": {"final label": {"concat": [{"field": "stratum"}, {"literal": " "}, {"field": "final survival"}, '
 '{"literal": "%"}, {"if": {"op": "==", "left": {"field": "curve cut"}, "right": {"literal": 1}}, "then": {"concat": '
 '[{"literal": " at "}, {"field": "horizon years"}, {"literal": "y"}]}, "else": {"literal": ""}}, {"literal": " (n="}, '
 '{"field": "subjects"}, {"literal": ", "}, {"field": "events in window"}, {"literal": " events)"}]}}}, {"derive": '
 '{"label year above": {"if": {"op": ">=", "left": {"field": "final percentage"}, "right": {"literal": 85}}, "then": '
 '{"literal": null}, "else": {"field": "label year"}}, "label year below": {"if": {"op": ">=", "left": {"field": '
 '"final percentage"}, "right": {"literal": 85}}, "then": {"field": "label year"}, "else": {"literal": null}}}}], '
 '"representation": [{"mark": "line", "mapping": [{"encoding": "x", "field": "lead year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "full survival", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "line", "mapping": [{"encoding": "x", "field": "drop year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "drop percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", '
 '"omitLegend": true}]}, {"mark": "area", "mapping": [{"encoding": "x", "field": "survival years", "type": '
 '"quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "ci lower", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}, "title": "survival (%)"}, {"encoding": "y2", "field": "ci upper", '
 '"type": "quantitative"}, {"encoding": "opacity", "value": 0.12}, {"encoding": "color", "field": "stratum", "type": '
 '"nominal", "omitLegend": true}], "interpolate": "step-after"}, {"mark": "line", "mapping": [{"encoding": "x", '
 '"field": "survival years", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": '
 '"y", "field": "survival percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}, "title": "survival '
 '(%)"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], "interpolate": '
 '"step-after"}, {"mark": "point", "mapping": [{"encoding": "x", "field": "censor year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "survival percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "shape", "value": '
 '"M-0.09,-0.5L0.09,-0.5L0.09,0.5L-0.09,0.5Z"}, {"encoding": "size", "value": 500}, {"encoding": "color", "field": '
 '"stratum", "type": "nominal", "omitLegend": true}]}, {"mark": "text", "mapping": [{"encoding": "x", "field": "label '
 'year above", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": '
 '"final percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "text", "field": "final '
 'label", "type": "nominal"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], '
 '"align": "right", "dy": -9, "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}, {"mark": '
 '"text", "mapping": [{"encoding": "x", "field": "label year below", "type": "quantitative", "title": "survival '
 'years", "domain": {"min": 0}}, {"encoding": "y", "field": "final percentage", "type": "quantitative", "domain": '
 '{"min": 0, "max": 100}}, {"encoding": "text", "field": "final label", "type": "nominal"}, {"encoding": "color", '
 '"field": "stratum", "type": "nominal", "omitLegend": true}], "align": "right", "dy": 10, "stroke": "white", '
 '"strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}], "title": {"text": "<E2.F>", "align": "right"}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}, {"name": "<E3>", '
 '"source": "<E3.url>"}], "transformation": [{"groupby": "<E2.F1:n>", "in": "<E2>"}, {"rollup": {"in second table": '
 '{"op": "count"}}, "in": "<E2>", "out": "<E2>__by_subject"}, {"join": {"on": ["<E1.F1>", "<E2.F1>"], "kind": "left"}, '
 '"in": ["<E1>", "<E2>__by_subject"], "out": "<E1>__p"}, {"derive": {"censor day": {"if": {"op": "==", "left": '
 '{"field": "<E3.F2:n>"}, "right": {"literal": "<V3>"}}, "then": {"field": "<E3.F3:q>"}, "else": {"literal": null}}}, '
 '"in": "<E3>", "out": "<E3>__c"}, {"groupby": "<E3.F1:n>", "in": "<E3>__c"}, {"rollup": {"censor day": {"op": "max", '
 '"field": "censor day"}}, "in": "<E3>__c", "out": "<E3>__by_subject"}, {"join": {"on": ["<E1.F1>", "<E3.F1>"], '
 '"kind": "left"}, "in": ["<E1>__p", "<E3>__by_subject"], "out": "<E1>__cens"}, {"filter": {"op": "!=", "left": '
 '{"field": "<E1.F3:q>"}, "right": {"literal": null}}}, {"derive": {"start day": {"if": {"op": "==", "left": {"field": '
 '"<E1.F2:n>"}, "right": {"literal": "<V1>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": null}}, "end day": '
 '{"if": {"op": "==", "left": {"field": "<E1.F2>"}, "right": {"literal": "<V2:list>"}}, "then": {"field": "<E1.F3>"}, '
 '"else": {"literal": null}}, "group": {"if": {"op": "!=", "left": {"field": "in second table"}, "right": {"literal": '
 'null}}, "then": {"literal": "<E2>"}, "else": {"literal": "No <E2>"}}}}, {"groupby": "<E1.F1:n>"}, {"rollup": {"start '
 'day": {"op": "min", "field": "start day"}, "end day": {"op": "min", "field": "end day"}, "censor day": {"op": "max", '
 '"field": "censor day"}, "group": {"op": "max", "field": "group"}}}, {"filter": {"op": "!=", "left": {"field": "start '
 'day"}, "right": {"literal": null}}}, {"derive": {"died": {"if": {"op": "!=", "left": {"field": "end day"}, "right": '
 '{"literal": null}}, "then": {"literal": 1}, "else": {"literal": 0}}, "censored last": {"if": {"op": "!=", "left": '
 '{"field": "end day"}, "right": {"literal": null}}, "then": {"literal": 0}, "else": {"literal": 1}}, "survival days": '
 '{"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"op": "-", "left": {"field": '
 '"end day"}, "right": {"field": "start day"}}, "else": {"if": {"op": "!=", "left": {"field": "censor day"}, "right": '
 '{"literal": null}}, "then": {"op": "-", "left": {"field": "censor day"}, "right": {"field": "start day"}}, "else": '
 '{"literal": 0}}}}}, {"filter": {"op": ">=", "left": {"field": "survival days"}, "right": {"literal": 0}}}, '
 '{"derive": {"survival years": {"op": "/", "left": {"field": "survival days"}, "right": {"literal": 365.25}}}}, '
 '{"derive": {"censor year": {"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": '
 '{"literal": null}, "else": {"if": {"op": "!=", "left": {"field": "censor day"}, "right": {"literal": null}}, "then": '
 '{"field": "survival years"}, "else": {"literal": null}}}}}, {"derive": {"cohort end": {"agg": "max", "field": '
 '"survival years"}}}, {"groupby": "group"}, {"derive": {"subjects": {"agg": "count"}, "deaths": {"agg": "sum", '
 '"field": "died"}}}, {"orderby": {"field": ["survival years", "censored last", "<E1.F1>"], "order": "asc"}}, '
 '{"derive": {"at risk": {"op": "+", "left": {"op": "-", "left": {"field": "subjects"}, "right": {"window": "rank"}}, '
 '"right": {"literal": 1}}}}, {"derive": {"km factor": {"op": "-", "left": {"literal": 1}, "right": {"op": "/", '
 '"left": {"field": "died"}, "right": {"field": "at risk"}}}}}, {"derive": {"km log": {"fn": "log", "args": [{"if": '
 '{"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, "then": {"field": "km factor"}, "else": '
 '{"literal": 1}}]}, "km exhausted": {"if": {"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, '
 '"then": {"literal": 0}, "else": {"literal": 1}}}}, {"derive": {"greenwood term": {"if": {"op": ">", "left": '
 '{"field": "at risk"}, "right": {"field": "died"}}, "then": {"op": "/", "left": {"field": "died"}, "right": {"op": '
 '"*", "left": {"field": "at risk"}, "right": {"op": "-", "left": {"field": "at risk"}, "right": {"field": "died"}}}}, '
 '"else": {"literal": 0}}}}, {"derive": {"km log sum": {"rolling": {"expression": {"agg": "sum", "field": "km log"}}}, '
 '"km exhausted so far": {"rolling": {"expression": {"agg": "sum", "field": "km exhausted"}}}, "greenwood sum": '
 '{"rolling": {"expression": {"agg": "sum", "field": "greenwood term"}}}, "events so far": {"rolling": {"expression": '
 '{"agg": "sum", "field": "died"}}}}}, {"derive": {"km percentage": {"if": {"op": ">", "left": {"field": "km exhausted '
 'so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"op": "*", "left": {"fn": "exp", "args": '
 '[{"field": "km log sum"}]}, "right": {"literal": 100}}}}}, {"derive": {"basic percentage": {"op": "*", "left": '
 '{"op": "-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": "events so far"}, "right": {"field": '
 '"subjects"}}}, "right": {"literal": 100}}, "kaplan meier": "<ESTIMATOR>"}}, {"derive": {"survival percentage": '
 '{"if": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}, "then": {"field": "km percentage"}, '
 '"else": {"field": "basic percentage"}}}}, {"derive": {"km log se": {"op": "/", "left": {"fn": "exp", "args": [{"op": '
 '"*", "left": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": "greenwood sum"}, "right": {"literal": 0}}, '
 '"then": {"field": "greenwood sum"}, "else": {"literal": 1}}]}, "right": {"literal": 0.5}}]}, "right": {"if": {"op": '
 '"<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "-", "left": {"literal": 0}, "right": '
 '{"field": "km log sum"}}, "else": {"literal": 1}}}}}, {"derive": {"ci requested": "<CI>"}}, {"derive": {"ci lower": '
 '{"if": {"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": {"literal": 1}}, "right": '
 '{"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": {"op": ">", "left": '
 '{"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"if": {"op": "<", '
 '"left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": "exp", "args": [{"op": '
 '"*", "left": {"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": {"literal": '
 '1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": {"field": "km '
 'percentage"}}}, "else": {"literal": null}}, "ci upper": {"if": {"op": "&&", "left": {"op": "==", "left": {"field": '
 '"ci requested"}, "right": {"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, "right": '
 '{"literal": 1}}}, "then": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, '
 '"then": {"literal": 0}, "else": {"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, '
 '"then": {"op": "*", "left": {"fn": "exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": '
 '"exp", "args": [{"op": "*", "left": {"literal": -1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": '
 '{"literal": 100}}, "else": {"field": "km percentage"}}}, "else": {"literal": null}}}}, {"derive": {"horizon years": '
 '"<HORIZON>"}}, {"derive": {"horizon time": {"op": "*", "left": {"field": "horizon years"}, "right": {"literal": '
 '1}}}}, {"derive": {"curve cut": {"if": {"op": ">", "left": {"field": "cohort end"}, "right": {"field": "horizon '
 'time"}}, "then": {"literal": 1}, "else": {"literal": 0}}}}, {"filter": {"op": "<=", "left": {"field": "survival '
 'years"}, "right": {"field": "horizon time"}}}, {"derive": {"curve end": {"agg": "max", "field": "survival years"}, '
 '"events in window": {"agg": "sum", "field": "died"}}}, {"derive": {"final percentage": {"agg": "min", "field": '
 '"survival percentage"}}}, {"derive": {"label year": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 1}}, "then": {"field": "curve end"}, "else": {"literal": null}}}}, {"derive": {"full survival": '
 '{"literal": 100}}}, {"derive": {"first year": {"agg": "min", "field": "survival years"}}}, {"derive": {"first '
 'percentage": {"agg": "max", "field": "survival percentage"}}}, {"derive": {"lead year": {"if": {"op": "==", "left": '
 '{"window": "rank"}, "right": {"literal": 1}}, "then": {"literal": 0}, "else": {"if": {"op": "==", "left": {"window": '
 '"rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}}, "drop year": {"if": '
 '{"op": "<=", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": '
 '{"literal": null}}, "drop percentage": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, '
 '"then": {"field": "full survival"}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": '
 '2}}, "then": {"field": "first percentage"}, "else": {"literal": null}}}}}, {"derive": {"_label_offset": {"op": "+", '
 '"left": {"field": "final percentage"}, "right": {"literal": 0.5}}}}, {"derive": {"final survival": {"op": "-", '
 '"left": {"field": "_label_offset"}, "right": {"op": "%", "left": {"field": "_label_offset"}, "right": {"literal": '
 '1}}}}}, {"derive": {"final label": {"concat": [{"field": "group"}, {"literal": " "}, {"field": "final survival"}, '
 '{"literal": "%"}, {"if": {"op": "==", "left": {"field": "curve cut"}, "right": {"literal": 1}}, "then": {"concat": '
 '[{"literal": " at "}, {"field": "horizon years"}, {"literal": "y"}]}, "else": {"literal": ""}}, {"literal": " (n="}, '
 '{"field": "subjects"}, {"literal": ", "}, {"field": "events in window"}, {"literal": " events)"}]}}}, {"derive": '
 '{"label year above": {"if": {"op": ">=", "left": {"field": "final percentage"}, "right": {"literal": 85}}, "then": '
 '{"literal": null}, "else": {"field": "label year"}}, "label year below": {"if": {"op": ">=", "left": {"field": '
 '"final percentage"}, "right": {"literal": 85}}, "then": {"field": "label year"}, "else": {"literal": null}}}}], '
 '"representation": [{"mark": "line", "mapping": [{"encoding": "x", "field": "lead year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "full survival", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "group", "type": "nominal", '
 '"omitLegend": true, "domain": ["<E2>", "No <E2>"]}]}, {"mark": "line", "mapping": [{"encoding": "x", "field": "drop '
 'year", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "drop '
 'percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "group", '
 '"type": "nominal", "omitLegend": true, "domain": ["<E2>", "No <E2>"]}]}, {"mark": "area", "mapping": [{"encoding": '
 '"x", "field": "survival years", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, '
 '{"encoding": "y", "field": "ci lower", "type": "quantitative", "domain": {"min": 0, "max": 100}, "title": "survival '
 '(%)"}, {"encoding": "y2", "field": "ci upper", "type": "quantitative"}, {"encoding": "opacity", "value": 0.12}, '
 '{"encoding": "color", "field": "group", "type": "nominal", "omitLegend": true, "domain": ["<E2>", "No <E2>"]}], '
 '"interpolate": "step-after"}, {"mark": "line", "mapping": [{"encoding": "x", "field": "survival years", "type": '
 '"quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "survival percentage", '
 '"type": "quantitative", "domain": {"min": 0, "max": 100}, "title": "survival (%)"}, {"encoding": "color", "field": '
 '"group", "type": "nominal", "omitLegend": true, "domain": ["<E2>", "No <E2>"]}], "interpolate": "step-after"}, '
 '{"mark": "point", "mapping": [{"encoding": "x", "field": "censor year", "type": "quantitative", "title": "survival '
 'years", "domain": {"min": 0}}, {"encoding": "y", "field": "survival percentage", "type": "quantitative", "domain": '
 '{"min": 0, "max": 100}}, {"encoding": "shape", "value": "M-0.09,-0.5L0.09,-0.5L0.09,0.5L-0.09,0.5Z"}, {"encoding": '
 '"size", "value": 500}, {"encoding": "color", "field": "group", "type": "nominal", "omitLegend": true, "domain": '
 '["<E2>", "No <E2>"]}]}, {"mark": "text", "mapping": [{"encoding": "x", "field": "label year above", "type": '
 '"quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "final percentage", '
 '"type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "text", "field": "final label", "type": '
 '"nominal"}, {"encoding": "color", "field": "group", "type": "nominal", "omitLegend": true, "domain": ["<E2>", "No '
 '<E2>"]}], "align": "right", "dy": -9, "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}, '
 '{"mark": "text", "mapping": [{"encoding": "x", "field": "label year below", "type": "quantitative", "title": '
 '"survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "final percentage", "type": "quantitative", '
 '"domain": {"min": 0, "max": 100}}, {"encoding": "text", "field": "final label", "type": "nominal"}, {"encoding": '
 '"color", "field": "group", "type": "nominal", "omitLegend": true, "domain": ["<E2>", "No <E2>"]}], "align": "right", '
 '"dy": 10, "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}], "title": {"text": "<E2>", '
 '"align": "right"}}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}, {"name": "<E3>", '
 '"source": "<E3.url>"}, {"name": "<E4>", "source": "<E4.url>"}], "transformation": [{"groupby": "<E2.F1:n>", "in": '
 '"<E2>"}, {"rollup": {"in second table": {"op": "count"}}, "in": "<E2>", "out": "<E2>__by_subject"}, {"join": {"on": '
 '["<E1.F1>", "<E2.F1>"], "kind": "left"}, "in": ["<E1>", "<E2>__by_subject"], "out": "<E1>__p"}, {"groupby": '
 '"<E3.F1:n>", "in": "<E3>"}, {"rollup": {"in third table": {"op": "count"}}, "in": "<E3>", "out": '
 '"<E3>__by_subject"}, {"join": {"on": ["<E1.F1>", "<E3.F1>"], "kind": "left"}, "in": ["<E1>__p", "<E3>__by_subject"], '
 '"out": "<E1>__p"}, {"derive": {"censor day": {"if": {"op": "==", "left": {"field": "<E4.F2:n>"}, "right": '
 '{"literal": "<V3>"}}, "then": {"field": "<E4.F3:q>"}, "else": {"literal": null}}}, "in": "<E4>", "out": "<E4>__c"}, '
 '{"groupby": "<E4.F1:n>", "in": "<E4>__c"}, {"rollup": {"censor day": {"op": "max", "field": "censor day"}}, "in": '
 '"<E4>__c", "out": "<E4>__by_subject"}, {"join": {"on": ["<E1.F1>", "<E4.F1>"], "kind": "left"}, "in": ["<E1>__p", '
 '"<E4>__by_subject"], "out": "<E1>__cens"}, {"filter": {"op": "!=", "left": {"field": "<E1.F3:q>"}, "right": '
 '{"literal": null}}}, {"derive": {"start day": {"if": {"op": "==", "left": {"field": "<E1.F2:n>"}, "right": '
 '{"literal": "<V1>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": null}}, "end day": {"if": {"op": "==", '
 '"left": {"field": "<E1.F2>"}, "right": {"literal": "<V2:list>"}}, "then": {"field": "<E1.F3>"}, "else": {"literal": '
 'null}}, "group": {"if": {"op": "!=", "left": {"field": "in second table"}, "right": {"literal": null}}, "then": '
 '{"if": {"op": "!=", "left": {"field": "in third table"}, "right": {"literal": null}}, "then": {"literal": "<E2> + '
 '<E3>"}, "else": {"literal": "<E2> only"}}, "else": {"if": {"op": "!=", "left": {"field": "in third table"}, "right": '
 '{"literal": null}}, "then": {"literal": "<E3> only"}, "else": {"literal": "Neither"}}}}}, {"groupby": "<E1.F1:n>"}, '
 '{"rollup": {"start day": {"op": "min", "field": "start day"}, "end day": {"op": "min", "field": "end day"}, "censor '
 'day": {"op": "max", "field": "censor day"}, "group": {"op": "max", "field": "group"}}}, {"filter": {"op": "!=", '
 '"left": {"field": "start day"}, "right": {"literal": null}}}, {"derive": {"died": {"if": {"op": "!=", "left": '
 '{"field": "end day"}, "right": {"literal": null}}, "then": {"literal": 1}, "else": {"literal": 0}}, "censored last": '
 '{"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, "then": {"literal": 0}, "else": '
 '{"literal": 1}}, "survival days": {"if": {"op": "!=", "left": {"field": "end day"}, "right": {"literal": null}}, '
 '"then": {"op": "-", "left": {"field": "end day"}, "right": {"field": "start day"}}, "else": {"if": {"op": "!=", '
 '"left": {"field": "censor day"}, "right": {"literal": null}}, "then": {"op": "-", "left": {"field": "censor day"}, '
 '"right": {"field": "start day"}}, "else": {"literal": 0}}}}}, {"filter": {"op": ">=", "left": {"field": "survival '
 'days"}, "right": {"literal": 0}}}, {"derive": {"survival years": {"op": "/", "left": {"field": "survival days"}, '
 '"right": {"literal": 365.25}}}}, {"derive": {"censor year": {"if": {"op": "!=", "left": {"field": "end day"}, '
 '"right": {"literal": null}}, "then": {"literal": null}, "else": {"if": {"op": "!=", "left": {"field": "censor day"}, '
 '"right": {"literal": null}}, "then": {"field": "survival years"}, "else": {"literal": null}}}}}, {"derive": {"cohort '
 'end": {"agg": "max", "field": "survival years"}}}, {"groupby": "group"}, {"derive": {"subjects": {"agg": "count"}, '
 '"deaths": {"agg": "sum", "field": "died"}}}, {"orderby": {"field": ["survival years", "censored last", "<E1.F1>"], '
 '"order": "asc"}}, {"derive": {"at risk": {"op": "+", "left": {"op": "-", "left": {"field": "subjects"}, "right": '
 '{"window": "rank"}}, "right": {"literal": 1}}}}, {"derive": {"km factor": {"op": "-", "left": {"literal": 1}, '
 '"right": {"op": "/", "left": {"field": "died"}, "right": {"field": "at risk"}}}}}, {"derive": {"km log": {"fn": '
 '"log", "args": [{"if": {"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, "then": {"field": "km '
 'factor"}, "else": {"literal": 1}}]}, "km exhausted": {"if": {"op": ">", "left": {"field": "km factor"}, "right": '
 '{"literal": 0}}, "then": {"literal": 0}, "else": {"literal": 1}}}}, {"derive": {"greenwood term": {"if": {"op": ">", '
 '"left": {"field": "at risk"}, "right": {"field": "died"}}, "then": {"op": "/", "left": {"field": "died"}, "right": '
 '{"op": "*", "left": {"field": "at risk"}, "right": {"op": "-", "left": {"field": "at risk"}, "right": {"field": '
 '"died"}}}}, "else": {"literal": 0}}}}, {"derive": {"km log sum": {"rolling": {"expression": {"agg": "sum", "field": '
 '"km log"}}}, "km exhausted so far": {"rolling": {"expression": {"agg": "sum", "field": "km exhausted"}}}, "greenwood '
 'sum": {"rolling": {"expression": {"agg": "sum", "field": "greenwood term"}}}, "events so far": {"rolling": '
 '{"expression": {"agg": "sum", "field": "died"}}}}}, {"derive": {"km percentage": {"if": {"op": ">", "left": '
 '{"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"op": "*", "left": '
 '{"fn": "exp", "args": [{"field": "km log sum"}]}, "right": {"literal": 100}}}}}, {"derive": {"basic percentage": '
 '{"op": "*", "left": {"op": "-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": "events so far"}, '
 '"right": {"field": "subjects"}}}, "right": {"literal": 100}}, "kaplan meier": "<ESTIMATOR>"}}, {"derive": {"survival '
 'percentage": {"if": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}, "then": {"field": "km '
 'percentage"}, "else": {"field": "basic percentage"}}}}, {"derive": {"km log se": {"op": "/", "left": {"fn": "exp", '
 '"args": [{"op": "*", "left": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": "greenwood sum"}, "right": '
 '{"literal": 0}}, "then": {"field": "greenwood sum"}, "else": {"literal": 1}}]}, "right": {"literal": 0.5}}]}, '
 '"right": {"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "-", "left": '
 '{"literal": 0}, "right": {"field": "km log sum"}}, "else": {"literal": 1}}}}}, {"derive": {"ci requested": "<CI>"}}, '
 '{"derive": {"ci lower": {"if": {"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": '
 '{"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": '
 '{"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": '
 '"exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"literal": 1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": {"field": '
 '"km percentage"}}}, "else": {"literal": null}}, "ci upper": {"if": {"op": "&&", "left": {"op": "==", "left": '
 '{"field": "ci requested"}, "right": {"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, '
 '"right": {"literal": 1}}}, "then": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": '
 '0}}, "then": {"literal": 0}, "else": {"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, '
 '"then": {"op": "*", "left": {"fn": "exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": '
 '"exp", "args": [{"op": "*", "left": {"literal": -1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": '
 '{"literal": 100}}, "else": {"field": "km percentage"}}}, "else": {"literal": null}}}}, {"derive": {"horizon years": '
 '"<HORIZON>"}}, {"derive": {"horizon time": {"op": "*", "left": {"field": "horizon years"}, "right": {"literal": '
 '1}}}}, {"derive": {"curve cut": {"if": {"op": ">", "left": {"field": "cohort end"}, "right": {"field": "horizon '
 'time"}}, "then": {"literal": 1}, "else": {"literal": 0}}}}, {"filter": {"op": "<=", "left": {"field": "survival '
 'years"}, "right": {"field": "horizon time"}}}, {"derive": {"curve end": {"agg": "max", "field": "survival years"}, '
 '"events in window": {"agg": "sum", "field": "died"}}}, {"derive": {"final percentage": {"agg": "min", "field": '
 '"survival percentage"}}}, {"derive": {"label year": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 1}}, "then": {"field": "curve end"}, "else": {"literal": null}}}}, {"derive": {"full survival": '
 '{"literal": 100}}}, {"derive": {"first year": {"agg": "min", "field": "survival years"}}}, {"derive": {"first '
 'percentage": {"agg": "max", "field": "survival percentage"}}}, {"derive": {"lead year": {"if": {"op": "==", "left": '
 '{"window": "rank"}, "right": {"literal": 1}}, "then": {"literal": 0}, "else": {"if": {"op": "==", "left": {"window": '
 '"rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": {"literal": null}}}, "drop year": {"if": '
 '{"op": "<=", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first year"}, "else": '
 '{"literal": null}}, "drop percentage": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, '
 '"then": {"field": "full survival"}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": '
 '2}}, "then": {"field": "first percentage"}, "else": {"literal": null}}}}}, {"derive": {"_label_offset": {"op": "+", '
 '"left": {"field": "final percentage"}, "right": {"literal": 0.5}}}}, {"derive": {"final survival": {"op": "-", '
 '"left": {"field": "_label_offset"}, "right": {"op": "%", "left": {"field": "_label_offset"}, "right": {"literal": '
 '1}}}}}, {"derive": {"final label": {"concat": [{"field": "group"}, {"literal": " "}, {"field": "final survival"}, '
 '{"literal": "%"}, {"if": {"op": "==", "left": {"field": "curve cut"}, "right": {"literal": 1}}, "then": {"concat": '
 '[{"literal": " at "}, {"field": "horizon years"}, {"literal": "y"}]}, "else": {"literal": ""}}, {"literal": " (n="}, '
 '{"field": "subjects"}, {"literal": ", "}, {"field": "events in window"}, {"literal": " events)"}]}}}, {"derive": '
 '{"label year above": {"if": {"op": ">=", "left": {"field": "final percentage"}, "right": {"literal": 85}}, "then": '
 '{"literal": null}, "else": {"field": "label year"}}, "label year below": {"if": {"op": ">=", "left": {"field": '
 '"final percentage"}, "right": {"literal": 85}}, "then": {"field": "label year"}, "else": {"literal": null}}}}], '
 '"representation": [{"mark": "line", "mapping": [{"encoding": "x", "field": "lead year", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "full survival", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "group", "type": "nominal", '
 '"omitLegend": true, "domain": ["<E2> + <E3>", "<E2> only", "<E3> only", "Neither"]}]}, {"mark": "line", "mapping": '
 '[{"encoding": "x", "field": "drop year", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, '
 '{"encoding": "y", "field": "drop percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, '
 '{"encoding": "color", "field": "group", "type": "nominal", "omitLegend": true, "domain": ["<E2> + <E3>", "<E2> '
 'only", "<E3> only", "Neither"]}]}, {"mark": "area", "mapping": [{"encoding": "x", "field": "survival years", "type": '
 '"quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "ci lower", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}, "title": "survival (%)"}, {"encoding": "y2", "field": "ci upper", '
 '"type": "quantitative"}, {"encoding": "opacity", "value": 0.12}, {"encoding": "color", "field": "group", "type": '
 '"nominal", "omitLegend": true, "domain": ["<E2> + <E3>", "<E2> only", "<E3> only", "Neither"]}], "interpolate": '
 '"step-after"}, {"mark": "line", "mapping": [{"encoding": "x", "field": "survival years", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "survival percentage", "type": '
 '"quantitative", "domain": {"min": 0, "max": 100}, "title": "survival (%)"}, {"encoding": "color", "field": "group", '
 '"type": "nominal", "omitLegend": true, "domain": ["<E2> + <E3>", "<E2> only", "<E3> only", "Neither"]}], '
 '"interpolate": "step-after"}, {"mark": "point", "mapping": [{"encoding": "x", "field": "censor year", "type": '
 '"quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "survival percentage", '
 '"type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "shape", "value": '
 '"M-0.09,-0.5L0.09,-0.5L0.09,0.5L-0.09,0.5Z"}, {"encoding": "size", "value": 500}, {"encoding": "color", "field": '
 '"group", "type": "nominal", "omitLegend": true, "domain": ["<E2> + <E3>", "<E2> only", "<E3> only", "Neither"]}]}, '
 '{"mark": "text", "mapping": [{"encoding": "x", "field": "label year above", "type": "quantitative", "title": '
 '"survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "final percentage", "type": "quantitative", '
 '"domain": {"min": 0, "max": 100}}, {"encoding": "text", "field": "final label", "type": "nominal"}, {"encoding": '
 '"color", "field": "group", "type": "nominal", "omitLegend": true, "domain": ["<E2> + <E3>", "<E2> only", "<E3> '
 'only", "Neither"]}], "align": "right", "dy": -9, "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7, '
 '"avoidOverlap": 8}, {"mark": "text", "mapping": [{"encoding": "x", "field": "label year below", "type": '
 '"quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "final percentage", '
 '"type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "text", "field": "final label", "type": '
 '"nominal"}, {"encoding": "color", "field": "group", "type": "nominal", "omitLegend": true, "domain": ["<E2> + <E3>", '
 '"<E2> only", "<E3> only", "Neither"]}], "align": "right", "dy": 10, "stroke": "white", "strokeWidth": 3, '
 '"strokeOpacity": 0.7, "avoidOverlap": 8}], "title": {"text": "<E2> / <E3>", "align": "right"}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D1,D2>"}, {"filter": '
 '{"op": ">=", "left": {"field": "<D1>"}, "right": {"literal": 0}}}, {"derive": {"events": {"if": {"op": "==", "left": '
 '{"field": "<D2:n>"}, "right": {"literal": "<V1>"}}, "then": {"field": "<M>"}, "else": {"literal": 0}}, "censored": '
 '{"if": {"op": "==", "left": {"field": "<D2:n>"}, "right": {"literal": "<V2>"}}, "then": {"field": "<M>"}, "else": '
 '{"literal": 0}}}}, {"groupby": ["<D1>"]}, {"rollup": {"events": {"op": "sum", "field": "events"}, "censored": {"op": '
 '"sum", "field": "censored"}}}, {"derive": {"observed": {"op": "+", "left": {"field": "events"}, "right": {"field": '
 '"censored"}}}}, {"derive": {"survival years": {"op": "/", "left": {"field": "<D1>"}, "right": {"literal": 12}}}}, '
 '{"derive": {"cohort end": {"agg": "max", "field": "survival years"}}}, {"derive": {"subjects": {"agg": "sum", '
 '"field": "observed"}, "deaths": {"agg": "sum", "field": "events"}}}, {"orderby": {"field": "survival years", '
 '"order": "asc"}}, {"derive": {"left so far": {"rolling": {"expression": {"agg": "sum", "field": "observed"}}}}}, '
 '{"derive": {"at risk": {"op": "+", "left": {"op": "-", "left": {"field": "subjects"}, "right": {"field": "left so '
 'far"}}, "right": {"field": "observed"}}}}, {"derive": {"km factor": {"op": "-", "left": {"literal": 1}, "right": '
 '{"op": "/", "left": {"field": "events"}, "right": {"field": "at risk"}}}}}, {"derive": {"km log": {"fn": "log", '
 '"args": [{"if": {"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, "then": {"field": "km '
 'factor"}, "else": {"literal": 1}}]}, "km exhausted": {"if": {"op": ">", "left": {"field": "km factor"}, "right": '
 '{"literal": 0}}, "then": {"literal": 0}, "else": {"literal": 1}}}}, {"derive": {"greenwood term": {"if": {"op": ">", '
 '"left": {"field": "at risk"}, "right": {"field": "events"}}, "then": {"op": "/", "left": {"field": "events"}, '
 '"right": {"op": "*", "left": {"field": "at risk"}, "right": {"op": "-", "left": {"field": "at risk"}, "right": '
 '{"field": "events"}}}}, "else": {"literal": 0}}}}, {"derive": {"km log sum": {"rolling": {"expression": {"agg": '
 '"sum", "field": "km log"}}}, "km exhausted so far": {"rolling": {"expression": {"agg": "sum", "field": "km '
 'exhausted"}}}, "greenwood sum": {"rolling": {"expression": {"agg": "sum", "field": "greenwood term"}}}, "events so '
 'far": {"rolling": {"expression": {"agg": "sum", "field": "events"}}}}}, {"derive": {"km percentage": {"if": {"op": '
 '">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"op": "*", '
 '"left": {"fn": "exp", "args": [{"field": "km log sum"}]}, "right": {"literal": 100}}}}}, {"derive": {"basic '
 'percentage": {"op": "*", "left": {"op": "-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": "events '
 'so far"}, "right": {"field": "subjects"}}}, "right": {"literal": 100}}, "kaplan meier": "<ESTIMATOR>"}}, {"derive": '
 '{"survival percentage": {"if": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}, "then": '
 '{"field": "km percentage"}, "else": {"field": "basic percentage"}}}}, {"derive": {"km log se": {"op": "/", "left": '
 '{"fn": "exp", "args": [{"op": "*", "left": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": "greenwood '
 'sum"}, "right": {"literal": 0}}, "then": {"field": "greenwood sum"}, "else": {"literal": 1}}]}, "right": {"literal": '
 '0.5}}]}, "right": {"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "-", '
 '"left": {"literal": 0}, "right": {"field": "km log sum"}}, "else": {"literal": 1}}}}}, {"derive": {"ci requested": '
 '"<CI>"}}, {"derive": {"ci lower": {"if": {"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, '
 '"right": {"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, '
 '"then": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": '
 '0}, "else": {"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", '
 '"left": {"fn": "exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": '
 '"*", "left": {"literal": 1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, '
 '"else": {"field": "km percentage"}}}, "else": {"literal": null}}, "ci upper": {"if": {"op": "&&", "left": {"op": '
 '"==", "left": {"field": "ci requested"}, "right": {"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan '
 'meier"}, "right": {"literal": 1}}}, "then": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": '
 '{"literal": 0}}, "then": {"literal": 0}, "else": {"if": {"op": "<", "left": {"field": "km log sum"}, "right": '
 '{"literal": 0}}, "then": {"op": "*", "left": {"fn": "exp", "args": [{"op": "*", "left": {"field": "km log sum"}, '
 '"right": {"fn": "exp", "args": [{"op": "*", "left": {"literal": -1.959963984540054}, "right": {"field": "km log '
 'se"}}]}}]}, "right": {"literal": 100}}, "else": {"field": "km percentage"}}}, "else": {"literal": null}}}}, '
 '{"derive": {"horizon years": "<HORIZON>"}}, {"derive": {"horizon time": {"op": "*", "left": {"field": "horizon '
 'years"}, "right": {"literal": 1}}}}, {"derive": {"curve cut": {"if": {"op": ">", "left": {"field": "cohort end"}, '
 '"right": {"field": "horizon time"}}, "then": {"literal": 1}, "else": {"literal": 0}}}}, {"filter": {"op": "<=", '
 '"left": {"field": "survival years"}, "right": {"field": "horizon time"}}}, {"derive": {"curve end": {"agg": "max", '
 '"field": "survival years"}, "events in window": {"agg": "sum", "field": "events"}}}, {"derive": {"final percentage": '
 '{"agg": "min", "field": "survival percentage"}}}, {"derive": {"full survival": {"literal": 100}}}, {"derive": '
 '{"first time": {"agg": "min", "field": "survival years"}}}, {"derive": {"first percentage": {"agg": "max", "field": '
 '"survival percentage"}}}, {"derive": {"lead time": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 1}}, "then": {"literal": 0}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": '
 '{"literal": 2}}, "then": {"field": "first time"}, "else": {"literal": null}}}, "drop time": {"if": {"op": "<=", '
 '"left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first time"}, "else": {"literal": null}}, '
 '"drop percentage": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": {"field": "full '
 'survival"}, "else": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": '
 '"first percentage"}, "else": {"literal": null}}}}}, {"derive": {"label time": {"if": {"op": "==", "left": {"window": '
 '"rank"}, "right": {"literal": 1}}, "then": {"field": "curve end"}, "else": {"literal": null}}}}, {"derive": {"censor '
 'time": {"if": {"op": ">", "left": {"field": "censored"}, "right": {"literal": 0}}, "then": {"field": "survival '
 'years"}, "else": {"literal": null}}}}, {"derive": {"_label_offset": {"op": "+", "left": {"field": "final '
 'percentage"}, "right": {"literal": 0.5}}}}, {"derive": {"final survival": {"op": "-", "left": {"field": '
 '"_label_offset"}, "right": {"op": "%", "left": {"field": "_label_offset"}, "right": {"literal": 1}}}}}, {"derive": '
 '{"final label": {"concat": [{"field": "final survival"}, {"literal": "%"}, {"if": {"op": "==", "left": {"field": '
 '"curve cut"}, "right": {"literal": 1}}, "then": {"concat": [{"literal": " at "}, {"field": "horizon years"}, '
 '{"literal": "y"}]}, "else": {"literal": ""}}, {"literal": " (n="}, {"field": "subjects"}, {"literal": ", "}, '
 '{"field": "events in window"}, {"literal": " events)"}]}}}, {"derive": {"label time above": {"if": {"op": ">=", '
 '"left": {"field": "final percentage"}, "right": {"literal": 85}}, "then": {"literal": null}, "else": {"field": '
 '"label time"}}, "label time below": {"if": {"op": ">=", "left": {"field": "final percentage"}, "right": {"literal": '
 '85}}, "then": {"field": "label time"}, "else": {"literal": null}}}}], "representation": [{"mark": "line", "mapping": '
 '[{"encoding": "x", "field": "lead time", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, '
 '{"encoding": "y", "field": "full survival", "type": "quantitative", "domain": {"min": 0, "max": 100}}]}, {"mark": '
 '"line", "mapping": [{"encoding": "x", "field": "drop time", "type": "quantitative", "title": "survival years", '
 '"domain": {"min": 0}}, {"encoding": "y", "field": "drop percentage", "type": "quantitative", "domain": {"min": 0, '
 '"max": 100}}]}, {"mark": "area", "mapping": [{"encoding": "x", "field": "survival years", "type": "quantitative", '
 '"title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "ci lower", "type": "quantitative", '
 '"domain": {"min": 0, "max": 100}, "title": "event-free (%)"}, {"encoding": "y2", "field": "ci upper", "type": '
 '"quantitative"}, {"encoding": "opacity", "value": 0.12}], "interpolate": "step-after"}, {"mark": "line", "mapping": '
 '[{"encoding": "x", "field": "survival years", "type": "quantitative", "title": "survival years", "domain": {"min": '
 '0}}, {"encoding": "y", "field": "survival percentage", "title": "event-free (%)", "type": "quantitative", "domain": '
 '{"min": 0, "max": 100}}], "interpolate": "step-after"}, {"mark": "point", "mapping": [{"encoding": "x", "field": '
 '"censor time", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": '
 '"survival percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "shape", "value": '
 '"M-0.09,-0.5L0.09,-0.5L0.09,0.5L-0.09,0.5Z"}, {"encoding": "size", "value": 500}]}, {"mark": "text", "mapping": '
 '[{"encoding": "x", "field": "label time above", "type": "quantitative", "title": "survival years", "domain": {"min": '
 '0}}, {"encoding": "y", "field": "final percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, '
 '{"encoding": "text", "field": "final label", "type": "nominal"}], "align": "right", "dy": -9, "stroke": "white", '
 '"strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}, {"mark": "text", "mapping": [{"encoding": "x", "field": '
 '"label time below", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", '
 '"field": "final percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "text", '
 '"field": "final label", "type": "nominal"}], "align": "right", "dy": 10, "stroke": "white", "strokeWidth": 3, '
 '"strokeOpacity": 0.7, "avoidOverlap": 8}]}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D1,D2,D3>"}, {"filter": '
 '{"op": ">=", "left": {"field": "<D1>"}, "right": {"literal": 0}}}, {"derive": {"stratum": "<GROUP:D3>"}}, {"filter": '
 '{"op": "!=", "left": {"field": "stratum"}, "right": {"literal": null}}}, {"derive": {"events": {"if": {"op": "==", '
 '"left": {"field": "<D2:n>"}, "right": {"literal": "<V1>"}}, "then": {"field": "<M>"}, "else": {"literal": 0}}, '
 '"censored": {"if": {"op": "==", "left": {"field": "<D2:n>"}, "right": {"literal": "<V2>"}}, "then": {"field": '
 '"<M>"}, "else": {"literal": 0}}}}, {"groupby": ["stratum", "<D1>"]}, {"rollup": {"events": {"op": "sum", "field": '
 '"events"}, "censored": {"op": "sum", "field": "censored"}}}, {"derive": {"observed": {"op": "+", "left": {"field": '
 '"events"}, "right": {"field": "censored"}}}}, {"derive": {"survival years": {"op": "/", "left": {"field": "<D1>"}, '
 '"right": {"literal": 12}}}}, {"derive": {"cohort end": {"agg": "max", "field": "survival years"}}}, {"groupby": '
 '"stratum"}, {"derive": {"subjects": {"agg": "sum", "field": "observed"}, "deaths": {"agg": "sum", "field": '
 '"events"}}}, {"orderby": {"field": "survival years", "order": "asc"}}, {"derive": {"left so far": {"rolling": '
 '{"expression": {"agg": "sum", "field": "observed"}}}}}, {"derive": {"at risk": {"op": "+", "left": {"op": "-", '
 '"left": {"field": "subjects"}, "right": {"field": "left so far"}}, "right": {"field": "observed"}}}}, {"derive": '
 '{"km factor": {"op": "-", "left": {"literal": 1}, "right": {"op": "/", "left": {"field": "events"}, "right": '
 '{"field": "at risk"}}}}}, {"derive": {"km log": {"fn": "log", "args": [{"if": {"op": ">", "left": {"field": "km '
 'factor"}, "right": {"literal": 0}}, "then": {"field": "km factor"}, "else": {"literal": 1}}]}, "km exhausted": '
 '{"if": {"op": ">", "left": {"field": "km factor"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"literal": 1}}}}, {"derive": {"greenwood term": {"if": {"op": ">", "left": {"field": "at risk"}, "right": {"field": '
 '"events"}}, "then": {"op": "/", "left": {"field": "events"}, "right": {"op": "*", "left": {"field": "at risk"}, '
 '"right": {"op": "-", "left": {"field": "at risk"}, "right": {"field": "events"}}}}, "else": {"literal": 0}}}}, '
 '{"derive": {"km log sum": {"rolling": {"expression": {"agg": "sum", "field": "km log"}}}, "km exhausted so far": '
 '{"rolling": {"expression": {"agg": "sum", "field": "km exhausted"}}}, "greenwood sum": {"rolling": {"expression": '
 '{"agg": "sum", "field": "greenwood term"}}}, "events so far": {"rolling": {"expression": {"agg": "sum", "field": '
 '"events"}}}}}, {"derive": {"km percentage": {"if": {"op": ">", "left": {"field": "km exhausted so far"}, "right": '
 '{"literal": 0}}, "then": {"literal": 0}, "else": {"op": "*", "left": {"fn": "exp", "args": [{"field": "km log '
 'sum"}]}, "right": {"literal": 100}}}}}, {"derive": {"basic percentage": {"op": "*", "left": {"op": "-", "left": '
 '{"literal": 1}, "right": {"op": "/", "left": {"field": "events so far"}, "right": {"field": "subjects"}}}, "right": '
 '{"literal": 100}}, "kaplan meier": "<ESTIMATOR>"}}, {"derive": {"survival percentage": {"if": {"op": "==", "left": '
 '{"field": "kaplan meier"}, "right": {"literal": 1}}, "then": {"field": "km percentage"}, "else": {"field": "basic '
 'percentage"}}}}, {"derive": {"km log se": {"op": "/", "left": {"fn": "exp", "args": [{"op": "*", "left": {"fn": '
 '"log", "args": [{"if": {"op": ">", "left": {"field": "greenwood sum"}, "right": {"literal": 0}}, "then": {"field": '
 '"greenwood sum"}, "else": {"literal": 1}}]}, "right": {"literal": 0.5}}]}, "right": {"if": {"op": "<", "left": '
 '{"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "-", "left": {"literal": 0}, "right": {"field": '
 '"km log sum"}}, "else": {"literal": 1}}}}}, {"derive": {"ci requested": "<CI>"}}, {"derive": {"ci lower": {"if": '
 '{"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": {"literal": 1}}, "right": {"op": "==", '
 '"left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": {"op": ">", "left": {"field": "km '
 'exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": {"if": {"op": "<", "left": {"field": '
 '"km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": {"literal": 1.959963984540054}, '
 '"right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": {"field": "km percentage"}}}, "else": '
 '{"literal": null}}, "ci upper": {"if": {"op": "&&", "left": {"op": "==", "left": {"field": "ci requested"}, "right": '
 '{"literal": 1}}, "right": {"op": "==", "left": {"field": "kaplan meier"}, "right": {"literal": 1}}}, "then": {"if": '
 '{"op": ">", "left": {"field": "km exhausted so far"}, "right": {"literal": 0}}, "then": {"literal": 0}, "else": '
 '{"if": {"op": "<", "left": {"field": "km log sum"}, "right": {"literal": 0}}, "then": {"op": "*", "left": {"fn": '
 '"exp", "args": [{"op": "*", "left": {"field": "km log sum"}, "right": {"fn": "exp", "args": [{"op": "*", "left": '
 '{"literal": -1.959963984540054}, "right": {"field": "km log se"}}]}}]}, "right": {"literal": 100}}, "else": '
 '{"field": "km percentage"}}}, "else": {"literal": null}}}}, {"derive": {"horizon years": "<HORIZON>"}}, {"derive": '
 '{"horizon time": {"op": "*", "left": {"field": "horizon years"}, "right": {"literal": 1}}}}, {"derive": {"curve '
 'cut": {"if": {"op": ">", "left": {"field": "cohort end"}, "right": {"field": "horizon time"}}, "then": {"literal": '
 '1}, "else": {"literal": 0}}}}, {"filter": {"op": "<=", "left": {"field": "survival years"}, "right": {"field": '
 '"horizon time"}}}, {"derive": {"curve end": {"agg": "max", "field": "survival years"}, "events in window": {"agg": '
 '"sum", "field": "events"}}}, {"derive": {"final percentage": {"agg": "min", "field": "survival percentage"}}}, '
 '{"derive": {"full survival": {"literal": 100}}}, {"derive": {"first time": {"agg": "min", "field": "survival '
 'years"}}}, {"derive": {"first percentage": {"agg": "max", "field": "survival percentage"}}}, {"derive": {"lead '
 'time": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": {"literal": 0}, "else": '
 '{"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first time"}, "else": '
 '{"literal": null}}}, "drop time": {"if": {"op": "<=", "left": {"window": "rank"}, "right": {"literal": 2}}, "then": '
 '{"field": "first time"}, "else": {"literal": null}}, "drop percentage": {"if": {"op": "==", "left": {"window": '
 '"rank"}, "right": {"literal": 1}}, "then": {"field": "full survival"}, "else": {"if": {"op": "==", "left": '
 '{"window": "rank"}, "right": {"literal": 2}}, "then": {"field": "first percentage"}, "else": {"literal": null}}}}}, '
 '{"derive": {"label time": {"if": {"op": "==", "left": {"window": "rank"}, "right": {"literal": 1}}, "then": '
 '{"field": "curve end"}, "else": {"literal": null}}}}, {"derive": {"censor time": {"if": {"op": ">", "left": '
 '{"field": "censored"}, "right": {"literal": 0}}, "then": {"field": "survival years"}, "else": {"literal": null}}}}, '
 '{"derive": {"_label_offset": {"op": "+", "left": {"field": "final percentage"}, "right": {"literal": 0.5}}}}, '
 '{"derive": {"final survival": {"op": "-", "left": {"field": "_label_offset"}, "right": {"op": "%", "left": {"field": '
 '"_label_offset"}, "right": {"literal": 1}}}}}, {"derive": {"final label": {"concat": [{"field": "stratum"}, '
 '{"literal": " "}, {"field": "final survival"}, {"literal": "%"}, {"if": {"op": "==", "left": {"field": "curve cut"}, '
 '"right": {"literal": 1}}, "then": {"concat": [{"literal": " at "}, {"field": "horizon years"}, {"literal": "y"}]}, '
 '"else": {"literal": ""}}, {"literal": " (n="}, {"field": "subjects"}, {"literal": ", "}, {"field": "events in '
 'window"}, {"literal": " events)"}]}}}, {"derive": {"label time above": {"if": {"op": ">=", "left": {"field": "final '
 'percentage"}, "right": {"literal": 85}}, "then": {"literal": null}, "else": {"field": "label time"}}, "label time '
 'below": {"if": {"op": ">=", "left": {"field": "final percentage"}, "right": {"literal": 85}}, "then": {"field": '
 '"label time"}, "else": {"literal": null}}}}], "representation": [{"mark": "line", "mapping": [{"encoding": "x", '
 '"field": "lead time", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", '
 '"field": "full survival", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": '
 '"stratum", "type": "nominal", "omitLegend": true}]}, {"mark": "line", "mapping": [{"encoding": "x", "field": "drop '
 'time", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "drop '
 'percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", '
 '"type": "nominal", "omitLegend": true}]}, {"mark": "area", "mapping": [{"encoding": "x", "field": "survival years", '
 '"type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "ci lower", '
 '"type": "quantitative", "domain": {"min": 0, "max": 100}, "title": "event-free (%)"}, {"encoding": "y2", "field": '
 '"ci upper", "type": "quantitative"}, {"encoding": "opacity", "value": 0.12}, {"encoding": "color", "field": '
 '"stratum", "type": "nominal", "omitLegend": true}], "interpolate": "step-after"}, {"mark": "line", "mapping": '
 '[{"encoding": "x", "field": "survival years", "type": "quantitative", "title": "survival years", "domain": {"min": '
 '0}}, {"encoding": "y", "field": "survival percentage", "title": "event-free (%)", "type": "quantitative", "domain": '
 '{"min": 0, "max": 100}}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], '
 '"interpolate": "step-after"}, {"mark": "point", "mapping": [{"encoding": "x", "field": "censor time", "type": '
 '"quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": "survival percentage", '
 '"type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "shape", "value": '
 '"M-0.09,-0.5L0.09,-0.5L0.09,0.5L-0.09,0.5Z"}, {"encoding": "size", "value": 500}, {"encoding": "color", "field": '
 '"stratum", "type": "nominal", "omitLegend": true}]}, {"mark": "text", "mapping": [{"encoding": "x", "field": "label '
 'time above", "type": "quantitative", "title": "survival years", "domain": {"min": 0}}, {"encoding": "y", "field": '
 '"final percentage", "type": "quantitative", "domain": {"min": 0, "max": 100}}, {"encoding": "text", "field": "final '
 'label", "type": "nominal"}, {"encoding": "color", "field": "stratum", "type": "nominal", "omitLegend": true}], '
 '"align": "right", "dy": -9, "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}, {"mark": '
 '"text", "mapping": [{"encoding": "x", "field": "label time below", "type": "quantitative", "title": "survival '
 'years", "domain": {"min": 0}}, {"encoding": "y", "field": "final percentage", "type": "quantitative", "domain": '
 '{"min": 0, "max": 100}}, {"encoding": "text", "field": "final label", "type": "nominal"}, {"encoding": "color", '
 '"field": "stratum", "type": "nominal", "omitLegend": true}], "align": "right", "dy": 10, "stroke": "white", '
 '"strokeWidth": 3, "strokeOpacity": 0.7, "avoidOverlap": 8}], "title": {"text": "<D3>", "align": "right"}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": ["<F2>", "<F1>"]}, {"rollup": '
 '{"count <E>": {"op": "count"}}}], "representation": [{"mark": "rect", "mapping": [{"encoding": "color", "field": '
 '"count <E>", "type": "quantitative"}, {"encoding": "y", "field": "<F1>", "type": "nominal"}, {"encoding": "x", '
 '"field": "<F2>", "type": "nominal"}]}, {"mark": "text", "mapping": [{"encoding": "text", "field": "count <E>", '
 '"type": "quantitative"}, {"encoding": "y", "field": "<F1>", "type": "nominal"}, {"encoding": "x", "field": "<F2>", '
 '"type": "nominal"}, {"encoding": "color", "value": "black"}], "stroke": "white", "strokeWidth": 3, "strokeOpacity": '
 '0.7}]}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"groupby": ["<E1.r.E2.id.from>", "<E1.F1>"], "in": "<E1>"}, {"rollup": {"<E1> rows": {"op": "count"}}, "in": '
 '"<E1>", "out": "<E1>__by_key"}, {"join": {"on": ["<E1.r.E2.id.from>", "<E1.r.E2.id.to>"]}, "in": ["<E1>__by_key", '
 '"<E2>"], "out": "<E1>__<E2>"}, {"groupby": ["<E2.F2>", "<E1.F1>"]}, {"rollup": {"count <E2>": {"op": "count"}}}], '
 '"representation": [{"mark": "rect", "mapping": [{"encoding": "color", "field": "count <E2>", "type": "quantitative", '
 '"title": "Count of <E2>"}, {"encoding": "y", "field": "<E1.F1>", "type": "nominal"}, {"encoding": "x", "field": '
 '"<E2.F2>", "type": "nominal"}]}, {"mark": "text", "mapping": [{"encoding": "text", "field": "count <E2>", "type": '
 '"quantitative", "title": "Count of <E2>"}, {"encoding": "y", "field": "<E1.F1>", "type": "nominal"}, {"encoding": '
 '"x", "field": "<E2.F2>", "type": "nominal"}, {"encoding": "color", "value": "black"}], "stroke": "white", '
 '"strokeWidth": 3, "strokeOpacity": 0.7}]}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": ["<F3>", "<F2>"]}, {"rollup": '
 '{"average <F1>": {"op": "mean", "field": "<F1:q>"}}}], "representation": {"mark": "rect", "mapping": [{"encoding": '
 '"color", "field": "average <F1>", "type": "quantitative"}, {"encoding": "y", "field": "<F2>", "type": "nominal"}, '
 '{"encoding": "x", "field": "<F3>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D1,D2>"}], '
 '"representation": [{"mark": "rect", "mapping": [{"encoding": "color", "field": "<M>", "type": "quantitative"}, '
 '{"encoding": "y", "field": "<D2:n>", "type": "nominal"}, {"encoding": "x", "field": "<D1:n>", "type": "nominal"}]}, '
 '{"mark": "text", "mapping": [{"encoding": "text", "field": "<M>", "type": "quantitative"}, {"encoding": "y", '
 '"field": "<D2:n>", "type": "nominal"}, {"encoding": "x", "field": "<D1:n>", "type": "nominal"}, {"encoding": '
 '"color", "value": "black"}], "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7}]}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "representation": {"mark": "point", "mapping": [{"encoding": "x", '
 '"field": "<F1>", "type": "quantitative"}, {"encoding": "y", "field": "<F2>", "type": "quantitative"}, {"encoding": '
 '"color", "field": "<F3>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": {"op": "!=", "left": {"field": '
 '"<F>"}, "right": {"literal": null}}}, {"binby": {"field": "<F:q>", "output": {"bin_start": "start", "bin_end": '
 '"end"}}}, {"rollup": {"count": {"op": "count"}}}], "representation": {"mark": "rect", "mapping": [{"encoding": "x", '
 '"field": "start", "type": "quantitative", "title": "<F>"}, {"encoding": "x2", "field": "end", "type": '
 '"quantitative"}, {"encoding": "y", "field": "count", "type": "quantitative", "domainWhenFiltered": "filtered"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": {"op": "!=", "left": {"field": '
 '"<F1>"}, "right": {"literal": null}}}, {"binby": {"field": "<F1:q>", "output": {"bin_start": "start", "bin_end": '
 '"end"}}}, {"groupby": ["start", "end", "<F2>"]}, {"rollup": {"count": {"op": "count"}}}], "representation": {"mark": '
 '"bar", "mapping": [{"encoding": "x", "field": "start", "type": "quantitative", "title": "<F1>"}, {"encoding": "x2", '
 '"field": "end", "type": "quantitative"}, {"encoding": "y", "field": "count", "type": "quantitative"}, {"encoding": '
 '"color", "field": "<F2:n>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": {"op": "!=", "left": {"field": '
 '"<F>"}, "right": {"literal": null}}}, {"kde": {"field": "<F>", "output": {"sample": "<F>", "density": "density"}}}], '
 '"representation": {"mark": "area", "mapping": [{"encoding": "x", "field": "<F>", "type": "quantitative"}, '
 '{"encoding": "y", "field": "density", "type": "quantitative", "domainWhenFiltered": "filtered"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "representation": {"mark": "point", "mapping": {"encoding": "x", '
 '"field": "<F>", "type": "quantitative"}}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": {"op": "!=", "left": {"field": '
 '"<F1>"}, "right": {"literal": null}}}, {"groupby": "<F2>"}, {"kde": {"field": "<F1>", "output": {"sample": "<F1>", '
 '"density": "density"}}}], "representation": [{"mark": "area", "mapping": [{"encoding": "x", "field": "<F1>", "type": '
 '"quantitative"}, {"encoding": "color", "field": "<F2>", "type": "nominal"}, {"encoding": "y", "field": "density", '
 '"type": "quantitative", "domainWhenFiltered": "filtered"}, {"encoding": "opacity", "value": 0.25}]}, {"mark": '
 '"line", "mapping": [{"encoding": "x", "field": "<F1>", "type": "quantitative"}, {"encoding": "color", "field": '
 '"<F2>", "type": "nominal"}, {"encoding": "y", "field": "density", "type": "quantitative", "domainWhenFiltered": '
 '"filtered"}]}]}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "representation": {"mark": "point", "mapping": [{"encoding": "x", '
 '"field": "<F1>", "type": "quantitative"}, {"encoding": "y", "field": "<F2>", "type": "nominal"}, {"encoding": '
 '"color", "field": "<F2>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"derive": {"<E> Count": {"agg": "count"}}}, '
 '{"filter": {"op": "!=", "left": {"field": "<F>"}, "right": {"literal": null}}}, {"rollup": {"Valid <F> Count": '
 '{"op": "count"}, "<E> Count": {"op": "median", "field": "<E> Count"}}}, {"derive": {"Valid <F> %": {"op": "/", '
 '"left": {"field": "Valid <F> Count"}, "right": {"field": "<E> Count"}}}}], "representation": {"mark": "row", '
 '"mapping": [{"encoding": "text", "field": "Valid <F> Count", "mark": "text", "type": "nominal"}, {"encoding": '
 '"text", "field": "<E> Count", "mark": "text", "type": "nominal"}, {"encoding": "x", "field": "Valid <F> %", "mark": '
 '"bar", "type": "quantitative", "domain": {"min": 0, "max": 1}}, {"encoding": "y", "field": "Valid <F> %", "mark": '
 '"line", "type": "quantitative", "range": {"min": 0.5, "max": 0.5}}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"derive": {"<E> Count": {"agg": "count"}}}, '
 '{"filter": {"op": "!=", "left": {"field": "<F>"}, "right": {"literal": null}}}, {"rollup": {"Valid <F> Count": '
 '{"op": "count"}, "<E> Count": {"op": "median", "field": "<E> Count"}}}, {"derive": {"Null <F> Count": {"op": "-", '
 '"left": {"field": "<E> Count"}, "right": {"field": "Valid <F> Count"}}, "Null <F> %": {"op": "-", "left": '
 '{"literal": 1}, "right": {"op": "/", "left": {"field": "Valid <F> Count"}, "right": {"field": "<E> Count"}}}}}], '
 '"representation": {"mark": "row", "mapping": [{"encoding": "text", "field": "Null <F> Count", "mark": "text", '
 '"type": "nominal"}, {"encoding": "text", "field": "<E> Count", "mark": "text", "type": "nominal"}, {"encoding": "x", '
 '"field": "Null <F> %", "mark": "bar", "type": "quantitative", "domain": {"min": 0, "max": 1}}, {"encoding": "y", '
 '"field": "Null <F> %", "mark": "line", "type": "quantitative", "range": {"min": 0.5, "max": 0.5}}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D1,D2>"}], '
 '"representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": "<M>", "type": "quantitative"}, '
 '{"encoding": "y", "field": "<D1:n>", "type": "nominal"}, {"encoding": "color", "field": "<D2:n>", "type": '
 '"nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D1,D2>"}], '
 '"representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": "<M>", "type": "quantitative"}, '
 '{"encoding": "y", "field": "<D1:n>", "type": "nominal"}, {"encoding": "yOffset", "field": "<D2:n>", "type": '
 '"nominal"}, {"encoding": "color", "field": "<D2:n>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"filter": "<MARGINAL:D1,D2>"}, {"groupby": '
 '"<D1>", "out": "groupTotals"}, {"rollup": {"axis_total": {"op": "sum", "field": "<M>"}}}, {"groupby": ["<D2>", '
 '"<D1>"], "in": "<E>"}, {"rollup": {"cell_total": {"op": "sum", "field": "<M>"}}}, {"join": {"on": "<D1>"}, "in": '
 '["<E>", "groupTotals"], "out": "datasets"}, {"derive": {"proportion": {"op": "/", "left": {"field": "cell_total"}, '
 '"right": {"field": "axis_total"}}}}], "representation": {"mark": "bar", "mapping": [{"encoding": "x", "field": '
 '"proportion", "type": "quantitative"}, {"encoding": "y", "field": "<D1:n>", "type": "nominal"}, {"encoding": '
 '"color", "field": "<D2:n>", "type": "nominal"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"derive": {"Match": {"if": {"fn": "contains", '
 '"args": [{"fn": "lower", "args": [{"field": "<F:n>"}]}, {"fn": "lower", "args": [{"literal": "<V1>"}]}]}, "then": '
 '{"literal": "Contains \\u201c<V1>\\u201d"}, "else": {"literal": "Does not contain \\u201c<V1>\\u201d"}}}}, '
 '{"groupby": "Match"}, {"rollup": {"<E> count": {"op": "count"}}}], "representation": {"mark": "bar", "mapping": '
 '[{"encoding": "x", "field": "Match", "type": "nominal"}, {"encoding": "y", "field": "<E> count", "type": '
 '"quantitative"}]}}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"unnest": {"field": "<F2:n>", "separator": '
 '"<SEP:F2>"}}, {"groupby": ["<F2>", "<F1>"]}, {"rollup": {"count <E>": {"op": "count"}}}], "representation": '
 '[{"mark": "rect", "mapping": [{"encoding": "color", "field": "count <E>", "type": "quantitative"}, {"encoding": "y", '
 '"field": "<F1>", "type": "nominal"}, {"encoding": "x", "field": "<F2>", "type": "nominal"}]}, {"mark": "text", '
 '"mapping": [{"encoding": "text", "field": "count <E>", "type": "quantitative"}, {"encoding": "y", "field": "<F1>", '
 '"type": "nominal"}, {"encoding": "x", "field": "<F2>", "type": "nominal"}, {"encoding": "color", "value": "black"}], '
 '"stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7}]}',
 '{"source": [{"name": "<E1>", "source": "<E1.url>"}, {"name": "<E2>", "source": "<E2.url>"}], "transformation": '
 '[{"unnest": {"field": "<E1.F2:n>", "separator": "<SEP:E1.F2>"}, "in": "<E1>"}, {"groupby": ["<E1.F1>", "<E1.F2>"]}, '
 '{"rollup": {"<E1> rows": {"op": "count"}}, "out": "<E1>__values"}, {"groupby": ["<E2.F1>", "<E2.F2:n>"], "in": '
 '"<E2>"}, {"rollup": {"<E2> rows": {"op": "count"}}, "in": "<E2>", "out": "<E2>__by_subject"}, {"join": {"on": '
 '["<E1.F1>", "<E2.F1>"]}, "in": ["<E1>__values", "<E2>__by_subject"], "out": "<E1>__<E2>"}, {"groupby": ["<E1.F2>", '
 '"<E2.F2>"]}, {"rollup": {"subjects": {"op": "count"}}}], "representation": [{"mark": "rect", "mapping": '
 '[{"encoding": "color", "field": "subjects", "type": "quantitative", "title": "Subjects"}, {"encoding": "y", "field": '
 '"<E2.F2>", "type": "nominal"}, {"encoding": "x", "field": "<E1.F2>", "type": "nominal"}]}, {"mark": "text", '
 '"mapping": [{"encoding": "text", "field": "subjects", "type": "quantitative", "title": "Subjects"}, {"encoding": '
 '"y", "field": "<E2.F2>", "type": "nominal"}, {"encoding": "x", "field": "<E1.F2>", "type": "nominal"}, {"encoding": '
 '"color", "value": "black"}], "stroke": "white", "strokeWidth": 3, "strokeOpacity": 0.7}]}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": ["<F1>", "<F2>", "<F3>"], "in": '
 '"<E>"}, {"rollup": {"<E> rows": {"op": "count"}}, "in": "<E>", "out": "<E>__cell_subjects"}, {"groupby": ["<F1>", '
 '"<F2>"]}, {"rollup": {"subjects": {"op": "count"}}, "out": "<E>__cells"}, {"groupby": ["<F1>", "<F3>"], "in": '
 '"<E>"}, {"rollup": {"<E> rows": {"op": "count"}}, "in": "<E>", "out": "<E>__row_subject"}, {"groupby": "<F1>"}, '
 '{"rollup": {"<F1> subjects": {"op": "count"}}, "out": "<E>__rows"}, {"join": {"on": ["<F1>", "<F1>"]}, "in": '
 '["<E>__cells", "<E>__rows"], "out": "<E>__shares"}, {"derive": {"% of row": {"op": "/", "left": {"op": "*", "left": '
 '{"field": "subjects"}, "right": {"literal": 100}}, "right": {"field": "<F1> subjects"}}}}, {"derive": {"row label": '
 '{"concat": [{"op": "-", "left": {"op": "+", "left": {"field": "% of row"}, "right": {"literal": 0.5}}, "right": '
 '{"op": "%", "left": {"op": "+", "left": {"field": "% of row"}, "right": {"literal": 0.5}}, "right": {"literal": '
 '1}}}, {"literal": "%"}]}}}], "representation": [{"mark": "rect", "mapping": [{"encoding": "color", "field": "% of '
 'row", "type": "quantitative", "title": "% of row"}, {"encoding": "y", "field": "<F1>", "type": "nominal"}, '
 '{"encoding": "x", "field": "<F2>", "type": "nominal"}]}, {"mark": "text", "mapping": [{"encoding": "text", "field": '
 '"row label", "type": "nominal"}, {"encoding": "y", "field": "<F1>", "type": "nominal"}, {"encoding": "x", "field": '
 '"<F2>", "type": "nominal"}, {"encoding": "color", "value": "black"}], "stroke": "white", "strokeWidth": 3, '
 '"strokeOpacity": 0.7}]}',
 '{"source": {"name": "<E>", "source": "<E.url>"}, "transformation": [{"groupby": ["<F1>", "<F2>", "<F3>"]}, '
 '{"rollup": {"<E> rows": {"op": "count"}}}, {"groupby": ["<F1>", "<F2>"]}, {"rollup": {"subjects": {"op": '
 '"count"}}}], "representation": [{"mark": "rect", "mapping": [{"encoding": "color", "field": "subjects", "type": '
 '"quantitative", "title": "Subjects"}, {"encoding": "y", "field": "<F1>", "type": "nominal"}, {"encoding": "x", '
 '"field": "<F2>", "type": "nominal"}]}, {"mark": "text", "mapping": [{"encoding": "text", "field": "subjects", '
 '"type": "quantitative", "title": "Subjects"}, {"encoding": "y", "field": "<F1>", "type": "nominal"}, {"encoding": '
 '"x", "field": "<F2>", "type": "nominal"}, {"encoding": "color", "value": "black"}], "stroke": "white", '
 '"strokeWidth": 3, "strokeOpacity": 0.7}]}']


# OpenAI function-calling tool definitions
TOOL_DEFS = [{'function': {'description': '[barchart] Counts entities grouped by a nominal field, displayed as a vertical bar '
                              'chart. Design: Vertical orientation chosen because category count is small (<=4), '
                              'keeping x-axis labels readable. Tasks: Compare counts across categories; identify the '
                              'most or least common category; assess the range of counts. Query patterns: How many <E> '
                              'are there, grouped by <F:n>?; Make a bar chart of <E> <F:n>.',
               'name': 'vis_000_barchart_count_vert_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'nominal field, encodes x-axis.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Counts entities grouped by a nominal field, displayed as a horizontal bar '
                              'chart. Design: Horizontal orientation chosen because category count is high (>4), '
                              'allowing longer labels on the y-axis. Tasks: Compare counts across categories; identify '
                              'the most or least common category; assess the range of counts. Query patterns: How many '
                              '<E> are there, grouped by <F:n>?; Make a bar chart of <E> <F:n>.',
               'name': 'vis_001_barchart_count_horiz_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'nominal field, encodes y-axis.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Joins two entities and counts records grouped by a field from the related '
                              'entity, displayed as a vertical bar chart. Design: Cross-entity join groups by a field '
                              'not native to the counted entity. Vertical orientation for small category counts (<=4). '
                              'Tasks: Compare counts across categories from a related entity; discover cross-entity '
                              'frequency patterns. Query patterns: How many <E1> are there, grouped by <E2.F:n>?',
               'name': 'vis_002_barchart_join_count_vert_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'},
                                             'entity2_field': {'description': 'nominal field, encodes x-axis.',
                                                               'type': 'string'}},
                              'required': ['entity1', 'entity2', 'entity2_field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Joins two entities and counts records grouped by a field from the related '
                              'entity, displayed as a horizontal bar chart. Design: Cross-entity join with horizontal '
                              'orientation for higher category counts (>4). Tasks: Compare counts across categories '
                              'from a related entity; discover cross-entity frequency patterns. Query patterns: How '
                              'many <E1> are there, grouped by <E2.F:n>?',
               'name': 'vis_003_barchart_join_count_horiz_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'},
                                             'entity2_field': {'description': 'nominal field, encodes y-axis.',
                                                               'type': 'string'}},
                              'required': ['entity1', 'entity2', 'entity2_field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Shows the pre-aggregated cube measure for each category of a nominal '
                              'dimension as a horizontal bar chart. Design: Reads the cube marginal by filtering to '
                              'rows where the chosen dimension(s) are present and every other dimension is empty; the '
                              'measure is mapped directly with no re-aggregation. The marginal filter is expanded from '
                              "the per-request schema's dimension list, so this template works for any cube. "
                              'Horizontal, whatever the category count: cube dimensions carry long labels (protocol '
                              'arms, site names) that a vertical axis would rotate or truncate. Tasks: Compare the '
                              'measure across categories; identify the most or least common category. Query patterns: '
                              'How many are there by <dimension>?; Make a bar chart of the measure by a categorical '
                              'dimension.',
               'name': 'vis_004_barchart_horiz',
               'parameters': {'additionalProperties': False,
                              'properties': {'dimension': {'description': 'cube nominal dimension, encodes y-axis.',
                                                           'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Shows the pre-aggregated cube measure across the values of a quantitative '
                              'dimension as a bar chart. Design: Reads the cube marginal by filtering to rows where '
                              'the chosen dimension(s) are present and every other dimension is empty; the measure is '
                              'mapped directly with no re-aggregation. The marginal filter is expanded from the '
                              "per-request schema's dimension list, so this template works for any cube. Tasks: Assess "
                              'how the measure is distributed across a numeric dimension. Query patterns: Make a bar '
                              'chart of the measure across a quantitative dimension.',
               'name': 'vis_005_barchart_basic',
               'parameters': {'additionalProperties': False,
                              'properties': {'dimension': {'description': 'cube quantitative dimension, encodes '
                                                                          'x-axis.',
                                                           'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Joins two entities and produces a vertical stacked bar chart of counts '
                              'grouped by two nominal fields. Design: Stacked bars show part-to-whole composition '
                              'within each category. Vertical layout for small category counts (<=4). Color encodes '
                              'the secondary grouping field from the related entity. Color is preferably mapped to the '
                              'variable with fewer unique values for better discriminability. Tasks: Compare group '
                              'compositions across categories; identify dominant sub-groups within each bar. Query '
                              'patterns: How many <E1> are there, grouped by <E1.F1:n> and <E2.F2:n>?',
               'name': 'vis_006_stacked_bar_join_count_vert_stacked_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field, encodes x-axis.',
                                                                'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'},
                                             'entity2_field2': {'description': 'nominal field, encodes color.',
                                                                'type': 'string'}},
                              'required': ['entity1', 'entity2', 'entity1_field1', 'entity2_field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Joins two entities and produces a horizontal stacked bar chart of counts '
                              'grouped by two nominal fields. Design: Horizontal orientation for higher category '
                              'counts (>4). Color encodes the primary grouping field. Cross-entity join required. '
                              'Color is preferably mapped to the variable with fewer unique values for better '
                              'discriminability. Tasks: Compare group compositions across categories; identify '
                              'dominant sub-groups within each bar. Query patterns: How many <E1> are there, grouped '
                              'by <E1.F1:n> and <E2.F2:n>?',
               'name': 'vis_007_stacked_bar_join_count_horiz_stacked_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field, encodes color.',
                                                                'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'},
                                             'entity2_field2': {'description': 'nominal field, encodes y-axis.',
                                                                'type': 'string'}},
                              'required': ['entity1', 'entity2', 'entity1_field1', 'entity2_field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Counts entities grouped by two nominal fields, displayed as a vertical '
                              'stacked bar chart. Design: Vertical stacked layout for small category counts (<=4). '
                              'Color encodes the sub-group field; x-axis shows the primary grouping. Color is '
                              'preferably mapped to the variable with fewer unique values for better discriminability. '
                              'Tasks: Compare group compositions across categories; identify dominant sub-groups '
                              'within each bar. Query patterns: How many <E> are there, grouped by <F1:n> and <F2:n>?',
               'name': 'vis_008_stacked_bar_count_vert_stacked_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'nominal field, encodes color.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes x-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Counts entities grouped by two nominal fields, displayed as a horizontal '
                              'stacked bar chart. Design: Horizontal stacked layout for higher category counts (>4). '
                              'Color encodes the sub-group; stacking shows part-to-whole within each bar. Color is '
                              'preferably mapped to the variable with fewer unique values for better discriminability. '
                              'Tasks: Compare group compositions across categories; identify dominant sub-groups '
                              'within each bar. Query patterns: How many <E> are there, grouped by <F1:n> and <F2:n>?; '
                              'What is the count of <F1:n> for each <F2:n>?',
               'name': 'vis_009_stacked_bar_count_horiz_stacked_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'nominal field, encodes color.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes y-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Shows the pre-aggregated cube measure by two nominal dimensions as a '
                              'vertical stacked bar chart. Design: Reads the cube marginal by filtering to rows where '
                              'the chosen dimension(s) are present and every other dimension is empty; the measure is '
                              'mapped directly with no re-aggregation. The marginal filter is expanded from the '
                              "per-request schema's dimension list, so this template works for any cube. Vertical "
                              'stacked layout for few, short primary categories (<=4); use the horizontal variant '
                              'otherwise. Color encodes the sub-group; prefer the dimension with fewer categories for '
                              'color. Tasks: Compare group compositions across categories; identify dominant '
                              'sub-groups. Query patterns: How many are there by <dimension1> and <dimension2>?; Make '
                              'a stacked bar chart across two categorical dimensions.',
               'name': 'vis_010_stacked_bar_vert_stacked',
               'parameters': {'additionalProperties': False,
                              'properties': {'dimension1': {'description': 'cube nominal dimension, encodes x-axis.',
                                                            'type': 'string'},
                                             'dimension2': {'description': 'cube nominal dimension, encodes color.',
                                                            'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension1', 'dimension2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Counts entities grouped by two nominal fields, displayed as a grouped '
                              '(side-by-side) vertical bar chart. Design: Uses xOffset for side-by-side grouping, '
                              'allowing direct comparison between sub-groups. Suitable for small category counts '
                              '(<=4). Tasks: Directly compare sub-group counts within and across categories. Query '
                              'patterns: What is the count of <F1:n> for each <F2:n>?',
               'name': 'vis_011_stacked_bar_count_vert_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'nominal field, encodes x-axis sub-group, '
                                                                       'color.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes x-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Counts entities grouped by two nominal fields, displayed as a grouped '
                              '(side-by-side) horizontal bar chart. Design: Uses yOffset for side-by-side grouping in '
                              'horizontal orientation. Chosen when at least one field has more than 4 categories. '
                              'Tasks: Directly compare sub-group counts within and across categories. Query patterns: '
                              'What is the count of <F1:n> for each <F2:n>?',
               'name': 'vis_012_stacked_bar_count_horiz_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'nominal field, encodes y-axis sub-group, '
                                                                       'color.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes y-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Shows the pre-aggregated cube measure by two nominal dimensions as a '
                              'grouped (side-by-side) bar chart. Design: Reads the cube marginal by filtering to rows '
                              'where the chosen dimension(s) are present and every other dimension is empty; the '
                              'measure is mapped directly with no re-aggregation. The marginal filter is expanded from '
                              "the per-request schema's dimension list, so this template works for any cube. xOffset "
                              'gives side-by-side grouping for direct comparison of the sub-group within each '
                              'category. Suitable for few, short primary categories (<=4); use the horizontal variant '
                              'otherwise. Tasks: Directly compare sub-group values within and across categories. Query '
                              'patterns: Make a grouped (side-by-side) bar chart across two categorical dimensions.',
               'name': 'vis_013_stacked_bar_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'dimension1': {'description': 'cube nominal dimension, encodes x-axis.',
                                                            'type': 'string'},
                                             'dimension2': {'description': 'cube nominal dimension, encodes x-axis '
                                                                           'sub-group, color.',
                                                            'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension1', 'dimension2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Shows the relative frequency (proportion) of one nominal field within '
                              'each category of another, as a vertical normalized bar chart. Design: Normalization '
                              'computes proportions per group, enabling fair comparison across groups of different '
                              'sizes. Vertical layout for small category counts (<=4). Color is preferably mapped to '
                              'the variable with fewer unique values for better discriminability. Tasks: Compare '
                              'relative proportions across categories; identify which sub-groups dominate in each '
                              'group. Query patterns: What is the proportion of <F1:n> for each <F2:n>?',
               'name': 'vis_014_stacked_bar_freq_vert_normalized',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'nominal field, encodes color, y-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes x-axis, y-axis — the '
                                                                       'JOIN KEY on this table: the column holding the '
                                                                       'shared record id (e.g. a subject or patient '
                                                                       'id). Both sides of a join must name columns '
                                                                       'holding the SAME identifiers, or nothing '
                                                                       'matches.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Shows the relative frequency (proportion) of one nominal field within '
                              'each category of another, as a horizontal normalized bar chart. Design: Normalization '
                              'for proportional comparison. Horizontal layout for higher category counts (>4). Color '
                              'is preferably mapped to the variable with fewer unique values for better '
                              'discriminability. Tasks: Compare relative proportions across categories; identify which '
                              'sub-groups dominate in each group. Query patterns: What is the proportion of <F1:n> for '
                              'each <F2:n>?',
               'name': 'vis_015_stacked_bar_freq_horiz_normalized',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'nominal field, encodes color, x-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes y-axis, x-axis — the '
                                                                       'JOIN KEY on this table: the column holding the '
                                                                       'shared record id (e.g. a subject or patient '
                                                                       'id). Both sides of a join must name columns '
                                                                       'holding the SAME identifiers, or nothing '
                                                                       'matches.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Shows the relative proportion of one nominal dimension within each '
                              'category of another as a normalized stacked bar chart. Design: First filters to the '
                              'two-dimension marginal (expanded from the schema), then sums the measure per '
                              'primary-dimension group and divides each cell by its group total to obtain proportions. '
                              'Vertical layout for few, short primary categories (<=4); use the horizontal variant '
                              'otherwise. Color is preferably the dimension with fewer categories. Tasks: Compare '
                              'relative proportions across categories; identify dominant sub-groups. Query patterns: '
                              'What is the proportion of <dimension2> for each <dimension1>?',
               'name': 'vis_016_stacked_bar_proportion_stacked_normalized',
               'parameters': {'additionalProperties': False,
                              'properties': {'dimension1': {'description': 'cube nominal dimension, encodes x-axis — '
                                                                           'the JOIN KEY on this table: the column '
                                                                           'holding the shared record id (e.g. a '
                                                                           'subject or patient id). Both sides of a '
                                                                           'join must name columns holding the SAME '
                                                                           'identifiers, or nothing matches.',
                                                            'type': 'string'},
                                             'dimension2': {'description': 'cube nominal dimension, encodes color.',
                                                            'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension1', 'dimension2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Computes the minimum of a quantitative field for each category, displayed as '
                              'a horizontal bar chart. Design: Horizontal orientation for many categories (>4). Bar '
                              'length encodes the minimum aggregate value for easy comparison. Tasks: Compare the '
                              'minimum value across categories; identify which group has the highest or lowest '
                              'minimum. Query patterns: What is the minimum <F1:q> for each <F2:n>?',
               'name': 'vis_017_barchart_min_horiz',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes x-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes y-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Computes the minimum of a quantitative field for each category, displayed as '
                              'a vertical bar chart. Design: Vertical orientation for few categories (<=4). Bar height '
                              'encodes the minimum aggregate value. Tasks: Compare the minimum value across '
                              'categories; identify which group has the highest or lowest minimum. Query patterns: '
                              'What is the minimum <F1:q> for each <F2:n>?',
               'name': 'vis_018_barchart_min_vert',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes y-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes x-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Computes the maximum of a quantitative field for each category, displayed as '
                              'a horizontal bar chart. Design: Horizontal orientation for many categories (>4). Bar '
                              'length encodes the maximum aggregate value for easy comparison. Tasks: Compare the '
                              'maximum value across categories; identify which group has the highest or lowest '
                              'maximum. Query patterns: What is the maximum <F1:q> for each <F2:n>?',
               'name': 'vis_019_barchart_max_horiz',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes x-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes y-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Computes the maximum of a quantitative field for each category, displayed as '
                              'a vertical bar chart. Design: Vertical orientation for few categories (<=4). Bar height '
                              'encodes the maximum aggregate value. Tasks: Compare the maximum value across '
                              'categories; identify which group has the highest or lowest maximum. Query patterns: '
                              'What is the maximum <F1:q> for each <F2:n>?',
               'name': 'vis_020_barchart_max_vert',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes y-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes x-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Computes the average of a quantitative field for each category, displayed as '
                              'a horizontal bar chart. Design: Horizontal orientation for many categories (>4). Bar '
                              'length encodes the average aggregate value for easy comparison. Tasks: Compare the '
                              'average value across categories; identify which group has the highest or lowest '
                              'average. Query patterns: What is the average <F1:q> for each <F2:n>?',
               'name': 'vis_021_barchart_avg_horiz',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes x-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes y-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Computes the average of a quantitative field for each category, displayed as '
                              'a vertical bar chart. Design: Vertical orientation for few categories (<=4). Bar height '
                              'encodes the average aggregate value. Tasks: Compare the average value across '
                              'categories; identify which group has the highest or lowest average. Query patterns: '
                              'What is the average <F1:q> for each <F2:n>?',
               'name': 'vis_022_barchart_avg_vert',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes y-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes x-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Computes the median of a quantitative field for each category, displayed as '
                              'a horizontal bar chart. Design: Horizontal orientation for many categories (>4). Bar '
                              'length encodes the median aggregate value for easy comparison. Tasks: Compare the '
                              'median value across categories; identify which group has the highest or lowest median. '
                              'Query patterns: What is the median <F1:q> for each <F2:n>?',
               'name': 'vis_023_barchart_median_horiz',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes x-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes y-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Computes the median of a quantitative field for each category, displayed as '
                              'a vertical bar chart. Design: Vertical orientation for few categories (<=4). Bar height '
                              'encodes the median aggregate value. Tasks: Compare the median value across categories; '
                              'identify which group has the highest or lowest median. Query patterns: What is the '
                              'median <F1:q> for each <F2:n>?',
               'name': 'vis_024_barchart_median_vert',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes y-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes x-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Computes the total of a quantitative field for each category, displayed as a '
                              'horizontal bar chart. Design: Horizontal orientation for many categories (>4). Bar '
                              'length encodes the total aggregate value for easy comparison. Tasks: Compare the total '
                              'value across categories; identify which group has the highest or lowest total. Query '
                              'patterns: What is the total <F1:q> for each <F2:n>?',
               'name': 'vis_025_barchart_sum_horiz',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes x-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes y-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Computes the total of a quantitative field for each category, displayed as a '
                              'vertical bar chart. Design: Vertical orientation for few categories (<=4). Bar height '
                              'encodes the total aggregate value. Tasks: Compare the total value across categories; '
                              'identify which group has the highest or lowest total. Query patterns: What is the total '
                              '<F1:q> for each <F2:n>?',
               'name': 'vis_026_barchart_sum_vert',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes y-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes x-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[scatterplot] Plots two quantitative fields as a scatterplot to explore their '
                              'relationship. Design: Point marks on two quantitative axes reveal correlations, '
                              'clusters, and outliers. Data size capped at 100k rows for rendering performance. Tasks: '
                              'Assess correlation between two variables; identify clusters, outliers, extremes, and '
                              'the range of both variables. Query patterns: Is there a correlation between <F1:q> and '
                              '<F2:q>?; Make a scatterplot of <F1:q> and <F2:q>?',
               'name': 'vis_027_scatterplot_basic',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes x-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'quantitative field, encodes y-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Creates a vertical stacked bar chart of counts grouped by two nominal '
                              'fields. Design: Vertical stacked layout for small primary category counts (<=4). Color '
                              'encodes the secondary field. Color is preferably mapped to the variable with fewer '
                              'unique values for better discriminability. Tasks: Compare group compositions across '
                              'categories; assess the overall range of counts. Query patterns: Make a stacked bar '
                              'chart of <F1:n> and <F2:n>?',
               'name': 'vis_028_stacked_bar_count_vert_stacked_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'nominal field, encodes x-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes color.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Creates a horizontal stacked bar chart of counts grouped by two nominal '
                              'fields. Design: Horizontal stacked layout for higher primary category counts (>4). '
                              'Color encodes the secondary field. Color is preferably mapped to the variable with '
                              'fewer unique values for better discriminability. Tasks: Compare group compositions '
                              'across categories; assess the overall range of counts. Query patterns: Make a stacked '
                              'bar chart of <F1:n> and <F2:n>?',
               'name': 'vis_029_stacked_bar_count_horiz_stacked_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'nominal field, encodes y-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes color.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[circular] Creates a pie chart showing the proportional distribution of a nominal '
                              "field. Design: Arc marks with theta encoding map each count's share of the total to "
                              'angle; the renderer labels each slice with its count and percentage. Suitable for '
                              'fields with few categories (<8) where part-to-whole perception is the goal. Tasks: '
                              'Assess part-to-whole proportions; identify the dominant category. Query patterns: Make '
                              'a pie chart of <F:n>?',
               'name': 'vis_030_circular_proportion_distribution',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'nominal field, encodes color.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[circular] Creates a donut chart showing the proportional distribution of a nominal '
                              'field. Design: Donut variant with inner/outer radius creates a hollow center; the '
                              'renderer labels each segment outside the ring with its count and percentage. Suitable '
                              'for few categories (<8). Tasks: Assess part-to-whole proportions; identify the dominant '
                              'category. Query patterns: Make a donut chart of <F:n>?',
               'name': 'vis_031_circular_proportion_distribution',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'nominal field, encodes color.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[circular] Shows the proportional cube measure for each category of a nominal dimension '
                              'as a pie chart. Design: Reads the cube marginal by filtering to rows where the chosen '
                              'dimension(s) are present and every other dimension is empty; the measure is mapped '
                              'directly with no re-aggregation. The marginal filter is expanded from the per-request '
                              "schema's dimension list, so this template works for any cube. The measure maps to angle "
                              'and the renderer normalizes each slice against the total. Best for a small number of '
                              'categories. Tasks: Assess part-to-whole proportions; identify the dominant category. '
                              'Query patterns: Make a pie chart of the measure by a categorical dimension.',
               'name': 'vis_032_circular_proportion',
               'parameters': {'additionalProperties': False,
                              'properties': {'dimension': {'description': 'cube nominal dimension, encodes color.',
                                                           'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[circular] Shows the proportional cube measure for each category of a nominal dimension '
                              'as a donut chart. Design: Reads the cube marginal by filtering to rows where the chosen '
                              'dimension(s) are present and every other dimension is empty; the measure is mapped '
                              'directly with no re-aggregation. The marginal filter is expanded from the per-request '
                              "schema's dimension list, so this template works for any cube. The measure maps to angle "
                              'and the renderer normalizes each slice against the total. Best for a small number of '
                              'categories. Tasks: Assess part-to-whole proportions; identify the dominant category. '
                              'Query patterns: Make a donut chart of the measure by a categorical dimension.',
               'name': 'vis_033_circular_proportion',
               'parameters': {'additionalProperties': False,
                              'properties': {'dimension': {'description': 'cube nominal dimension, encodes color.',
                                                           'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Counts the total number of records in an entity and displays the result as a '
                              'single-row table. Design: Simple rollup with no visual encoding beyond the count value. '
                              'Useful as a quick data quality or size check. Tasks: Retrieve the total record count '
                              'for an entity. Query patterns: How many <E> records are there?',
               'name': 'vis_034_table_count',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Displays the raw data for an entity as a table. Design: No aggregation or '
                              'transformation applied; shows the underlying data as-is for exploration. Tasks: Explore '
                              'raw data; retrieve specific values; understand field values and ranges; identify '
                              'anomalies and extremes. Query patterns: What does the <E> data look like?; Make a table '
                              'of <E>?',
               'name': 'vis_035_table_raw',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Joins two related entities and displays the combined data as a table. Design: '
                              'Cross-entity join enriches the view by combining fields from two related entities. '
                              'Requires a valid foreign-key relationship. Tasks: Explore combined data from two '
                              'related entities; retrieve specific values; identify anomalies and extremes. Query '
                              'patterns: What does the combined data of <E1> and <E2> look like?; Make a table that '
                              'combines <E1> and <E2>.',
               'name': 'vis_036_table_join',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'}},
                              'required': ['entity1', 'entity2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Finds which related entity record has the highest count of associated records, '
                              'displayed as a ranked table with bar indicators. Design: Groups by foreign key, counts, '
                              'ranks, and highlights the top record with color encoding. Bar marks on the count column '
                              'provide visual comparison. Tasks: Identify the record with the most associated '
                              'entities; compare counts across records. Query patterns: What <E2> has the most <E1>?',
               'name': 'vis_037_table_join_count_ranked',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'}},
                              'required': ['entity1', 'entity2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Finds the record with the largest value in a quantitative field, displayed as a '
                              'ranked table with bar indicators. Design: Sorts descending by the target field, derives '
                              'a rank, and highlights the top record with color. Bar marks provide visual magnitude '
                              'comparison. Tasks: Identify the record with the largest value; compare values across '
                              'records. Query patterns: What Record in <E> has the largest <F:q>?',
               'name': 'vis_038_table_ranked',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'quantitative field, encodes x-axis, color.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Joins two entities, computes the maximum of a quantitative field per group, and '
                              'ranks the results in a table with bar indicators. Design: Cross-entity join followed by '
                              'group-level max aggregation. Highlights the top record with color encoding. Tasks: '
                              'Identify which related record has the largest aggregated value; compare across groups. '
                              'Query patterns: What Record in <E2> has the largest <E1> <E1.F:q>?',
               'name': 'vis_039_table_join_max_ranked',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field': {'description': 'quantitative field, encodes x-axis, '
                                                                              'color.',
                                                               'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'}},
                              'required': ['entity1', 'entity2', 'entity1_field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Finds the record with the smallest value in a quantitative field, displayed as '
                              'a ranked table with conditional formatting. Design: Sorts ascending by the target '
                              'field, derives a rank, and highlights the top record with background color. Uses rect '
                              'mark for row-level highlighting. Tasks: Identify the record with the smallest value; '
                              'compare values across records. Query patterns: What Record in <E> has the smallest '
                              '<F:q>?',
               'name': 'vis_040_table_ranked',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'quantitative field, encodes color.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Joins two entities, computes the minimum of a quantitative field per group, and '
                              'ranks the results in a table with conditional formatting. Design: Cross-entity join '
                              'followed by group-level min aggregation. Highlights the top record with background '
                              'color via rect mark. Tasks: Identify which related record has the smallest aggregated '
                              'value; compare across groups. Query patterns: What Record in <E2> has the smallest <E1> '
                              '<E1.F:q>?',
               'name': 'vis_041_table_join_min_ranked',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field': {'description': 'quantitative field, encodes color.',
                                                               'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'}},
                              'required': ['entity1', 'entity2', 'entity1_field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Sorts entity records by a quantitative field and displays the result as an '
                              'ordered table with in-cell bar marks. Design: Ordered by the quantitative field with '
                              'nulls filtered out. In-cell bar marks provide visual comparison of magnitude alongside '
                              'the text values. Tasks: View records in sorted order; compare relative magnitudes. '
                              'Query patterns: Order the <E> by <F:q>?',
               'name': 'vis_042_table_sorted',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'quantitative field, encodes x-axis.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Computes the minimum and maximum of a quantitative field and displays them as a '
                              'single-row table. Design: Simple rollup of min and max. Filters out nulls before '
                              'aggregation for accuracy. Tasks: Determine the range of a quantitative field. Query '
                              'patterns: What is the range of <E> <F:q> values?',
               'name': 'vis_043_table_min',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'quantitative field, encodes text label.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Lists all distinct values of a nominal field with their counts, ordered by '
                              'descending count, displayed as a table with in-cell bar marks. Use this for a field '
                              'with too many distinct values to chart (over 500): it lists all of them. Design: Groups '
                              'by the nominal field and counts occurrences, sorted descending so the bars are '
                              'comparable top-to-bottom. The count is drawn as both a bar and a number, since a bar '
                              'alone shows relative frequency but not the value. Tasks: Determine the range (distinct '
                              'values) of a nominal field; compare category frequencies. Query patterns: What is the '
                              'range of <E> <F:n> values?',
               'name': 'vis_044_table_count_sorted_distinct',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'nominal field, encodes text label.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Computes the min and max of a quantitative field for each category of a nominal '
                              'field, displayed as a table with range bar marks. Design: Groups by nominal field, '
                              'computes min/max and derived range, then orders by range descending. Uses x/x2 encoding '
                              'to show the span between min and max values. Tasks: Compare the spread of a '
                              'quantitative field across categories; identify which group has the widest or narrowest '
                              'range. Query patterns: What is the range of <E> <F1:q> values for every <F2:n>?',
               'name': 'vis_045_table_range',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes text label, '
                                                                       'x-axis, x2.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes text label.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Finds the most frequent value of a nominal field, displayed as a ranked table '
                              'with bar marks and conditional formatting. Design: Groups by nominal field, counts, '
                              'ranks, and highlights the top value. Combines bar marks for count comparison and '
                              'background color for emphasis. Tasks: Identify the most frequent category; compare '
                              'frequencies across all categories. Query patterns: What is the most frequent <F:n>?',
               'name': 'vis_046_table_ranked_mode',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'nominal field, encodes color, text label.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Shows the grand-total cube measure as a single-row table. Design: Reads the '
                              'grand-total row directly by filtering to the marginal where every dimension is empty; '
                              'no aggregation is performed. Tasks: Retrieve the overall total. Query patterns: What is '
                              'the grand total of the measure?; How many are there in total?',
               'name': 'vis_047_table_sum',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Lists each category of a nominal dimension with its pre-aggregated measure as a '
                              'sorted table with in-cell bars. Design: Reads the cube marginal by filtering to rows '
                              'where the chosen dimension(s) are present and every other dimension is empty; the '
                              'measure is mapped directly with no re-aggregation. The marginal filter is expanded from '
                              "the per-request schema's dimension list, so this template works for any cube. Ordered "
                              'by the measure descending, with the measure drawn as both an in-cell bar and a number '
                              'so the value is readable and not just its length. Tasks: Determine the distinct values '
                              'of a dimension; compare category counts. Query patterns: List the measure for each '
                              'category of a dimension.; What is the range of values for a dimension?',
               'name': 'vis_048_table_sorted',
               'parameters': {'additionalProperties': False,
                              'properties': {'dimension': {'description': 'cube nominal dimension, encodes text label.',
                                                           'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Shows the cumulative distribution function (CDF) of a quantitative field as a '
                              'line chart. Design: Sorts by value, computes rolling percentile, then sorts by '
                              'percentile so the line is a monotonic step. The CDF reveals the full distribution shape '
                              'including median, quartiles, and tails. Tasks: Characterize the distribution of a '
                              'variable; identify median, quartiles, and concentration of values. Query patterns: What '
                              'is the cumulative distribution of <F:q>?; Make a CDF plot of <F:q>.',
               'name': 'vis_049_line_cdf',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'quantitative field, encodes x-axis.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[grouped_line] Shows the cumulative distribution of a quantitative field for each '
                              'category of a nominal field, with separate lines per group. Design: Groups by the '
                              'nominal field, sorts within groups, computes the per-group rolling percentile, then '
                              'sorts by percentile so each line is a monotonic step. Color encodes group identity. '
                              'Limited to fewer than 5 groups for readability. Tasks: Compare distributions across '
                              'groups; identify which groups have higher or lower concentrations of values. Query '
                              'patterns: What is the cumulative distribution of <F1:q> for each <F2:n>?; Make a CDF '
                              'plot of <F1:q> with a line for each <F2:n>.',
               'name': 'vis_050_grouped_line_cdf',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes x-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes color.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Shows the pre-aggregated cube measure over an ordered dimension (e.g. time) as a '
                              'line chart. Design: Reads the cube marginal by filtering to rows where the chosen '
                              'dimension(s) are present and every other dimension is empty; the measure is mapped '
                              'directly with no re-aggregation. The marginal filter is expanded from the per-request '
                              "schema's dimension list, so this template works for any cube. The axis is ordered "
                              'ascending; a temporal dimension is encoded as an ordered (ordinal) axis. Tasks: '
                              'Identify trends over time; spot peaks, troughs, and seasonality. Query patterns: How '
                              'does the measure change over <dimension>?; Make a line chart of the measure over an '
                              'ordered (e.g. temporal) dimension.',
               'name': 'vis_051_line_sorted',
               'parameters': {'additionalProperties': False,
                              'properties': {'dimension': {'description': 'cube ordinal dimension, encodes x-axis.',
                                                           'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Survival curve from an event log — a table with one row per event, a subject id, '
                              'an event-type column and a numeric time column. Given a start event type and one or '
                              "more end event types, derives each subject's elapsed time between them and plots the "
                              'falling fraction of subjects that have not yet reached an end event. The clock stops at '
                              'the earliest listed end event: death alone for overall survival; progression, '
                              'recurrence, relapse, second malignancy and death for event-free survival. Design: '
                              'Survival time is not stored anywhere; it is reconstructed as the gap between two events '
                              'for the same subject, so the template groups the event log by subject id and rolls it '
                              'up to one row each before computing anything. The subject id is only a grouping key and '
                              'is never encoded, so its cardinality does not matter. Tasks: Judge how survival falls '
                              'over time after a starting event; compare the observed survival fraction of a cohort at '
                              'a given number of days.',
               'name': 'vis_052_line_survival',
               'parameters': {'additionalProperties': False,
                              'properties': {'confidence_band': {'description': 'OPTIONAL — leave it out. The 95% '
                                                                                'confidence band is always shown '
                                                                                'unless the user explicitly asks to '
                                                                                "hide it ('without confidence "
                                                                                "intervals', 'no CI band'). Set 'hide' "
                                                                                'ONLY for such a request; never hide '
                                                                                'it on your own judgement, e.g. '
                                                                                'because the chart looks busy or the '
                                                                                'groups are small.',
                                                                 'enum': ['show', 'hide'],
                                                                 'type': 'string'},
                                             'endpoint': {'description': 'OPTIONAL. Names the survival endpoint in the '
                                                                         'chart title, and must match the events that '
                                                                         'end the curve (for a cube, what its time and '
                                                                         'status dimensions describe): '
                                                                         "'overall_survival' when death alone ends the "
                                                                         "curve; 'progression_free_survival' for "
                                                                         "progression or death; 'event_free_survival' "
                                                                         'for progression, recurrence, relapse, a '
                                                                         'second malignancy or death. Omit it when the '
                                                                         'end events are none of these; the title then '
                                                                         "just says 'Survival'.",
                                                          'enum': ['overall_survival',
                                                                   'event_free_survival',
                                                                   'progression_free_survival'],
                                                          'type': 'string'},
                                             'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity1_field2': {'description': 'nominal field — the column whose '
                                                                               'values value1, value2 name.',
                                                                'type': 'string'},
                                             'entity1_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with. MAY be the same table as another entity '
                                                                        'here, when one table carries both roles.',
                                                         'type': 'string'},
                                             'entity2_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity2_field2': {'description': 'nominal field — the column whose '
                                                                               'values value3 name.',
                                                                'type': 'string'},
                                             'entity2_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'estimator': {'description': 'OPTIONAL — leave it out. The curve is '
                                                                          'always Kaplan-Meier, the standard '
                                                                          'estimator, unless the user explicitly asks '
                                                                          "for a different one. Set 'basic' (events so "
                                                                          'far divided by the whole group) ONLY when '
                                                                          'the request itself asks for a crude, naive '
                                                                          'or cumulative-proportion curve; never '
                                                                          'choose it on your own judgement of the '
                                                                          'data.',
                                                           'enum': ['kaplan_meier', 'basic'],
                                                           'type': 'string'},
                                             'time_horizon': {'description': 'OPTIONAL — leave it out. How many years '
                                                                             'of follow-up the survival curve shows; '
                                                                             'omitted, it is 5 years. Set it ONLY when '
                                                                             'the request names a different span of '
                                                                             "TIME ('10-year survival', 'the first 2 "
                                                                             "years'), or 'full' when it explicitly "
                                                                             "asks for the whole follow-up TIME ('all "
                                                                             "follow-up', 'as far as the data goes'). "
                                                                             "Words about which patients or data ('all "
                                                                             "data', 'the full data', 'the whole "
                                                                             "cohort', 'all patients') are not a time "
                                                                             'span: leave it out for them.',
                                                              'enum': ['1', '2', '3', '5', '10', 'full'],
                                                              'type': 'string'},
                                             'value1': {'description': 'The event type that STARTS the clock (e.g. '
                                                                       "'Initial CNS Tumor', 'diagnosis'), from the "
                                                                       'event-type column. A literal data VALUE to '
                                                                       'match (not a column name) — one of the values '
                                                                       'actually present in the relevant column, '
                                                                       'copied exactly, including case and spacing.',
                                                        'type': 'string'},
                                             'value2': {'description': 'The event types that END the clock, from the '
                                                                       'event-type column: the death value alone for '
                                                                       'overall survival; progression, recurrence, '
                                                                       'second malignancy and death for event-free '
                                                                       'survival. Never the start event. One or more '
                                                                       'literal data VALUES (not column names); a row '
                                                                       'holding ANY of them matches. Each copied '
                                                                       'exactly from the relevant column, including '
                                                                       'case and spacing.',
                                                        'items': {'description': 'A literal data VALUE to match (not a '
                                                                                 'column name) — one of the values '
                                                                                 'actually present in the relevant '
                                                                                 'column, copied exactly, including '
                                                                                 'case and spacing.',
                                                                  'type': 'string'},
                                                        'minItems': 1,
                                                        'type': 'array'},
                                             'value3': {'description': 'The status value meaning the subject had NO '
                                                                       'end event when last seen, so is censored (e.g. '
                                                                       "'alive', 'event-free'), from the status "
                                                                       'column. Never the death value. A literal data '
                                                                       'VALUE to match (not a column name) — one of '
                                                                       'the values actually present in the relevant '
                                                                       'column, copied exactly, including case and '
                                                                       'spacing.',
                                                        'type': 'string'}},
                              'required': ['entity1',
                                           'entity2',
                                           'entity1_field1',
                                           'entity1_field2',
                                           'entity1_field3',
                                           'entity2_field1',
                                           'entity2_field2',
                                           'entity2_field3',
                                           'value1',
                                           'value2',
                                           'value3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Survival curves split by a nominal field as recorded at the start event, from an '
                              'event log — one row per event, with a subject id, an event-type column and a numeric '
                              "time column. Given a start and one or more end event types, derives each subject's "
                              'elapsed time between them and plots one curve per category. The stratifier is read '
                              "once, from the subject's start event, so each subject falls in exactly one group and "
                              'the groups add back up to the whole cohort. This is the default way to split a survival '
                              'curve. The clock stops at the earliest listed end event: death alone for overall '
                              'survival; progression, recurrence, relapse, second malignancy and death for event-free '
                              "survival. Design: An event-level column has no single value per subject: a subject's "
                              'recorded value can differ between the event that starts the clock and the event that '
                              'stops it.',
               'name': 'vis_053_line_survival_baseline',
               'parameters': {'additionalProperties': False,
                              'properties': {'confidence_band': {'description': 'OPTIONAL — leave it out. The 95% '
                                                                                'confidence band is always shown '
                                                                                'unless the user explicitly asks to '
                                                                                "hide it ('without confidence "
                                                                                "intervals', 'no CI band'). Set 'hide' "
                                                                                'ONLY for such a request; never hide '
                                                                                'it on your own judgement, e.g. '
                                                                                'because the chart looks busy or the '
                                                                                'groups are small.',
                                                                 'enum': ['show', 'hide'],
                                                                 'type': 'string'},
                                             'endpoint': {'description': 'OPTIONAL. Names the survival endpoint in the '
                                                                         'chart title, and must match the events that '
                                                                         'end the curve (for a cube, what its time and '
                                                                         'status dimensions describe): '
                                                                         "'overall_survival' when death alone ends the "
                                                                         "curve; 'progression_free_survival' for "
                                                                         "progression or death; 'event_free_survival' "
                                                                         'for progression, recurrence, relapse, a '
                                                                         'second malignancy or death. Omit it when the '
                                                                         'end events are none of these; the title then '
                                                                         "just says 'Survival'.",
                                                          'enum': ['overall_survival',
                                                                   'event_free_survival',
                                                                   'progression_free_survival'],
                                                          'type': 'string'},
                                             'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity1_field2': {'description': 'nominal field — the column whose '
                                                                               'values value1, value2 name.',
                                                                'type': 'string'},
                                             'entity1_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'entity1_field4': {'description': 'nominal field, encodes color.',
                                                                'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with. MAY be the same table as another entity '
                                                                        'here, when one table carries both roles.',
                                                         'type': 'string'},
                                             'entity2_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity2_field2': {'description': 'nominal field — the column whose '
                                                                               'values value3 name.',
                                                                'type': 'string'},
                                             'entity2_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'estimator': {'description': 'OPTIONAL — leave it out. The curve is '
                                                                          'always Kaplan-Meier, the standard '
                                                                          'estimator, unless the user explicitly asks '
                                                                          "for a different one. Set 'basic' (events so "
                                                                          'far divided by the whole group) ONLY when '
                                                                          'the request itself asks for a crude, naive '
                                                                          'or cumulative-proportion curve; never '
                                                                          'choose it on your own judgement of the '
                                                                          'data.',
                                                           'enum': ['kaplan_meier', 'basic'],
                                                           'type': 'string'},
                                             'grouping': {'description': "OPTIONAL. Combine the stratifier's values "
                                                                         'into a few named strata. Omit it entirely '
                                                                         'for one stratum per distinct value, which is '
                                                                         'usually what you want. Supply it when the '
                                                                         'request compares GROUPS of values rather '
                                                                         "than every value ('white versus all other "
                                                                         "races'), or splits a number at a threshold "
                                                                         "('over 65'). At most 10 strata.",
                                                          'properties': {'cuts': {'description': 'Quantitative only. '
                                                                                                 'Ascending '
                                                                                                 'thresholds; N cuts '
                                                                                                 'make N+1 buckets, '
                                                                                                 'each half-open on '
                                                                                                 'the right — a cut at '
                                                                                                 '65 puts 65 in the '
                                                                                                 'upper bucket.',
                                                                                  'items': {'type': 'number'},
                                                                                  'type': 'array'},
                                                                         'groups': {'description': 'Nominal only. One '
                                                                                                   'entry per stratum. '
                                                                                                   'Values not listed '
                                                                                                   'in any group fall '
                                                                                                   "into 'other'.",
                                                                                    'items': {'properties': {'label': {'description': 'What '
                                                                                                                                      'this '
                                                                                                                                      'stratum '
                                                                                                                                      'is '
                                                                                                                                      'called '
                                                                                                                                      'in '
                                                                                                                                      'the '
                                                                                                                                      'legend.',
                                                                                                                       'type': 'string'},
                                                                                                             'values': {'description': 'Column '
                                                                                                                                       'values '
                                                                                                                                       'in '
                                                                                                                                       'this '
                                                                                                                                       'stratum, '
                                                                                                                                       'copied '
                                                                                                                                       'EXACTLY '
                                                                                                                                       'as '
                                                                                                                                       'they '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'the '
                                                                                                                                       'data, '
                                                                                                                                       'including '
                                                                                                                                       'case. '
                                                                                                                                       'A '
                                                                                                                                       'value '
                                                                                                                                       'may '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'only '
                                                                                                                                       'one '
                                                                                                                                       'group.',
                                                                                                                        'items': {'type': 'string'},
                                                                                                                        'type': 'array'}},
                                                                                              'required': ['label',
                                                                                                           'values'],
                                                                                              'type': 'object'},
                                                                                    'type': 'array'},
                                                                         'other': {'description': 'Nominal only. Label '
                                                                                                  'for values no group '
                                                                                                  'claims; null to '
                                                                                                  'leave them out of '
                                                                                                  'the chart entirely. '
                                                                                                  'Defaults to '
                                                                                                  "'Other'.",
                                                                                   'type': ['string', 'null']},
                                                                         'type': {'description': "'nominal' to combine "
                                                                                                 'named values, '
                                                                                                 "'quantitative' to "
                                                                                                 'cut a number at '
                                                                                                 'thresholds. Must '
                                                                                                 'match the stratifier '
                                                                                                 "column's type.",
                                                                                  'enum': ['nominal', 'quantitative'],
                                                                                  'type': 'string'}},
                                                          'required': ['type'],
                                                          'type': 'object'},
                                             'time_horizon': {'description': 'OPTIONAL — leave it out. How many years '
                                                                             'of follow-up the survival curve shows; '
                                                                             'omitted, it is 5 years. Set it ONLY when '
                                                                             'the request names a different span of '
                                                                             "TIME ('10-year survival', 'the first 2 "
                                                                             "years'), or 'full' when it explicitly "
                                                                             "asks for the whole follow-up TIME ('all "
                                                                             "follow-up', 'as far as the data goes'). "
                                                                             "Words about which patients or data ('all "
                                                                             "data', 'the full data', 'the whole "
                                                                             "cohort', 'all patients') are not a time "
                                                                             'span: leave it out for them.',
                                                              'enum': ['1', '2', '3', '5', '10', 'full'],
                                                              'type': 'string'},
                                             'value1': {'description': 'The event type that STARTS the clock (e.g. '
                                                                       "'Initial CNS Tumor', 'diagnosis'), from the "
                                                                       'event-type column. A literal data VALUE to '
                                                                       'match (not a column name) — one of the values '
                                                                       'actually present in the relevant column, '
                                                                       'copied exactly, including case and spacing.',
                                                        'type': 'string'},
                                             'value2': {'description': 'The event types that END the clock, from the '
                                                                       'event-type column: the death value alone for '
                                                                       'overall survival; progression, recurrence, '
                                                                       'second malignancy and death for event-free '
                                                                       'survival. Never the start event. One or more '
                                                                       'literal data VALUES (not column names); a row '
                                                                       'holding ANY of them matches. Each copied '
                                                                       'exactly from the relevant column, including '
                                                                       'case and spacing.',
                                                        'items': {'description': 'A literal data VALUE to match (not a '
                                                                                 'column name) — one of the values '
                                                                                 'actually present in the relevant '
                                                                                 'column, copied exactly, including '
                                                                                 'case and spacing.',
                                                                  'type': 'string'},
                                                        'minItems': 1,
                                                        'type': 'array'},
                                             'value3': {'description': 'The status value meaning the subject had NO '
                                                                       'end event when last seen, so is censored (e.g. '
                                                                       "'alive', 'event-free'), from the status "
                                                                       'column. Never the death value. A literal data '
                                                                       'VALUE to match (not a column name) — one of '
                                                                       'the values actually present in the relevant '
                                                                       'column, copied exactly, including case and '
                                                                       'spacing.',
                                                        'type': 'string'}},
                              'required': ['entity1',
                                           'entity2',
                                           'entity1_field1',
                                           'entity1_field2',
                                           'entity1_field3',
                                           'entity1_field4',
                                           'entity2_field1',
                                           'entity2_field2',
                                           'entity2_field3',
                                           'value1',
                                           'value2',
                                           'value3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Survival curves split by each value of a multi-value (delimited) field as '
                              'recorded at the start event, from an event log — one row per event, with a subject id, '
                              "an event-type column and a numeric time column. Expands the start event's list so a "
                              "subject counts toward every value it listed then, derives each subject's elapsed time "
                              'between a start and one or more end event types, and plots one curve per value. The '
                              'clock stops at the earliest listed end event: death alone for overall survival; '
                              'progression, recurrence, relapse, second malignancy and death for event-free survival. '
                              'Design: For set-valued columns such as tumor locations, where one subject can belong to '
                              'several categories at once. An event-level column has no single value per subject: a '
                              "subject's recorded value can differ between the event that starts the clock and the "
                              'event that stops it.',
               'name': 'vis_054_line_survival_baseline_multivalue',
               'parameters': {'additionalProperties': False,
                              'properties': {'confidence_band': {'description': 'OPTIONAL — leave it out. The 95% '
                                                                                'confidence band is always shown '
                                                                                'unless the user explicitly asks to '
                                                                                "hide it ('without confidence "
                                                                                "intervals', 'no CI band'). Set 'hide' "
                                                                                'ONLY for such a request; never hide '
                                                                                'it on your own judgement, e.g. '
                                                                                'because the chart looks busy or the '
                                                                                'groups are small.',
                                                                 'enum': ['show', 'hide'],
                                                                 'type': 'string'},
                                             'endpoint': {'description': 'OPTIONAL. Names the survival endpoint in the '
                                                                         'chart title, and must match the events that '
                                                                         'end the curve (for a cube, what its time and '
                                                                         'status dimensions describe): '
                                                                         "'overall_survival' when death alone ends the "
                                                                         "curve; 'progression_free_survival' for "
                                                                         "progression or death; 'event_free_survival' "
                                                                         'for progression, recurrence, relapse, a '
                                                                         'second malignancy or death. Omit it when the '
                                                                         'end events are none of these; the title then '
                                                                         "just says 'Survival'.",
                                                          'enum': ['overall_survival',
                                                                   'event_free_survival',
                                                                   'progression_free_survival'],
                                                          'type': 'string'},
                                             'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity1_field2': {'description': 'nominal field — the column whose '
                                                                               'values value1, value2 name.',
                                                                'type': 'string'},
                                             'entity1_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'entity1_field4': {'description': 'nominal field, encodes color.',
                                                                'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with. MAY be the same table as another entity '
                                                                        'here, when one table carries both roles.',
                                                         'type': 'string'},
                                             'entity2_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity2_field2': {'description': 'nominal field — the column whose '
                                                                               'values value3 name.',
                                                                'type': 'string'},
                                             'entity2_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'estimator': {'description': 'OPTIONAL — leave it out. The curve is '
                                                                          'always Kaplan-Meier, the standard '
                                                                          'estimator, unless the user explicitly asks '
                                                                          "for a different one. Set 'basic' (events so "
                                                                          'far divided by the whole group) ONLY when '
                                                                          'the request itself asks for a crude, naive '
                                                                          'or cumulative-proportion curve; never '
                                                                          'choose it on your own judgement of the '
                                                                          'data.',
                                                           'enum': ['kaplan_meier', 'basic'],
                                                           'type': 'string'},
                                             'grouping': {'description': "OPTIONAL. Combine the stratifier's values "
                                                                         'into a few named strata. Omit it entirely '
                                                                         'for one stratum per distinct value, which is '
                                                                         'usually what you want. Supply it when the '
                                                                         'request compares GROUPS of values rather '
                                                                         "than every value ('white versus all other "
                                                                         "races'), or splits a number at a threshold "
                                                                         "('over 65'). At most 10 strata.",
                                                          'properties': {'cuts': {'description': 'Quantitative only. '
                                                                                                 'Ascending '
                                                                                                 'thresholds; N cuts '
                                                                                                 'make N+1 buckets, '
                                                                                                 'each half-open on '
                                                                                                 'the right — a cut at '
                                                                                                 '65 puts 65 in the '
                                                                                                 'upper bucket.',
                                                                                  'items': {'type': 'number'},
                                                                                  'type': 'array'},
                                                                         'groups': {'description': 'Nominal only. One '
                                                                                                   'entry per stratum. '
                                                                                                   'Values not listed '
                                                                                                   'in any group fall '
                                                                                                   "into 'other'.",
                                                                                    'items': {'properties': {'label': {'description': 'What '
                                                                                                                                      'this '
                                                                                                                                      'stratum '
                                                                                                                                      'is '
                                                                                                                                      'called '
                                                                                                                                      'in '
                                                                                                                                      'the '
                                                                                                                                      'legend.',
                                                                                                                       'type': 'string'},
                                                                                                             'values': {'description': 'Column '
                                                                                                                                       'values '
                                                                                                                                       'in '
                                                                                                                                       'this '
                                                                                                                                       'stratum, '
                                                                                                                                       'copied '
                                                                                                                                       'EXACTLY '
                                                                                                                                       'as '
                                                                                                                                       'they '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'the '
                                                                                                                                       'data, '
                                                                                                                                       'including '
                                                                                                                                       'case. '
                                                                                                                                       'A '
                                                                                                                                       'value '
                                                                                                                                       'may '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'only '
                                                                                                                                       'one '
                                                                                                                                       'group.',
                                                                                                                        'items': {'type': 'string'},
                                                                                                                        'type': 'array'}},
                                                                                              'required': ['label',
                                                                                                           'values'],
                                                                                              'type': 'object'},
                                                                                    'type': 'array'},
                                                                         'other': {'description': 'Nominal only. Label '
                                                                                                  'for values no group '
                                                                                                  'claims; null to '
                                                                                                  'leave them out of '
                                                                                                  'the chart entirely. '
                                                                                                  'Defaults to '
                                                                                                  "'Other'.",
                                                                                   'type': ['string', 'null']},
                                                                         'type': {'description': "'nominal' to combine "
                                                                                                 'named values, '
                                                                                                 "'quantitative' to "
                                                                                                 'cut a number at '
                                                                                                 'thresholds. Must '
                                                                                                 'match the stratifier '
                                                                                                 "column's type.",
                                                                                  'enum': ['nominal', 'quantitative'],
                                                                                  'type': 'string'}},
                                                          'required': ['type'],
                                                          'type': 'object'},
                                             'time_horizon': {'description': 'OPTIONAL — leave it out. How many years '
                                                                             'of follow-up the survival curve shows; '
                                                                             'omitted, it is 5 years. Set it ONLY when '
                                                                             'the request names a different span of '
                                                                             "TIME ('10-year survival', 'the first 2 "
                                                                             "years'), or 'full' when it explicitly "
                                                                             "asks for the whole follow-up TIME ('all "
                                                                             "follow-up', 'as far as the data goes'). "
                                                                             "Words about which patients or data ('all "
                                                                             "data', 'the full data', 'the whole "
                                                                             "cohort', 'all patients') are not a time "
                                                                             'span: leave it out for them.',
                                                              'enum': ['1', '2', '3', '5', '10', 'full'],
                                                              'type': 'string'},
                                             'value1': {'description': 'The event type that STARTS the clock (e.g. '
                                                                       "'Initial CNS Tumor', 'diagnosis'), from the "
                                                                       'event-type column. A literal data VALUE to '
                                                                       'match (not a column name) — one of the values '
                                                                       'actually present in the relevant column, '
                                                                       'copied exactly, including case and spacing.',
                                                        'type': 'string'},
                                             'value2': {'description': 'The event types that END the clock, from the '
                                                                       'event-type column: the death value alone for '
                                                                       'overall survival; progression, recurrence, '
                                                                       'second malignancy and death for event-free '
                                                                       'survival. Never the start event. One or more '
                                                                       'literal data VALUES (not column names); a row '
                                                                       'holding ANY of them matches. Each copied '
                                                                       'exactly from the relevant column, including '
                                                                       'case and spacing.',
                                                        'items': {'description': 'A literal data VALUE to match (not a '
                                                                                 'column name) — one of the values '
                                                                                 'actually present in the relevant '
                                                                                 'column, copied exactly, including '
                                                                                 'case and spacing.',
                                                                  'type': 'string'},
                                                        'minItems': 1,
                                                        'type': 'array'},
                                             'value3': {'description': 'The status value meaning the subject had NO '
                                                                       'end event when last seen, so is censored (e.g. '
                                                                       "'alive', 'event-free'), from the status "
                                                                       'column. Never the death value. A literal data '
                                                                       'VALUE to match (not a column name) — one of '
                                                                       'the values actually present in the relevant '
                                                                       'column, copied exactly, including case and '
                                                                       'spacing.',
                                                        'type': 'string'}},
                              'required': ['entity1',
                                           'entity2',
                                           'entity1_field1',
                                           'entity1_field2',
                                           'entity1_field3',
                                           'entity1_field4',
                                           'entity2_field1',
                                           'entity2_field2',
                                           'entity2_field3',
                                           'value1',
                                           'value2',
                                           'value3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Survival curves split by every value a subject ever recorded, from an event log '
                              '— one row per event, with a subject id, an event-type column and a numeric time column. '
                              'A subject joins every group whose value appears anywhere on its timeline and carries '
                              'its whole elapsed time into each, so the cohorts OVERLAP and the groups do not add up '
                              'to the whole. Use this only when the request is explicitly about ever having a value; '
                              'otherwise prefer the variant that reads the field at the start event, which partitions '
                              'the cohort. The clock stops at the earliest listed end event: death alone for overall '
                              'survival; progression, recurrence, relapse, second malignancy and death for event-free '
                              "survival. Design: An event-level column has no single value per subject: a subject's "
                              'recorded value can differ between the event that starts the clock and the event that '
                              'stops it.',
               'name': 'vis_055_line_survival_ever',
               'parameters': {'additionalProperties': False,
                              'properties': {'confidence_band': {'description': 'OPTIONAL — leave it out. The 95% '
                                                                                'confidence band is always shown '
                                                                                'unless the user explicitly asks to '
                                                                                "hide it ('without confidence "
                                                                                "intervals', 'no CI band'). Set 'hide' "
                                                                                'ONLY for such a request; never hide '
                                                                                'it on your own judgement, e.g. '
                                                                                'because the chart looks busy or the '
                                                                                'groups are small.',
                                                                 'enum': ['show', 'hide'],
                                                                 'type': 'string'},
                                             'endpoint': {'description': 'OPTIONAL. Names the survival endpoint in the '
                                                                         'chart title, and must match the events that '
                                                                         'end the curve (for a cube, what its time and '
                                                                         'status dimensions describe): '
                                                                         "'overall_survival' when death alone ends the "
                                                                         "curve; 'progression_free_survival' for "
                                                                         "progression or death; 'event_free_survival' "
                                                                         'for progression, recurrence, relapse, a '
                                                                         'second malignancy or death. Omit it when the '
                                                                         'end events are none of these; the title then '
                                                                         "just says 'Survival'.",
                                                          'enum': ['overall_survival',
                                                                   'event_free_survival',
                                                                   'progression_free_survival'],
                                                          'type': 'string'},
                                             'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity1_field2': {'description': 'nominal field — the column whose '
                                                                               'values value1, value2 name.',
                                                                'type': 'string'},
                                             'entity1_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'entity1_field4': {'description': 'nominal field, encodes color.',
                                                                'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with. MAY be the same table as another entity '
                                                                        'here, when one table carries both roles.',
                                                         'type': 'string'},
                                             'entity2_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity2_field2': {'description': 'nominal field — the column whose '
                                                                               'values value3 name.',
                                                                'type': 'string'},
                                             'entity2_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'estimator': {'description': 'OPTIONAL — leave it out. The curve is '
                                                                          'always Kaplan-Meier, the standard '
                                                                          'estimator, unless the user explicitly asks '
                                                                          "for a different one. Set 'basic' (events so "
                                                                          'far divided by the whole group) ONLY when '
                                                                          'the request itself asks for a crude, naive '
                                                                          'or cumulative-proportion curve; never '
                                                                          'choose it on your own judgement of the '
                                                                          'data.',
                                                           'enum': ['kaplan_meier', 'basic'],
                                                           'type': 'string'},
                                             'grouping': {'description': "OPTIONAL. Combine the stratifier's values "
                                                                         'into a few named strata. Omit it entirely '
                                                                         'for one stratum per distinct value, which is '
                                                                         'usually what you want. Supply it when the '
                                                                         'request compares GROUPS of values rather '
                                                                         "than every value ('white versus all other "
                                                                         "races'), or splits a number at a threshold "
                                                                         "('over 65'). At most 10 strata.",
                                                          'properties': {'cuts': {'description': 'Quantitative only. '
                                                                                                 'Ascending '
                                                                                                 'thresholds; N cuts '
                                                                                                 'make N+1 buckets, '
                                                                                                 'each half-open on '
                                                                                                 'the right — a cut at '
                                                                                                 '65 puts 65 in the '
                                                                                                 'upper bucket.',
                                                                                  'items': {'type': 'number'},
                                                                                  'type': 'array'},
                                                                         'groups': {'description': 'Nominal only. One '
                                                                                                   'entry per stratum. '
                                                                                                   'Values not listed '
                                                                                                   'in any group fall '
                                                                                                   "into 'other'.",
                                                                                    'items': {'properties': {'label': {'description': 'What '
                                                                                                                                      'this '
                                                                                                                                      'stratum '
                                                                                                                                      'is '
                                                                                                                                      'called '
                                                                                                                                      'in '
                                                                                                                                      'the '
                                                                                                                                      'legend.',
                                                                                                                       'type': 'string'},
                                                                                                             'values': {'description': 'Column '
                                                                                                                                       'values '
                                                                                                                                       'in '
                                                                                                                                       'this '
                                                                                                                                       'stratum, '
                                                                                                                                       'copied '
                                                                                                                                       'EXACTLY '
                                                                                                                                       'as '
                                                                                                                                       'they '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'the '
                                                                                                                                       'data, '
                                                                                                                                       'including '
                                                                                                                                       'case. '
                                                                                                                                       'A '
                                                                                                                                       'value '
                                                                                                                                       'may '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'only '
                                                                                                                                       'one '
                                                                                                                                       'group.',
                                                                                                                        'items': {'type': 'string'},
                                                                                                                        'type': 'array'}},
                                                                                              'required': ['label',
                                                                                                           'values'],
                                                                                              'type': 'object'},
                                                                                    'type': 'array'},
                                                                         'other': {'description': 'Nominal only. Label '
                                                                                                  'for values no group '
                                                                                                  'claims; null to '
                                                                                                  'leave them out of '
                                                                                                  'the chart entirely. '
                                                                                                  'Defaults to '
                                                                                                  "'Other'.",
                                                                                   'type': ['string', 'null']},
                                                                         'type': {'description': "'nominal' to combine "
                                                                                                 'named values, '
                                                                                                 "'quantitative' to "
                                                                                                 'cut a number at '
                                                                                                 'thresholds. Must '
                                                                                                 'match the stratifier '
                                                                                                 "column's type.",
                                                                                  'enum': ['nominal', 'quantitative'],
                                                                                  'type': 'string'}},
                                                          'required': ['type'],
                                                          'type': 'object'},
                                             'time_horizon': {'description': 'OPTIONAL — leave it out. How many years '
                                                                             'of follow-up the survival curve shows; '
                                                                             'omitted, it is 5 years. Set it ONLY when '
                                                                             'the request names a different span of '
                                                                             "TIME ('10-year survival', 'the first 2 "
                                                                             "years'), or 'full' when it explicitly "
                                                                             "asks for the whole follow-up TIME ('all "
                                                                             "follow-up', 'as far as the data goes'). "
                                                                             "Words about which patients or data ('all "
                                                                             "data', 'the full data', 'the whole "
                                                                             "cohort', 'all patients') are not a time "
                                                                             'span: leave it out for them.',
                                                              'enum': ['1', '2', '3', '5', '10', 'full'],
                                                              'type': 'string'},
                                             'value1': {'description': 'The event type that STARTS the clock (e.g. '
                                                                       "'Initial CNS Tumor', 'diagnosis'), from the "
                                                                       'event-type column. A literal data VALUE to '
                                                                       'match (not a column name) — one of the values '
                                                                       'actually present in the relevant column, '
                                                                       'copied exactly, including case and spacing.',
                                                        'type': 'string'},
                                             'value2': {'description': 'The event types that END the clock, from the '
                                                                       'event-type column: the death value alone for '
                                                                       'overall survival; progression, recurrence, '
                                                                       'second malignancy and death for event-free '
                                                                       'survival. Never the start event. One or more '
                                                                       'literal data VALUES (not column names); a row '
                                                                       'holding ANY of them matches. Each copied '
                                                                       'exactly from the relevant column, including '
                                                                       'case and spacing.',
                                                        'items': {'description': 'A literal data VALUE to match (not a '
                                                                                 'column name) — one of the values '
                                                                                 'actually present in the relevant '
                                                                                 'column, copied exactly, including '
                                                                                 'case and spacing.',
                                                                  'type': 'string'},
                                                        'minItems': 1,
                                                        'type': 'array'},
                                             'value3': {'description': 'The status value meaning the subject had NO '
                                                                       'end event when last seen, so is censored (e.g. '
                                                                       "'alive', 'event-free'), from the status "
                                                                       'column. Never the death value. A literal data '
                                                                       'VALUE to match (not a column name) — one of '
                                                                       'the values actually present in the relevant '
                                                                       'column, copied exactly, including case and '
                                                                       'spacing.',
                                                        'type': 'string'}},
                              'required': ['entity1',
                                           'entity2',
                                           'entity1_field1',
                                           'entity1_field2',
                                           'entity1_field3',
                                           'entity1_field4',
                                           'entity2_field1',
                                           'entity2_field2',
                                           'entity2_field3',
                                           'value1',
                                           'value2',
                                           'value3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Survival curves split by every value of a multi-value (delimited) field a '
                              'subject ever recorded, from an event log — one row per event, with a subject id, an '
                              'event-type column and a numeric time column. Expands the delimited column on every '
                              'event, so a subject joins each value listed at any point and carries its whole elapsed '
                              'time into all of them. Cohorts OVERLAP twice over — across values of one event and '
                              'across events — and do not add up. The clock stops at the earliest listed end event: '
                              'death alone for overall survival; progression, recurrence, relapse, second malignancy '
                              'and death for event-free survival. Design: For set-valued columns where membership at '
                              'any point is the question. An event-level column has no single value per subject: a '
                              "subject's recorded value can differ between the event that starts the clock and the "
                              'event that stops it. `unnest` runs first, on the event rows, so the per-subject rollup '
                              'sees one row per (subject, value) pair and a subject joins every value it ever listed.',
               'name': 'vis_056_line_survival_ever_multivalue',
               'parameters': {'additionalProperties': False,
                              'properties': {'confidence_band': {'description': 'OPTIONAL — leave it out. The 95% '
                                                                                'confidence band is always shown '
                                                                                'unless the user explicitly asks to '
                                                                                "hide it ('without confidence "
                                                                                "intervals', 'no CI band'). Set 'hide' "
                                                                                'ONLY for such a request; never hide '
                                                                                'it on your own judgement, e.g. '
                                                                                'because the chart looks busy or the '
                                                                                'groups are small.',
                                                                 'enum': ['show', 'hide'],
                                                                 'type': 'string'},
                                             'endpoint': {'description': 'OPTIONAL. Names the survival endpoint in the '
                                                                         'chart title, and must match the events that '
                                                                         'end the curve (for a cube, what its time and '
                                                                         'status dimensions describe): '
                                                                         "'overall_survival' when death alone ends the "
                                                                         "curve; 'progression_free_survival' for "
                                                                         "progression or death; 'event_free_survival' "
                                                                         'for progression, recurrence, relapse, a '
                                                                         'second malignancy or death. Omit it when the '
                                                                         'end events are none of these; the title then '
                                                                         "just says 'Survival'.",
                                                          'enum': ['overall_survival',
                                                                   'event_free_survival',
                                                                   'progression_free_survival'],
                                                          'type': 'string'},
                                             'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity1_field2': {'description': 'nominal field — the column whose '
                                                                               'values value1, value2 name.',
                                                                'type': 'string'},
                                             'entity1_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'entity1_field4': {'description': 'nominal field, encodes color.',
                                                                'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with. MAY be the same table as another entity '
                                                                        'here, when one table carries both roles.',
                                                         'type': 'string'},
                                             'entity2_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity2_field2': {'description': 'nominal field — the column whose '
                                                                               'values value3 name.',
                                                                'type': 'string'},
                                             'entity2_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'estimator': {'description': 'OPTIONAL — leave it out. The curve is '
                                                                          'always Kaplan-Meier, the standard '
                                                                          'estimator, unless the user explicitly asks '
                                                                          "for a different one. Set 'basic' (events so "
                                                                          'far divided by the whole group) ONLY when '
                                                                          'the request itself asks for a crude, naive '
                                                                          'or cumulative-proportion curve; never '
                                                                          'choose it on your own judgement of the '
                                                                          'data.',
                                                           'enum': ['kaplan_meier', 'basic'],
                                                           'type': 'string'},
                                             'grouping': {'description': "OPTIONAL. Combine the stratifier's values "
                                                                         'into a few named strata. Omit it entirely '
                                                                         'for one stratum per distinct value, which is '
                                                                         'usually what you want. Supply it when the '
                                                                         'request compares GROUPS of values rather '
                                                                         "than every value ('white versus all other "
                                                                         "races'), or splits a number at a threshold "
                                                                         "('over 65'). At most 10 strata.",
                                                          'properties': {'cuts': {'description': 'Quantitative only. '
                                                                                                 'Ascending '
                                                                                                 'thresholds; N cuts '
                                                                                                 'make N+1 buckets, '
                                                                                                 'each half-open on '
                                                                                                 'the right — a cut at '
                                                                                                 '65 puts 65 in the '
                                                                                                 'upper bucket.',
                                                                                  'items': {'type': 'number'},
                                                                                  'type': 'array'},
                                                                         'groups': {'description': 'Nominal only. One '
                                                                                                   'entry per stratum. '
                                                                                                   'Values not listed '
                                                                                                   'in any group fall '
                                                                                                   "into 'other'.",
                                                                                    'items': {'properties': {'label': {'description': 'What '
                                                                                                                                      'this '
                                                                                                                                      'stratum '
                                                                                                                                      'is '
                                                                                                                                      'called '
                                                                                                                                      'in '
                                                                                                                                      'the '
                                                                                                                                      'legend.',
                                                                                                                       'type': 'string'},
                                                                                                             'values': {'description': 'Column '
                                                                                                                                       'values '
                                                                                                                                       'in '
                                                                                                                                       'this '
                                                                                                                                       'stratum, '
                                                                                                                                       'copied '
                                                                                                                                       'EXACTLY '
                                                                                                                                       'as '
                                                                                                                                       'they '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'the '
                                                                                                                                       'data, '
                                                                                                                                       'including '
                                                                                                                                       'case. '
                                                                                                                                       'A '
                                                                                                                                       'value '
                                                                                                                                       'may '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'only '
                                                                                                                                       'one '
                                                                                                                                       'group.',
                                                                                                                        'items': {'type': 'string'},
                                                                                                                        'type': 'array'}},
                                                                                              'required': ['label',
                                                                                                           'values'],
                                                                                              'type': 'object'},
                                                                                    'type': 'array'},
                                                                         'other': {'description': 'Nominal only. Label '
                                                                                                  'for values no group '
                                                                                                  'claims; null to '
                                                                                                  'leave them out of '
                                                                                                  'the chart entirely. '
                                                                                                  'Defaults to '
                                                                                                  "'Other'.",
                                                                                   'type': ['string', 'null']},
                                                                         'type': {'description': "'nominal' to combine "
                                                                                                 'named values, '
                                                                                                 "'quantitative' to "
                                                                                                 'cut a number at '
                                                                                                 'thresholds. Must '
                                                                                                 'match the stratifier '
                                                                                                 "column's type.",
                                                                                  'enum': ['nominal', 'quantitative'],
                                                                                  'type': 'string'}},
                                                          'required': ['type'],
                                                          'type': 'object'},
                                             'time_horizon': {'description': 'OPTIONAL — leave it out. How many years '
                                                                             'of follow-up the survival curve shows; '
                                                                             'omitted, it is 5 years. Set it ONLY when '
                                                                             'the request names a different span of '
                                                                             "TIME ('10-year survival', 'the first 2 "
                                                                             "years'), or 'full' when it explicitly "
                                                                             "asks for the whole follow-up TIME ('all "
                                                                             "follow-up', 'as far as the data goes'). "
                                                                             "Words about which patients or data ('all "
                                                                             "data', 'the full data', 'the whole "
                                                                             "cohort', 'all patients') are not a time "
                                                                             'span: leave it out for them.',
                                                              'enum': ['1', '2', '3', '5', '10', 'full'],
                                                              'type': 'string'},
                                             'value1': {'description': 'The event type that STARTS the clock (e.g. '
                                                                       "'Initial CNS Tumor', 'diagnosis'), from the "
                                                                       'event-type column. A literal data VALUE to '
                                                                       'match (not a column name) — one of the values '
                                                                       'actually present in the relevant column, '
                                                                       'copied exactly, including case and spacing.',
                                                        'type': 'string'},
                                             'value2': {'description': 'The event types that END the clock, from the '
                                                                       'event-type column: the death value alone for '
                                                                       'overall survival; progression, recurrence, '
                                                                       'second malignancy and death for event-free '
                                                                       'survival. Never the start event. One or more '
                                                                       'literal data VALUES (not column names); a row '
                                                                       'holding ANY of them matches. Each copied '
                                                                       'exactly from the relevant column, including '
                                                                       'case and spacing.',
                                                        'items': {'description': 'A literal data VALUE to match (not a '
                                                                                 'column name) — one of the values '
                                                                                 'actually present in the relevant '
                                                                                 'column, copied exactly, including '
                                                                                 'case and spacing.',
                                                                  'type': 'string'},
                                                        'minItems': 1,
                                                        'type': 'array'},
                                             'value3': {'description': 'The status value meaning the subject had NO '
                                                                       'end event when last seen, so is censored (e.g. '
                                                                       "'alive', 'event-free'), from the status "
                                                                       'column. Never the death value. A literal data '
                                                                       'VALUE to match (not a column name) — one of '
                                                                       'the values actually present in the relevant '
                                                                       'column, copied exactly, including case and '
                                                                       'spacing.',
                                                        'type': 'string'}},
                              'required': ['entity1',
                                           'entity2',
                                           'entity1_field1',
                                           'entity1_field2',
                                           'entity1_field3',
                                           'entity1_field4',
                                           'entity2_field1',
                                           'entity2_field2',
                                           'entity2_field3',
                                           'value1',
                                           'value2',
                                           'value3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Survival curves split by a field in a RELATED table, from an event log — one row '
                              'per event, with a subject id, an event-type column and a numeric time column. Joins the '
                              "event log to a second entity on the relationship between them, derives each subject's "
                              'elapsed time between a start and one or more end event types, and plots one curve per '
                              'value of the related field. Both tables must name the subject-id column they share, '
                              'which is what the join runs on. Use this when the attribute to split by does not live '
                              'on the event log itself — a treatment protocol, an enrolling site, a cohort assignment '
                              'recorded elsewhere. A subject with several related records joins a group for each, so '
                              'the cohorts OVERLAP and the groups do not add up to the whole. The clock stops at the '
                              'earliest listed end event: death alone for overall survival; progression, recurrence, '
                              'relapse, second malignancy and death for event-free survival.',
               'name': 'vis_057_line_survival_related',
               'parameters': {'additionalProperties': False,
                              'properties': {'confidence_band': {'description': 'OPTIONAL — leave it out. The 95% '
                                                                                'confidence band is always shown '
                                                                                'unless the user explicitly asks to '
                                                                                "hide it ('without confidence "
                                                                                "intervals', 'no CI band'). Set 'hide' "
                                                                                'ONLY for such a request; never hide '
                                                                                'it on your own judgement, e.g. '
                                                                                'because the chart looks busy or the '
                                                                                'groups are small.',
                                                                 'enum': ['show', 'hide'],
                                                                 'type': 'string'},
                                             'endpoint': {'description': 'OPTIONAL. Names the survival endpoint in the '
                                                                         'chart title, and must match the events that '
                                                                         'end the curve (for a cube, what its time and '
                                                                         'status dimensions describe): '
                                                                         "'overall_survival' when death alone ends the "
                                                                         "curve; 'progression_free_survival' for "
                                                                         "progression or death; 'event_free_survival' "
                                                                         'for progression, recurrence, relapse, a '
                                                                         'second malignancy or death. Omit it when the '
                                                                         'end events are none of these; the title then '
                                                                         "just says 'Survival'.",
                                                          'enum': ['overall_survival',
                                                                   'event_free_survival',
                                                                   'progression_free_survival'],
                                                          'type': 'string'},
                                             'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity1_field2': {'description': 'nominal field — the column whose '
                                                                               'values value1, value2 name.',
                                                                'type': 'string'},
                                             'entity1_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'},
                                             'entity2_field': {'description': 'nominal field, encodes color.',
                                                               'type': 'string'},
                                             'entity2_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity3': {'description': 'An additional data entity (table) to join '
                                                                        'with (entity3). MAY be the same table as '
                                                                        'another entity here, when one table carries '
                                                                        'both roles.',
                                                         'type': 'string'},
                                             'entity3_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity3_field2': {'description': 'nominal field — the column whose '
                                                                               'values value3 name.',
                                                                'type': 'string'},
                                             'entity3_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'estimator': {'description': 'OPTIONAL — leave it out. The curve is '
                                                                          'always Kaplan-Meier, the standard '
                                                                          'estimator, unless the user explicitly asks '
                                                                          "for a different one. Set 'basic' (events so "
                                                                          'far divided by the whole group) ONLY when '
                                                                          'the request itself asks for a crude, naive '
                                                                          'or cumulative-proportion curve; never '
                                                                          'choose it on your own judgement of the '
                                                                          'data.',
                                                           'enum': ['kaplan_meier', 'basic'],
                                                           'type': 'string'},
                                             'grouping': {'description': "OPTIONAL. Combine the stratifier's values "
                                                                         'into a few named strata. Omit it entirely '
                                                                         'for one stratum per distinct value, which is '
                                                                         'usually what you want. Supply it when the '
                                                                         'request compares GROUPS of values rather '
                                                                         "than every value ('white versus all other "
                                                                         "races'), or splits a number at a threshold "
                                                                         "('over 65'). At most 10 strata.",
                                                          'properties': {'cuts': {'description': 'Quantitative only. '
                                                                                                 'Ascending '
                                                                                                 'thresholds; N cuts '
                                                                                                 'make N+1 buckets, '
                                                                                                 'each half-open on '
                                                                                                 'the right — a cut at '
                                                                                                 '65 puts 65 in the '
                                                                                                 'upper bucket.',
                                                                                  'items': {'type': 'number'},
                                                                                  'type': 'array'},
                                                                         'groups': {'description': 'Nominal only. One '
                                                                                                   'entry per stratum. '
                                                                                                   'Values not listed '
                                                                                                   'in any group fall '
                                                                                                   "into 'other'.",
                                                                                    'items': {'properties': {'label': {'description': 'What '
                                                                                                                                      'this '
                                                                                                                                      'stratum '
                                                                                                                                      'is '
                                                                                                                                      'called '
                                                                                                                                      'in '
                                                                                                                                      'the '
                                                                                                                                      'legend.',
                                                                                                                       'type': 'string'},
                                                                                                             'values': {'description': 'Column '
                                                                                                                                       'values '
                                                                                                                                       'in '
                                                                                                                                       'this '
                                                                                                                                       'stratum, '
                                                                                                                                       'copied '
                                                                                                                                       'EXACTLY '
                                                                                                                                       'as '
                                                                                                                                       'they '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'the '
                                                                                                                                       'data, '
                                                                                                                                       'including '
                                                                                                                                       'case. '
                                                                                                                                       'A '
                                                                                                                                       'value '
                                                                                                                                       'may '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'only '
                                                                                                                                       'one '
                                                                                                                                       'group.',
                                                                                                                        'items': {'type': 'string'},
                                                                                                                        'type': 'array'}},
                                                                                              'required': ['label',
                                                                                                           'values'],
                                                                                              'type': 'object'},
                                                                                    'type': 'array'},
                                                                         'other': {'description': 'Nominal only. Label '
                                                                                                  'for values no group '
                                                                                                  'claims; null to '
                                                                                                  'leave them out of '
                                                                                                  'the chart entirely. '
                                                                                                  'Defaults to '
                                                                                                  "'Other'.",
                                                                                   'type': ['string', 'null']},
                                                                         'type': {'description': "'nominal' to combine "
                                                                                                 'named values, '
                                                                                                 "'quantitative' to "
                                                                                                 'cut a number at '
                                                                                                 'thresholds. Must '
                                                                                                 'match the stratifier '
                                                                                                 "column's type.",
                                                                                  'enum': ['nominal', 'quantitative'],
                                                                                  'type': 'string'}},
                                                          'required': ['type'],
                                                          'type': 'object'},
                                             'time_horizon': {'description': 'OPTIONAL — leave it out. How many years '
                                                                             'of follow-up the survival curve shows; '
                                                                             'omitted, it is 5 years. Set it ONLY when '
                                                                             'the request names a different span of '
                                                                             "TIME ('10-year survival', 'the first 2 "
                                                                             "years'), or 'full' when it explicitly "
                                                                             "asks for the whole follow-up TIME ('all "
                                                                             "follow-up', 'as far as the data goes'). "
                                                                             "Words about which patients or data ('all "
                                                                             "data', 'the full data', 'the whole "
                                                                             "cohort', 'all patients') are not a time "
                                                                             'span: leave it out for them.',
                                                              'enum': ['1', '2', '3', '5', '10', 'full'],
                                                              'type': 'string'},
                                             'value1': {'description': 'The event type that STARTS the clock (e.g. '
                                                                       "'Initial CNS Tumor', 'diagnosis'), from the "
                                                                       'event-type column. A literal data VALUE to '
                                                                       'match (not a column name) — one of the values '
                                                                       'actually present in the relevant column, '
                                                                       'copied exactly, including case and spacing.',
                                                        'type': 'string'},
                                             'value2': {'description': 'The event types that END the clock, from the '
                                                                       'event-type column: the death value alone for '
                                                                       'overall survival; progression, recurrence, '
                                                                       'second malignancy and death for event-free '
                                                                       'survival. Never the start event. One or more '
                                                                       'literal data VALUES (not column names); a row '
                                                                       'holding ANY of them matches. Each copied '
                                                                       'exactly from the relevant column, including '
                                                                       'case and spacing.',
                                                        'items': {'description': 'A literal data VALUE to match (not a '
                                                                                 'column name) — one of the values '
                                                                                 'actually present in the relevant '
                                                                                 'column, copied exactly, including '
                                                                                 'case and spacing.',
                                                                  'type': 'string'},
                                                        'minItems': 1,
                                                        'type': 'array'},
                                             'value3': {'description': 'The status value meaning the subject had NO '
                                                                       'end event when last seen, so is censored (e.g. '
                                                                       "'alive', 'event-free'), from the status "
                                                                       'column. Never the death value. A literal data '
                                                                       'VALUE to match (not a column name) — one of '
                                                                       'the values actually present in the relevant '
                                                                       'column, copied exactly, including case and '
                                                                       'spacing.',
                                                        'type': 'string'}},
                              'required': ['entity1',
                                           'entity2',
                                           'entity3',
                                           'entity1_field1',
                                           'entity1_field2',
                                           'entity1_field3',
                                           'entity2_field1',
                                           'entity2_field',
                                           'entity3_field1',
                                           'entity3_field2',
                                           'entity3_field3',
                                           'value1',
                                           'value2',
                                           'value3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Survival curves split by a NUMERIC field in a related table, cut into buckets at '
                              "thresholds — 'under 65 versus 65 and over', tertiles of a lab value. Takes an event log "
                              '(one row per event, with a subject id, an event-type column and a numeric time column) '
                              'and a second table holding a per-subject number, joined on the subject-id column each '
                              'side names. Supply the cut points in `grouping`: this template REQUIRES one, because a '
                              'continuous column has no categories to draw a curve for. Ascending cut points, each '
                              'bucket half-open on the right, so a cut at 65 puts 65 in the upper bucket. Use it '
                              'whenever the attribute to split by is a number rather than a label. The clock stops at '
                              'the earliest listed end event: death alone for overall survival; progression, '
                              'recurrence, relapse, second malignancy and death for event-free survival.',
               'name': 'vis_058_line_survival_related_numeric',
               'parameters': {'additionalProperties': False,
                              'properties': {'confidence_band': {'description': 'OPTIONAL — leave it out. The 95% '
                                                                                'confidence band is always shown '
                                                                                'unless the user explicitly asks to '
                                                                                "hide it ('without confidence "
                                                                                "intervals', 'no CI band'). Set 'hide' "
                                                                                'ONLY for such a request; never hide '
                                                                                'it on your own judgement, e.g. '
                                                                                'because the chart looks busy or the '
                                                                                'groups are small.',
                                                                 'enum': ['show', 'hide'],
                                                                 'type': 'string'},
                                             'endpoint': {'description': 'OPTIONAL. Names the survival endpoint in the '
                                                                         'chart title, and must match the events that '
                                                                         'end the curve (for a cube, what its time and '
                                                                         'status dimensions describe): '
                                                                         "'overall_survival' when death alone ends the "
                                                                         "curve; 'progression_free_survival' for "
                                                                         "progression or death; 'event_free_survival' "
                                                                         'for progression, recurrence, relapse, a '
                                                                         'second malignancy or death. Omit it when the '
                                                                         'end events are none of these; the title then '
                                                                         "just says 'Survival'.",
                                                          'enum': ['overall_survival',
                                                                   'event_free_survival',
                                                                   'progression_free_survival'],
                                                          'type': 'string'},
                                             'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity1_field2': {'description': 'nominal field — the column whose '
                                                                               'values value1, value2 name.',
                                                                'type': 'string'},
                                             'entity1_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'},
                                             'entity2_field': {'description': 'quantitative field, encodes color.',
                                                               'type': 'string'},
                                             'entity2_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity3': {'description': 'An additional data entity (table) to join '
                                                                        'with (entity3). MAY be the same table as '
                                                                        'another entity here, when one table carries '
                                                                        'both roles.',
                                                         'type': 'string'},
                                             'entity3_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity3_field2': {'description': 'nominal field — the column whose '
                                                                               'values value3 name.',
                                                                'type': 'string'},
                                             'entity3_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'estimator': {'description': 'OPTIONAL — leave it out. The curve is '
                                                                          'always Kaplan-Meier, the standard '
                                                                          'estimator, unless the user explicitly asks '
                                                                          "for a different one. Set 'basic' (events so "
                                                                          'far divided by the whole group) ONLY when '
                                                                          'the request itself asks for a crude, naive '
                                                                          'or cumulative-proportion curve; never '
                                                                          'choose it on your own judgement of the '
                                                                          'data.',
                                                           'enum': ['kaplan_meier', 'basic'],
                                                           'type': 'string'},
                                             'grouping': {'description': "OPTIONAL. Combine the stratifier's values "
                                                                         'into a few named strata. Omit it entirely '
                                                                         'for one stratum per distinct value, which is '
                                                                         'usually what you want. Supply it when the '
                                                                         'request compares GROUPS of values rather '
                                                                         "than every value ('white versus all other "
                                                                         "races'), or splits a number at a threshold "
                                                                         "('over 65'). At most 10 strata.",
                                                          'properties': {'cuts': {'description': 'Quantitative only. '
                                                                                                 'Ascending '
                                                                                                 'thresholds; N cuts '
                                                                                                 'make N+1 buckets, '
                                                                                                 'each half-open on '
                                                                                                 'the right — a cut at '
                                                                                                 '65 puts 65 in the '
                                                                                                 'upper bucket.',
                                                                                  'items': {'type': 'number'},
                                                                                  'type': 'array'},
                                                                         'groups': {'description': 'Nominal only. One '
                                                                                                   'entry per stratum. '
                                                                                                   'Values not listed '
                                                                                                   'in any group fall '
                                                                                                   "into 'other'.",
                                                                                    'items': {'properties': {'label': {'description': 'What '
                                                                                                                                      'this '
                                                                                                                                      'stratum '
                                                                                                                                      'is '
                                                                                                                                      'called '
                                                                                                                                      'in '
                                                                                                                                      'the '
                                                                                                                                      'legend.',
                                                                                                                       'type': 'string'},
                                                                                                             'values': {'description': 'Column '
                                                                                                                                       'values '
                                                                                                                                       'in '
                                                                                                                                       'this '
                                                                                                                                       'stratum, '
                                                                                                                                       'copied '
                                                                                                                                       'EXACTLY '
                                                                                                                                       'as '
                                                                                                                                       'they '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'the '
                                                                                                                                       'data, '
                                                                                                                                       'including '
                                                                                                                                       'case. '
                                                                                                                                       'A '
                                                                                                                                       'value '
                                                                                                                                       'may '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'only '
                                                                                                                                       'one '
                                                                                                                                       'group.',
                                                                                                                        'items': {'type': 'string'},
                                                                                                                        'type': 'array'}},
                                                                                              'required': ['label',
                                                                                                           'values'],
                                                                                              'type': 'object'},
                                                                                    'type': 'array'},
                                                                         'other': {'description': 'Nominal only. Label '
                                                                                                  'for values no group '
                                                                                                  'claims; null to '
                                                                                                  'leave them out of '
                                                                                                  'the chart entirely. '
                                                                                                  'Defaults to '
                                                                                                  "'Other'.",
                                                                                   'type': ['string', 'null']},
                                                                         'type': {'description': "'nominal' to combine "
                                                                                                 'named values, '
                                                                                                 "'quantitative' to "
                                                                                                 'cut a number at '
                                                                                                 'thresholds. Must '
                                                                                                 'match the stratifier '
                                                                                                 "column's type.",
                                                                                  'enum': ['nominal', 'quantitative'],
                                                                                  'type': 'string'}},
                                                          'required': ['type'],
                                                          'type': 'object'},
                                             'time_horizon': {'description': 'OPTIONAL — leave it out. How many years '
                                                                             'of follow-up the survival curve shows; '
                                                                             'omitted, it is 5 years. Set it ONLY when '
                                                                             'the request names a different span of '
                                                                             "TIME ('10-year survival', 'the first 2 "
                                                                             "years'), or 'full' when it explicitly "
                                                                             "asks for the whole follow-up TIME ('all "
                                                                             "follow-up', 'as far as the data goes'). "
                                                                             "Words about which patients or data ('all "
                                                                             "data', 'the full data', 'the whole "
                                                                             "cohort', 'all patients') are not a time "
                                                                             'span: leave it out for them.',
                                                              'enum': ['1', '2', '3', '5', '10', 'full'],
                                                              'type': 'string'},
                                             'value1': {'description': 'The event type that STARTS the clock (e.g. '
                                                                       "'Initial CNS Tumor', 'diagnosis'), from the "
                                                                       'event-type column. A literal data VALUE to '
                                                                       'match (not a column name) — one of the values '
                                                                       'actually present in the relevant column, '
                                                                       'copied exactly, including case and spacing.',
                                                        'type': 'string'},
                                             'value2': {'description': 'The event types that END the clock, from the '
                                                                       'event-type column: the death value alone for '
                                                                       'overall survival; progression, recurrence, '
                                                                       'second malignancy and death for event-free '
                                                                       'survival. Never the start event. One or more '
                                                                       'literal data VALUES (not column names); a row '
                                                                       'holding ANY of them matches. Each copied '
                                                                       'exactly from the relevant column, including '
                                                                       'case and spacing.',
                                                        'items': {'description': 'A literal data VALUE to match (not a '
                                                                                 'column name) — one of the values '
                                                                                 'actually present in the relevant '
                                                                                 'column, copied exactly, including '
                                                                                 'case and spacing.',
                                                                  'type': 'string'},
                                                        'minItems': 1,
                                                        'type': 'array'},
                                             'value3': {'description': 'The status value meaning the subject had NO '
                                                                       'end event when last seen, so is censored (e.g. '
                                                                       "'alive', 'event-free'), from the status "
                                                                       'column. Never the death value. A literal data '
                                                                       'VALUE to match (not a column name) — one of '
                                                                       'the values actually present in the relevant '
                                                                       'column, copied exactly, including case and '
                                                                       'spacing.',
                                                        'type': 'string'}},
                              'required': ['entity1',
                                           'entity2',
                                           'entity3',
                                           'entity1_field1',
                                           'entity1_field2',
                                           'entity1_field3',
                                           'entity2_field1',
                                           'entity2_field',
                                           'entity3_field1',
                                           'entity3_field2',
                                           'entity3_field3',
                                           'value1',
                                           'value2',
                                           'value3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Survival curves split by each value of a multi-value (delimited) field in a '
                              'RELATED table, from an event log — one row per event, with a subject id, an event-type '
                              'column and a numeric time column. Joins the event log to a second entity on the '
                              "subject-id column each side names, expands that entity's semicolon-delimited column so "
                              "a record listing several values counts toward each, derives every subject's elapsed "
                              'time between a start and one or more end event types, and plots one curve per value. '
                              'Use this when the attribute to split by lives in another table AND that column holds a '
                              'set rather than a single value — the agents making up a chemotherapy regimen, the sites '
                              'a course of radiation covered. The cohorts OVERLAP: a subject joins a group for every '
                              'value listed on any of its related records, so the groups do not add up to the whole. '
                              'The clock stops at the earliest listed end event: death alone for overall survival; '
                              'progression, recurrence, relapse, second malignancy and death for event-free survival.',
               'name': 'vis_059_line_survival_related_multivalue',
               'parameters': {'additionalProperties': False,
                              'properties': {'confidence_band': {'description': 'OPTIONAL — leave it out. The 95% '
                                                                                'confidence band is always shown '
                                                                                'unless the user explicitly asks to '
                                                                                "hide it ('without confidence "
                                                                                "intervals', 'no CI band'). Set 'hide' "
                                                                                'ONLY for such a request; never hide '
                                                                                'it on your own judgement, e.g. '
                                                                                'because the chart looks busy or the '
                                                                                'groups are small.',
                                                                 'enum': ['show', 'hide'],
                                                                 'type': 'string'},
                                             'endpoint': {'description': 'OPTIONAL. Names the survival endpoint in the '
                                                                         'chart title, and must match the events that '
                                                                         'end the curve (for a cube, what its time and '
                                                                         'status dimensions describe): '
                                                                         "'overall_survival' when death alone ends the "
                                                                         "curve; 'progression_free_survival' for "
                                                                         "progression or death; 'event_free_survival' "
                                                                         'for progression, recurrence, relapse, a '
                                                                         'second malignancy or death. Omit it when the '
                                                                         'end events are none of these; the title then '
                                                                         "just says 'Survival'.",
                                                          'enum': ['overall_survival',
                                                                   'event_free_survival',
                                                                   'progression_free_survival'],
                                                          'type': 'string'},
                                             'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity1_field2': {'description': 'nominal field — the column whose '
                                                                               'values value1, value2 name.',
                                                                'type': 'string'},
                                             'entity1_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'},
                                             'entity2_field': {'description': 'nominal field, encodes color.',
                                                               'type': 'string'},
                                             'entity2_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity3': {'description': 'An additional data entity (table) to join '
                                                                        'with (entity3). MAY be the same table as '
                                                                        'another entity here, when one table carries '
                                                                        'both roles.',
                                                         'type': 'string'},
                                             'entity3_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity3_field2': {'description': 'nominal field — the column whose '
                                                                               'values value3 name.',
                                                                'type': 'string'},
                                             'entity3_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'estimator': {'description': 'OPTIONAL — leave it out. The curve is '
                                                                          'always Kaplan-Meier, the standard '
                                                                          'estimator, unless the user explicitly asks '
                                                                          "for a different one. Set 'basic' (events so "
                                                                          'far divided by the whole group) ONLY when '
                                                                          'the request itself asks for a crude, naive '
                                                                          'or cumulative-proportion curve; never '
                                                                          'choose it on your own judgement of the '
                                                                          'data.',
                                                           'enum': ['kaplan_meier', 'basic'],
                                                           'type': 'string'},
                                             'grouping': {'description': "OPTIONAL. Combine the stratifier's values "
                                                                         'into a few named strata. Omit it entirely '
                                                                         'for one stratum per distinct value, which is '
                                                                         'usually what you want. Supply it when the '
                                                                         'request compares GROUPS of values rather '
                                                                         "than every value ('white versus all other "
                                                                         "races'), or splits a number at a threshold "
                                                                         "('over 65'). At most 10 strata.",
                                                          'properties': {'cuts': {'description': 'Quantitative only. '
                                                                                                 'Ascending '
                                                                                                 'thresholds; N cuts '
                                                                                                 'make N+1 buckets, '
                                                                                                 'each half-open on '
                                                                                                 'the right — a cut at '
                                                                                                 '65 puts 65 in the '
                                                                                                 'upper bucket.',
                                                                                  'items': {'type': 'number'},
                                                                                  'type': 'array'},
                                                                         'groups': {'description': 'Nominal only. One '
                                                                                                   'entry per stratum. '
                                                                                                   'Values not listed '
                                                                                                   'in any group fall '
                                                                                                   "into 'other'.",
                                                                                    'items': {'properties': {'label': {'description': 'What '
                                                                                                                                      'this '
                                                                                                                                      'stratum '
                                                                                                                                      'is '
                                                                                                                                      'called '
                                                                                                                                      'in '
                                                                                                                                      'the '
                                                                                                                                      'legend.',
                                                                                                                       'type': 'string'},
                                                                                                             'values': {'description': 'Column '
                                                                                                                                       'values '
                                                                                                                                       'in '
                                                                                                                                       'this '
                                                                                                                                       'stratum, '
                                                                                                                                       'copied '
                                                                                                                                       'EXACTLY '
                                                                                                                                       'as '
                                                                                                                                       'they '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'the '
                                                                                                                                       'data, '
                                                                                                                                       'including '
                                                                                                                                       'case. '
                                                                                                                                       'A '
                                                                                                                                       'value '
                                                                                                                                       'may '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'only '
                                                                                                                                       'one '
                                                                                                                                       'group.',
                                                                                                                        'items': {'type': 'string'},
                                                                                                                        'type': 'array'}},
                                                                                              'required': ['label',
                                                                                                           'values'],
                                                                                              'type': 'object'},
                                                                                    'type': 'array'},
                                                                         'other': {'description': 'Nominal only. Label '
                                                                                                  'for values no group '
                                                                                                  'claims; null to '
                                                                                                  'leave them out of '
                                                                                                  'the chart entirely. '
                                                                                                  'Defaults to '
                                                                                                  "'Other'.",
                                                                                   'type': ['string', 'null']},
                                                                         'type': {'description': "'nominal' to combine "
                                                                                                 'named values, '
                                                                                                 "'quantitative' to "
                                                                                                 'cut a number at '
                                                                                                 'thresholds. Must '
                                                                                                 'match the stratifier '
                                                                                                 "column's type.",
                                                                                  'enum': ['nominal', 'quantitative'],
                                                                                  'type': 'string'}},
                                                          'required': ['type'],
                                                          'type': 'object'},
                                             'time_horizon': {'description': 'OPTIONAL — leave it out. How many years '
                                                                             'of follow-up the survival curve shows; '
                                                                             'omitted, it is 5 years. Set it ONLY when '
                                                                             'the request names a different span of '
                                                                             "TIME ('10-year survival', 'the first 2 "
                                                                             "years'), or 'full' when it explicitly "
                                                                             "asks for the whole follow-up TIME ('all "
                                                                             "follow-up', 'as far as the data goes'). "
                                                                             "Words about which patients or data ('all "
                                                                             "data', 'the full data', 'the whole "
                                                                             "cohort', 'all patients') are not a time "
                                                                             'span: leave it out for them.',
                                                              'enum': ['1', '2', '3', '5', '10', 'full'],
                                                              'type': 'string'},
                                             'value1': {'description': 'The event type that STARTS the clock (e.g. '
                                                                       "'Initial CNS Tumor', 'diagnosis'), from the "
                                                                       'event-type column. A literal data VALUE to '
                                                                       'match (not a column name) — one of the values '
                                                                       'actually present in the relevant column, '
                                                                       'copied exactly, including case and spacing.',
                                                        'type': 'string'},
                                             'value2': {'description': 'The event types that END the clock, from the '
                                                                       'event-type column: the death value alone for '
                                                                       'overall survival; progression, recurrence, '
                                                                       'second malignancy and death for event-free '
                                                                       'survival. Never the start event. One or more '
                                                                       'literal data VALUES (not column names); a row '
                                                                       'holding ANY of them matches. Each copied '
                                                                       'exactly from the relevant column, including '
                                                                       'case and spacing.',
                                                        'items': {'description': 'A literal data VALUE to match (not a '
                                                                                 'column name) — one of the values '
                                                                                 'actually present in the relevant '
                                                                                 'column, copied exactly, including '
                                                                                 'case and spacing.',
                                                                  'type': 'string'},
                                                        'minItems': 1,
                                                        'type': 'array'},
                                             'value3': {'description': 'The status value meaning the subject had NO '
                                                                       'end event when last seen, so is censored (e.g. '
                                                                       "'alive', 'event-free'), from the status "
                                                                       'column. Never the death value. A literal data '
                                                                       'VALUE to match (not a column name) — one of '
                                                                       'the values actually present in the relevant '
                                                                       'column, copied exactly, including case and '
                                                                       'spacing.',
                                                        'type': 'string'}},
                              'required': ['entity1',
                                           'entity2',
                                           'entity3',
                                           'entity1_field1',
                                           'entity1_field2',
                                           'entity1_field3',
                                           'entity2_field1',
                                           'entity2_field',
                                           'entity3_field1',
                                           'entity3_field2',
                                           'entity3_field3',
                                           'value1',
                                           'value2',
                                           'value3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Survival curves split by whether a subject EVER appears in a related table with '
                              "one of a named set of values — 'ever received methotrexate', 'ever enrolled on protocol "
                              "X' — against everyone else. Use this when the related table holds one row per subject "
                              "per value (a patient's list of drugs, sites, diagnoses), so a subject has SEVERAL "
                              'values rather than one. Supply the values in `grouping`: this template REQUIRES one, '
                              'and the values it names are the question. Prefer this over the presence template, which '
                              'asks only whether the subject is in the table at all (for a drug table that is '
                              "'received any treatment'), and over the related-field template, which draws one curve "
                              'per value and lets a subject appear in several. The clock stops at the earliest listed '
                              'end event: death alone for overall survival; progression, recurrence, relapse, second '
                              'malignancy and death for event-free survival.',
               'name': 'vis_060_line_survival_ever_matching',
               'parameters': {'additionalProperties': False,
                              'properties': {'confidence_band': {'description': 'OPTIONAL — leave it out. The 95% '
                                                                                'confidence band is always shown '
                                                                                'unless the user explicitly asks to '
                                                                                "hide it ('without confidence "
                                                                                "intervals', 'no CI band'). Set 'hide' "
                                                                                'ONLY for such a request; never hide '
                                                                                'it on your own judgement, e.g. '
                                                                                'because the chart looks busy or the '
                                                                                'groups are small.',
                                                                 'enum': ['show', 'hide'],
                                                                 'type': 'string'},
                                             'endpoint': {'description': 'OPTIONAL. Names the survival endpoint in the '
                                                                         'chart title, and must match the events that '
                                                                         'end the curve (for a cube, what its time and '
                                                                         'status dimensions describe): '
                                                                         "'overall_survival' when death alone ends the "
                                                                         "curve; 'progression_free_survival' for "
                                                                         "progression or death; 'event_free_survival' "
                                                                         'for progression, recurrence, relapse, a '
                                                                         'second malignancy or death. Omit it when the '
                                                                         'end events are none of these; the title then '
                                                                         "just says 'Survival'.",
                                                          'enum': ['overall_survival',
                                                                   'event_free_survival',
                                                                   'progression_free_survival'],
                                                          'type': 'string'},
                                             'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity1_field2': {'description': 'nominal field — the column whose '
                                                                               'values value1, value2 name.',
                                                                'type': 'string'},
                                             'entity1_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'},
                                             'entity2_field': {'description': 'nominal field, encodes color.',
                                                               'type': 'string'},
                                             'entity2_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity3': {'description': 'An additional data entity (table) to join '
                                                                        'with (entity3). MAY be the same table as '
                                                                        'another entity here, when one table carries '
                                                                        'both roles.',
                                                         'type': 'string'},
                                             'entity3_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity3_field2': {'description': 'nominal field — the column whose '
                                                                               'values value3 name.',
                                                                'type': 'string'},
                                             'entity3_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'estimator': {'description': 'OPTIONAL — leave it out. The curve is '
                                                                          'always Kaplan-Meier, the standard '
                                                                          'estimator, unless the user explicitly asks '
                                                                          "for a different one. Set 'basic' (events so "
                                                                          'far divided by the whole group) ONLY when '
                                                                          'the request itself asks for a crude, naive '
                                                                          'or cumulative-proportion curve; never '
                                                                          'choose it on your own judgement of the '
                                                                          'data.',
                                                           'enum': ['kaplan_meier', 'basic'],
                                                           'type': 'string'},
                                             'grouping': {'description': "OPTIONAL. Combine the stratifier's values "
                                                                         'into a few named strata. Omit it entirely '
                                                                         'for one stratum per distinct value, which is '
                                                                         'usually what you want. Supply it when the '
                                                                         'request compares GROUPS of values rather '
                                                                         "than every value ('white versus all other "
                                                                         "races'), or splits a number at a threshold "
                                                                         "('over 65'). At most 10 strata.",
                                                          'properties': {'cuts': {'description': 'Quantitative only. '
                                                                                                 'Ascending '
                                                                                                 'thresholds; N cuts '
                                                                                                 'make N+1 buckets, '
                                                                                                 'each half-open on '
                                                                                                 'the right — a cut at '
                                                                                                 '65 puts 65 in the '
                                                                                                 'upper bucket.',
                                                                                  'items': {'type': 'number'},
                                                                                  'type': 'array'},
                                                                         'groups': {'description': 'Nominal only. One '
                                                                                                   'entry per stratum. '
                                                                                                   'Values not listed '
                                                                                                   'in any group fall '
                                                                                                   "into 'other'.",
                                                                                    'items': {'properties': {'label': {'description': 'What '
                                                                                                                                      'this '
                                                                                                                                      'stratum '
                                                                                                                                      'is '
                                                                                                                                      'called '
                                                                                                                                      'in '
                                                                                                                                      'the '
                                                                                                                                      'legend.',
                                                                                                                       'type': 'string'},
                                                                                                             'values': {'description': 'Column '
                                                                                                                                       'values '
                                                                                                                                       'in '
                                                                                                                                       'this '
                                                                                                                                       'stratum, '
                                                                                                                                       'copied '
                                                                                                                                       'EXACTLY '
                                                                                                                                       'as '
                                                                                                                                       'they '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'the '
                                                                                                                                       'data, '
                                                                                                                                       'including '
                                                                                                                                       'case. '
                                                                                                                                       'A '
                                                                                                                                       'value '
                                                                                                                                       'may '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'only '
                                                                                                                                       'one '
                                                                                                                                       'group.',
                                                                                                                        'items': {'type': 'string'},
                                                                                                                        'type': 'array'}},
                                                                                              'required': ['label',
                                                                                                           'values'],
                                                                                              'type': 'object'},
                                                                                    'type': 'array'},
                                                                         'other': {'description': 'Nominal only. Label '
                                                                                                  'for values no group '
                                                                                                  'claims; null to '
                                                                                                  'leave them out of '
                                                                                                  'the chart entirely. '
                                                                                                  'Defaults to '
                                                                                                  "'Other'.",
                                                                                   'type': ['string', 'null']},
                                                                         'type': {'description': "'nominal' to combine "
                                                                                                 'named values, '
                                                                                                 "'quantitative' to "
                                                                                                 'cut a number at '
                                                                                                 'thresholds. Must '
                                                                                                 'match the stratifier '
                                                                                                 "column's type.",
                                                                                  'enum': ['nominal', 'quantitative'],
                                                                                  'type': 'string'}},
                                                          'required': ['type'],
                                                          'type': 'object'},
                                             'time_horizon': {'description': 'OPTIONAL — leave it out. How many years '
                                                                             'of follow-up the survival curve shows; '
                                                                             'omitted, it is 5 years. Set it ONLY when '
                                                                             'the request names a different span of '
                                                                             "TIME ('10-year survival', 'the first 2 "
                                                                             "years'), or 'full' when it explicitly "
                                                                             "asks for the whole follow-up TIME ('all "
                                                                             "follow-up', 'as far as the data goes'). "
                                                                             "Words about which patients or data ('all "
                                                                             "data', 'the full data', 'the whole "
                                                                             "cohort', 'all patients') are not a time "
                                                                             'span: leave it out for them.',
                                                              'enum': ['1', '2', '3', '5', '10', 'full'],
                                                              'type': 'string'},
                                             'value1': {'description': 'The event type that STARTS the clock (e.g. '
                                                                       "'Initial CNS Tumor', 'diagnosis'), from the "
                                                                       'event-type column. A literal data VALUE to '
                                                                       'match (not a column name) — one of the values '
                                                                       'actually present in the relevant column, '
                                                                       'copied exactly, including case and spacing.',
                                                        'type': 'string'},
                                             'value2': {'description': 'The event types that END the clock, from the '
                                                                       'event-type column: the death value alone for '
                                                                       'overall survival; progression, recurrence, '
                                                                       'second malignancy and death for event-free '
                                                                       'survival. Never the start event. One or more '
                                                                       'literal data VALUES (not column names); a row '
                                                                       'holding ANY of them matches. Each copied '
                                                                       'exactly from the relevant column, including '
                                                                       'case and spacing.',
                                                        'items': {'description': 'A literal data VALUE to match (not a '
                                                                                 'column name) — one of the values '
                                                                                 'actually present in the relevant '
                                                                                 'column, copied exactly, including '
                                                                                 'case and spacing.',
                                                                  'type': 'string'},
                                                        'minItems': 1,
                                                        'type': 'array'},
                                             'value3': {'description': 'The status value meaning the subject had NO '
                                                                       'end event when last seen, so is censored (e.g. '
                                                                       "'alive', 'event-free'), from the status "
                                                                       'column. Never the death value. A literal data '
                                                                       'VALUE to match (not a column name) — one of '
                                                                       'the values actually present in the relevant '
                                                                       'column, copied exactly, including case and '
                                                                       'spacing.',
                                                        'type': 'string'}},
                              'required': ['entity1',
                                           'entity2',
                                           'entity3',
                                           'entity1_field1',
                                           'entity1_field2',
                                           'entity1_field3',
                                           'entity2_field',
                                           'entity2_field1',
                                           'entity3_field1',
                                           'entity3_field2',
                                           'entity3_field3',
                                           'value1',
                                           'value2',
                                           'value3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Survival curves split by PRESENCE OR ABSENCE of the subject in a second table, '
                              'from an event log — one row per event, with a subject id, an event-type column and a '
                              "numeric time column. Answers 'did this subject receive/undergo/enrol in the thing that "
                              "table records' — radiation, surgery, a protocol — where the fact is the existence of a "
                              'row, not the value of any column. No field from the second table is named or plotted; '
                              'only the shared subject-id column on each side. Exactly two curves, and they PARTITION '
                              'the cohort: every subject is in one or the other, so the two groups add back to the '
                              'whole and reconcile with the unstratified curve. The clock stops at the earliest listed '
                              'end event: death alone for overall survival; progression, recurrence, relapse, second '
                              'malignancy and death for event-free survival. Design: Use this, not the related-field '
                              'variant, when the question is whether a subject has any record in a table rather than '
                              'which value it holds.',
               'name': 'vis_061_line_survival_presence',
               'parameters': {'additionalProperties': False,
                              'properties': {'confidence_band': {'description': 'OPTIONAL — leave it out. The 95% '
                                                                                'confidence band is always shown '
                                                                                'unless the user explicitly asks to '
                                                                                "hide it ('without confidence "
                                                                                "intervals', 'no CI band'). Set 'hide' "
                                                                                'ONLY for such a request; never hide '
                                                                                'it on your own judgement, e.g. '
                                                                                'because the chart looks busy or the '
                                                                                'groups are small.',
                                                                 'enum': ['show', 'hide'],
                                                                 'type': 'string'},
                                             'endpoint': {'description': 'OPTIONAL. Names the survival endpoint in the '
                                                                         'chart title, and must match the events that '
                                                                         'end the curve (for a cube, what its time and '
                                                                         'status dimensions describe): '
                                                                         "'overall_survival' when death alone ends the "
                                                                         "curve; 'progression_free_survival' for "
                                                                         "progression or death; 'event_free_survival' "
                                                                         'for progression, recurrence, relapse, a '
                                                                         'second malignancy or death. Omit it when the '
                                                                         'end events are none of these; the title then '
                                                                         "just says 'Survival'.",
                                                          'enum': ['overall_survival',
                                                                   'event_free_survival',
                                                                   'progression_free_survival'],
                                                          'type': 'string'},
                                             'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity1_field2': {'description': 'nominal field — the column whose '
                                                                               'values value1, value2 name.',
                                                                'type': 'string'},
                                             'entity1_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'},
                                             'entity2_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity3': {'description': 'An additional data entity (table) to join '
                                                                        'with (entity3). MAY be the same table as '
                                                                        'another entity here, when one table carries '
                                                                        'both roles.',
                                                         'type': 'string'},
                                             'entity3_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity3_field2': {'description': 'nominal field — the column whose '
                                                                               'values value3 name.',
                                                                'type': 'string'},
                                             'entity3_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'estimator': {'description': 'OPTIONAL — leave it out. The curve is '
                                                                          'always Kaplan-Meier, the standard '
                                                                          'estimator, unless the user explicitly asks '
                                                                          "for a different one. Set 'basic' (events so "
                                                                          'far divided by the whole group) ONLY when '
                                                                          'the request itself asks for a crude, naive '
                                                                          'or cumulative-proportion curve; never '
                                                                          'choose it on your own judgement of the '
                                                                          'data.',
                                                           'enum': ['kaplan_meier', 'basic'],
                                                           'type': 'string'},
                                             'time_horizon': {'description': 'OPTIONAL — leave it out. How many years '
                                                                             'of follow-up the survival curve shows; '
                                                                             'omitted, it is 5 years. Set it ONLY when '
                                                                             'the request names a different span of '
                                                                             "TIME ('10-year survival', 'the first 2 "
                                                                             "years'), or 'full' when it explicitly "
                                                                             "asks for the whole follow-up TIME ('all "
                                                                             "follow-up', 'as far as the data goes'). "
                                                                             "Words about which patients or data ('all "
                                                                             "data', 'the full data', 'the whole "
                                                                             "cohort', 'all patients') are not a time "
                                                                             'span: leave it out for them.',
                                                              'enum': ['1', '2', '3', '5', '10', 'full'],
                                                              'type': 'string'},
                                             'value1': {'description': 'The event type that STARTS the clock (e.g. '
                                                                       "'Initial CNS Tumor', 'diagnosis'), from the "
                                                                       'event-type column. A literal data VALUE to '
                                                                       'match (not a column name) — one of the values '
                                                                       'actually present in the relevant column, '
                                                                       'copied exactly, including case and spacing.',
                                                        'type': 'string'},
                                             'value2': {'description': 'The event types that END the clock, from the '
                                                                       'event-type column: the death value alone for '
                                                                       'overall survival; progression, recurrence, '
                                                                       'second malignancy and death for event-free '
                                                                       'survival. Never the start event. One or more '
                                                                       'literal data VALUES (not column names); a row '
                                                                       'holding ANY of them matches. Each copied '
                                                                       'exactly from the relevant column, including '
                                                                       'case and spacing.',
                                                        'items': {'description': 'A literal data VALUE to match (not a '
                                                                                 'column name) — one of the values '
                                                                                 'actually present in the relevant '
                                                                                 'column, copied exactly, including '
                                                                                 'case and spacing.',
                                                                  'type': 'string'},
                                                        'minItems': 1,
                                                        'type': 'array'},
                                             'value3': {'description': 'The status value meaning the subject had NO '
                                                                       'end event when last seen, so is censored (e.g. '
                                                                       "'alive', 'event-free'), from the status "
                                                                       'column. Never the death value. A literal data '
                                                                       'VALUE to match (not a column name) — one of '
                                                                       'the values actually present in the relevant '
                                                                       'column, copied exactly, including case and '
                                                                       'spacing.',
                                                        'type': 'string'}},
                              'required': ['entity1',
                                           'entity2',
                                           'entity3',
                                           'entity1_field1',
                                           'entity1_field2',
                                           'entity1_field3',
                                           'entity2_field1',
                                           'entity3_field1',
                                           'entity3_field2',
                                           'entity3_field3',
                                           'value1',
                                           'value2',
                                           'value3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Survival curves for the 2x2 CROSS of presence in two other tables, from an event '
                              'log — one row per event, with a subject id, an event-type column and a numeric time '
                              'column. Produces up to four curves — second table only, third table only, both, neither '
                              '— for questions about combinations of treatments or procedures recorded in separate '
                              'tables. No field from either extra table is named or plotted; only the shared '
                              'subject-id column on each side. The four groups PARTITION the cohort: every subject '
                              'falls in exactly one cell, so they add back to the whole. Use the single-table presence '
                              'variant when only one table is in question — four curves for a two-way question is '
                              'harder to read for no gain. The clock stops at the earliest listed end event: death '
                              'alone for overall survival; progression, recurrence, relapse, second malignancy and '
                              'death for event-free survival.',
               'name': 'vis_062_line_survival_presence_2x2',
               'parameters': {'additionalProperties': False,
                              'properties': {'confidence_band': {'description': 'OPTIONAL — leave it out. The 95% '
                                                                                'confidence band is always shown '
                                                                                'unless the user explicitly asks to '
                                                                                "hide it ('without confidence "
                                                                                "intervals', 'no CI band'). Set 'hide' "
                                                                                'ONLY for such a request; never hide '
                                                                                'it on your own judgement, e.g. '
                                                                                'because the chart looks busy or the '
                                                                                'groups are small.',
                                                                 'enum': ['show', 'hide'],
                                                                 'type': 'string'},
                                             'endpoint': {'description': 'OPTIONAL. Names the survival endpoint in the '
                                                                         'chart title, and must match the events that '
                                                                         'end the curve (for a cube, what its time and '
                                                                         'status dimensions describe): '
                                                                         "'overall_survival' when death alone ends the "
                                                                         "curve; 'progression_free_survival' for "
                                                                         "progression or death; 'event_free_survival' "
                                                                         'for progression, recurrence, relapse, a '
                                                                         'second malignancy or death. Omit it when the '
                                                                         'end events are none of these; the title then '
                                                                         "just says 'Survival'.",
                                                          'enum': ['overall_survival',
                                                                   'event_free_survival',
                                                                   'progression_free_survival'],
                                                          'type': 'string'},
                                             'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity1_field2': {'description': 'nominal field — the column whose '
                                                                               'values value1, value2 name.',
                                                                'type': 'string'},
                                             'entity1_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'},
                                             'entity2_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity3': {'description': 'An additional data entity (table) to join '
                                                                        'with (entity3).',
                                                         'type': 'string'},
                                             'entity3_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity4': {'description': 'An additional data entity (table) to join '
                                                                        'with (entity4). MAY be the same table as '
                                                                        'another entity here, when one table carries '
                                                                        'both roles.',
                                                         'type': 'string'},
                                             'entity4_field1': {'description': 'nominal field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity4_field2': {'description': 'nominal field — the column whose '
                                                                               'values value3 name.',
                                                                'type': 'string'},
                                             'entity4_field3': {'description': 'quantitative field.', 'type': 'string'},
                                             'estimator': {'description': 'OPTIONAL — leave it out. The curve is '
                                                                          'always Kaplan-Meier, the standard '
                                                                          'estimator, unless the user explicitly asks '
                                                                          "for a different one. Set 'basic' (events so "
                                                                          'far divided by the whole group) ONLY when '
                                                                          'the request itself asks for a crude, naive '
                                                                          'or cumulative-proportion curve; never '
                                                                          'choose it on your own judgement of the '
                                                                          'data.',
                                                           'enum': ['kaplan_meier', 'basic'],
                                                           'type': 'string'},
                                             'time_horizon': {'description': 'OPTIONAL — leave it out. How many years '
                                                                             'of follow-up the survival curve shows; '
                                                                             'omitted, it is 5 years. Set it ONLY when '
                                                                             'the request names a different span of '
                                                                             "TIME ('10-year survival', 'the first 2 "
                                                                             "years'), or 'full' when it explicitly "
                                                                             "asks for the whole follow-up TIME ('all "
                                                                             "follow-up', 'as far as the data goes'). "
                                                                             "Words about which patients or data ('all "
                                                                             "data', 'the full data', 'the whole "
                                                                             "cohort', 'all patients') are not a time "
                                                                             'span: leave it out for them.',
                                                              'enum': ['1', '2', '3', '5', '10', 'full'],
                                                              'type': 'string'},
                                             'value1': {'description': 'The event type that STARTS the clock (e.g. '
                                                                       "'Initial CNS Tumor', 'diagnosis'), from the "
                                                                       'event-type column. A literal data VALUE to '
                                                                       'match (not a column name) — one of the values '
                                                                       'actually present in the relevant column, '
                                                                       'copied exactly, including case and spacing.',
                                                        'type': 'string'},
                                             'value2': {'description': 'The event types that END the clock, from the '
                                                                       'event-type column: the death value alone for '
                                                                       'overall survival; progression, recurrence, '
                                                                       'second malignancy and death for event-free '
                                                                       'survival. Never the start event. One or more '
                                                                       'literal data VALUES (not column names); a row '
                                                                       'holding ANY of them matches. Each copied '
                                                                       'exactly from the relevant column, including '
                                                                       'case and spacing.',
                                                        'items': {'description': 'A literal data VALUE to match (not a '
                                                                                 'column name) — one of the values '
                                                                                 'actually present in the relevant '
                                                                                 'column, copied exactly, including '
                                                                                 'case and spacing.',
                                                                  'type': 'string'},
                                                        'minItems': 1,
                                                        'type': 'array'},
                                             'value3': {'description': 'The status value meaning the subject had NO '
                                                                       'end event when last seen, so is censored (e.g. '
                                                                       "'alive', 'event-free'), from the status "
                                                                       'column. Never the death value. A literal data '
                                                                       'VALUE to match (not a column name) — one of '
                                                                       'the values actually present in the relevant '
                                                                       'column, copied exactly, including case and '
                                                                       'spacing.',
                                                        'type': 'string'}},
                              'required': ['entity1',
                                           'entity2',
                                           'entity3',
                                           'entity4',
                                           'entity1_field1',
                                           'entity1_field2',
                                           'entity1_field3',
                                           'entity2_field1',
                                           'entity3_field1',
                                           'entity4_field1',
                                           'entity4_field2',
                                           'entity4_field3',
                                           'value1',
                                           'value2',
                                           'value3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Survival curve from a pre-aggregated CUBE: one step per time point, falling as '
                              'events accumulate. Needs two dimensions — a QUANTITATIVE elapsed-time dimension and a '
                              'status dimension whose values say whether the subject had the event or was still '
                              'event-free when last seen — plus the two status values themselves: value1 the one '
                              "meaning the event happened, value2 the one meaning censored. Counts the cube's measure "
                              'rather than reconstructing subjects, so it needs no event log. Censored time points '
                              'carry a tick on the curve. Design: Reads the cube marginal by filtering to rows where '
                              'the chosen dimension(s) are present and every other dimension is empty; the measure is '
                              'mapped directly with no re-aggregation. The marginal filter is expanded from the '
                              "per-request schema's dimension list, so this template works for any cube. The marginal "
                              'broken out here is time x status, so each subject is counted exactly once and the cells '
                              'add up to the cohort. The elapsed-time dimension must be quantitative.',
               'name': 'vis_063_line_survival_cube',
               'parameters': {'additionalProperties': False,
                              'properties': {'confidence_band': {'description': 'OPTIONAL — leave it out. The 95% '
                                                                                'confidence band is always shown '
                                                                                'unless the user explicitly asks to '
                                                                                "hide it ('without confidence "
                                                                                "intervals', 'no CI band'). Set 'hide' "
                                                                                'ONLY for such a request; never hide '
                                                                                'it on your own judgement, e.g. '
                                                                                'because the chart looks busy or the '
                                                                                'groups are small.',
                                                                 'enum': ['show', 'hide'],
                                                                 'type': 'string'},
                                             'dimension1': {'description': 'cube quantitative dimension, encodes '
                                                                           'x-axis.',
                                                            'type': 'string'},
                                             'dimension2': {'description': 'cube nominal dimension — the column whose '
                                                                           'values value1, value2 name.',
                                                            'type': 'string'},
                                             'endpoint': {'description': 'OPTIONAL. Names the survival endpoint in the '
                                                                         'chart title, and must match the events that '
                                                                         'end the curve (for a cube, what its time and '
                                                                         'status dimensions describe): '
                                                                         "'overall_survival' when death alone ends the "
                                                                         "curve; 'progression_free_survival' for "
                                                                         "progression or death; 'event_free_survival' "
                                                                         'for progression, recurrence, relapse, a '
                                                                         'second malignancy or death. Omit it when the '
                                                                         'end events are none of these; the title then '
                                                                         "just says 'Survival'.",
                                                          'enum': ['overall_survival',
                                                                   'event_free_survival',
                                                                   'progression_free_survival'],
                                                          'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'estimator': {'description': 'OPTIONAL — leave it out. The curve is '
                                                                          'always Kaplan-Meier, the standard '
                                                                          'estimator, unless the user explicitly asks '
                                                                          "for a different one. Set 'basic' (events so "
                                                                          'far divided by the whole group) ONLY when '
                                                                          'the request itself asks for a crude, naive '
                                                                          'or cumulative-proportion curve; never '
                                                                          'choose it on your own judgement of the '
                                                                          'data.',
                                                           'enum': ['kaplan_meier', 'basic'],
                                                           'type': 'string'},
                                             'time_horizon': {'description': 'OPTIONAL — leave it out. How many years '
                                                                             'of follow-up the survival curve shows; '
                                                                             'omitted, it is 5 years. Set it ONLY when '
                                                                             'the request names a different span of '
                                                                             "TIME ('10-year survival', 'the first 2 "
                                                                             "years'), or 'full' when it explicitly "
                                                                             "asks for the whole follow-up TIME ('all "
                                                                             "follow-up', 'as far as the data goes'). "
                                                                             "Words about which patients or data ('all "
                                                                             "data', 'the full data', 'the whole "
                                                                             "cohort', 'all patients') are not a time "
                                                                             'span: leave it out for them.',
                                                              'enum': ['1', '2', '3', '5', '10', 'full'],
                                                              'type': 'string'},
                                             'value1': {'description': 'The status value meaning the EVENT HAPPENED '
                                                                       "(e.g. 'event', 'deceased', 'dead') — counted "
                                                                       'as an event. A literal data VALUE to match '
                                                                       '(not a column name) — one of the values '
                                                                       'actually present in the relevant column, '
                                                                       'copied exactly, including case and spacing.',
                                                        'type': 'string'},
                                             'value2': {'description': 'The status value meaning the subject was '
                                                                       'CENSORED: still alive or event-free when last '
                                                                       "seen (e.g. 'event-free', 'alive', 'censored'). "
                                                                       'A literal data VALUE to match (not a column '
                                                                       'name) — one of the values actually present in '
                                                                       'the relevant column, copied exactly, including '
                                                                       'case and spacing.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension1', 'dimension2', 'value1', 'value2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[line] Survival curves from a pre-aggregated CUBE, one per value of a third dimension — '
                              'or, with a `grouping`, one per named group of its values (e.g. one protocol against all '
                              'the others), or per band of a numeric dimension. Needs a QUANTITATIVE elapsed-time '
                              'dimension, a status dimension saying whether the subject had the event, the stratifying '
                              'dimension, and the two status values: value1 the one meaning the event happened, value2 '
                              'the one meaning censored. Each subject is counted once within its own stratum, so the '
                              "curves PARTITION the cohort and their sizes add back to the marginal's total. Censored "
                              'time points carry a tick on their own curve. Design: Reads the cube marginal by '
                              'filtering to rows where the chosen dimension(s) are present and every other dimension '
                              'is empty; the measure is mapped directly with no re-aggregation. The marginal filter is '
                              "expanded from the per-request schema's dimension list, so this template works for any "
                              'cube.',
               'name': 'vis_064_line_survival_cube_stratified',
               'parameters': {'additionalProperties': False,
                              'properties': {'confidence_band': {'description': 'OPTIONAL — leave it out. The 95% '
                                                                                'confidence band is always shown '
                                                                                'unless the user explicitly asks to '
                                                                                "hide it ('without confidence "
                                                                                "intervals', 'no CI band'). Set 'hide' "
                                                                                'ONLY for such a request; never hide '
                                                                                'it on your own judgement, e.g. '
                                                                                'because the chart looks busy or the '
                                                                                'groups are small.',
                                                                 'enum': ['show', 'hide'],
                                                                 'type': 'string'},
                                             'dimension1': {'description': 'cube quantitative dimension, encodes '
                                                                           'x-axis.',
                                                            'type': 'string'},
                                             'dimension2': {'description': 'cube nominal dimension — the column whose '
                                                                           'values value1, value2 name.',
                                                            'type': 'string'},
                                             'dimension3': {'description': 'cube nominal dimension, encodes color.',
                                                            'type': 'string'},
                                             'endpoint': {'description': 'OPTIONAL. Names the survival endpoint in the '
                                                                         'chart title, and must match the events that '
                                                                         'end the curve (for a cube, what its time and '
                                                                         'status dimensions describe): '
                                                                         "'overall_survival' when death alone ends the "
                                                                         "curve; 'progression_free_survival' for "
                                                                         "progression or death; 'event_free_survival' "
                                                                         'for progression, recurrence, relapse, a '
                                                                         'second malignancy or death. Omit it when the '
                                                                         'end events are none of these; the title then '
                                                                         "just says 'Survival'.",
                                                          'enum': ['overall_survival',
                                                                   'event_free_survival',
                                                                   'progression_free_survival'],
                                                          'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'estimator': {'description': 'OPTIONAL — leave it out. The curve is '
                                                                          'always Kaplan-Meier, the standard '
                                                                          'estimator, unless the user explicitly asks '
                                                                          "for a different one. Set 'basic' (events so "
                                                                          'far divided by the whole group) ONLY when '
                                                                          'the request itself asks for a crude, naive '
                                                                          'or cumulative-proportion curve; never '
                                                                          'choose it on your own judgement of the '
                                                                          'data.',
                                                           'enum': ['kaplan_meier', 'basic'],
                                                           'type': 'string'},
                                             'grouping': {'description': "OPTIONAL. Combine the stratifier's values "
                                                                         'into a few named strata. Omit it entirely '
                                                                         'for one stratum per distinct value, which is '
                                                                         'usually what you want. Supply it when the '
                                                                         'request compares GROUPS of values rather '
                                                                         "than every value ('white versus all other "
                                                                         "races'), or splits a number at a threshold "
                                                                         "('over 65'). At most 10 strata.",
                                                          'properties': {'cuts': {'description': 'Quantitative only. '
                                                                                                 'Ascending '
                                                                                                 'thresholds; N cuts '
                                                                                                 'make N+1 buckets, '
                                                                                                 'each half-open on '
                                                                                                 'the right — a cut at '
                                                                                                 '65 puts 65 in the '
                                                                                                 'upper bucket.',
                                                                                  'items': {'type': 'number'},
                                                                                  'type': 'array'},
                                                                         'groups': {'description': 'Nominal only. One '
                                                                                                   'entry per stratum. '
                                                                                                   'Values not listed '
                                                                                                   'in any group fall '
                                                                                                   "into 'other'.",
                                                                                    'items': {'properties': {'label': {'description': 'What '
                                                                                                                                      'this '
                                                                                                                                      'stratum '
                                                                                                                                      'is '
                                                                                                                                      'called '
                                                                                                                                      'in '
                                                                                                                                      'the '
                                                                                                                                      'legend.',
                                                                                                                       'type': 'string'},
                                                                                                             'values': {'description': 'Column '
                                                                                                                                       'values '
                                                                                                                                       'in '
                                                                                                                                       'this '
                                                                                                                                       'stratum, '
                                                                                                                                       'copied '
                                                                                                                                       'EXACTLY '
                                                                                                                                       'as '
                                                                                                                                       'they '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'the '
                                                                                                                                       'data, '
                                                                                                                                       'including '
                                                                                                                                       'case. '
                                                                                                                                       'A '
                                                                                                                                       'value '
                                                                                                                                       'may '
                                                                                                                                       'appear '
                                                                                                                                       'in '
                                                                                                                                       'only '
                                                                                                                                       'one '
                                                                                                                                       'group.',
                                                                                                                        'items': {'type': 'string'},
                                                                                                                        'type': 'array'}},
                                                                                              'required': ['label',
                                                                                                           'values'],
                                                                                              'type': 'object'},
                                                                                    'type': 'array'},
                                                                         'other': {'description': 'Nominal only. Label '
                                                                                                  'for values no group '
                                                                                                  'claims; null to '
                                                                                                  'leave them out of '
                                                                                                  'the chart entirely. '
                                                                                                  'Defaults to '
                                                                                                  "'Other'.",
                                                                                   'type': ['string', 'null']},
                                                                         'type': {'description': "'nominal' to combine "
                                                                                                 'named values, '
                                                                                                 "'quantitative' to "
                                                                                                 'cut a number at '
                                                                                                 'thresholds. Must '
                                                                                                 'match the stratifier '
                                                                                                 "column's type.",
                                                                                  'enum': ['nominal', 'quantitative'],
                                                                                  'type': 'string'}},
                                                          'required': ['type'],
                                                          'type': 'object'},
                                             'time_horizon': {'description': 'OPTIONAL — leave it out. How many years '
                                                                             'of follow-up the survival curve shows; '
                                                                             'omitted, it is 5 years. Set it ONLY when '
                                                                             'the request names a different span of '
                                                                             "TIME ('10-year survival', 'the first 2 "
                                                                             "years'), or 'full' when it explicitly "
                                                                             "asks for the whole follow-up TIME ('all "
                                                                             "follow-up', 'as far as the data goes'). "
                                                                             "Words about which patients or data ('all "
                                                                             "data', 'the full data', 'the whole "
                                                                             "cohort', 'all patients') are not a time "
                                                                             'span: leave it out for them.',
                                                              'enum': ['1', '2', '3', '5', '10', 'full'],
                                                              'type': 'string'},
                                             'value1': {'description': 'The status value meaning the EVENT HAPPENED '
                                                                       "(e.g. 'event', 'deceased', 'dead') — counted "
                                                                       'as an event. A literal data VALUE to match '
                                                                       '(not a column name) — one of the values '
                                                                       'actually present in the relevant column, '
                                                                       'copied exactly, including case and spacing.',
                                                        'type': 'string'},
                                             'value2': {'description': 'The status value meaning the subject was '
                                                                       'CENSORED: still alive or event-free when last '
                                                                       "seen (e.g. 'event-free', 'alive', 'censored'). "
                                                                       'A literal data VALUE to match (not a column '
                                                                       'name) — one of the values actually present in '
                                                                       'the relevant column, copied exactly, including '
                                                                       'case and spacing.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension1', 'dimension2', 'dimension3', 'value1', 'value2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[heatmap] Displays the count of entities for each combination of two nominal fields as '
                              'a heatmap with labeled cells. Design: Rect marks with quantitative color encoding show '
                              'density. Overlaid text marks display exact counts. Text color adapts based on cell '
                              'intensity for readability. The field with more unique values is preferably placed on '
                              'the y-axis, where longer labels remain readable. Tasks: Identify clusters or patterns '
                              'in the co-occurrence of two fields; compare counts across combinations; find '
                              'correlations. Query patterns: Are there any clusters with respect to <E> counts of '
                              '<F1:n> and <F2:n>?; Make a heatmap of <E> <F1:n> and <F2:n>.',
               'name': 'vis_065_heatmap_count',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'nominal field, encodes y-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes x-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[heatmap] Joins two related entities and displays the number of distinct entity2 '
                              'records for each combination of a nominal field on entity1 and a nominal field on '
                              'entity2, as a heatmap with labeled cells. Use when the two fields live in different '
                              'tables. Bind entity2 to the table whose records are being counted and entity1 to the '
                              'related table holding the other field, whichever of the two references the other: '
                              'patients by protocol counts patients (entity2) with protocol from a therapy table '
                              '(entity1); files by species counts files (entity2) with species from a subject table '
                              '(entity1). Design: Joining repeats a parent record once per related row, so the '
                              'template first reduces <E1> to one row per (join key, <E1.F1>) and only then joins and '
                              'counts: a cell is the number of DISTINCT <E2> records, never the number of related '
                              'rows, whether <E2> is the parent or the child of the relationship. Tasks: Compare how a '
                              'status on one table is distributed across categories recorded in a related table; find '
                              'combinations that…',
               'name': 'vis_066_heatmap_count_join',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'nominal field, encodes y-axis.',
                                                                'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'},
                                             'entity2_field2': {'description': 'nominal field, encodes x-axis.',
                                                                'type': 'string'}},
                              'required': ['entity1', 'entity2', 'entity1_field1', 'entity2_field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[heatmap] Displays the average of a quantitative field for each combination of two '
                              'nominal fields as a heatmap. Design: Uses three fields: a quantitative measure '
                              'aggregated by average, and two nominal axes. Color encodes the aggregate value. The '
                              'field with more unique values is preferably placed on the y-axis for better label '
                              'readability. Tasks: Identify patterns in the average value across two categorical '
                              'dimensions; find combinations with extreme values. Query patterns: What is the average '
                              '<F1:q> for each <F2:n> and <F3:n>?',
               'name': 'vis_067_heatmap_avg',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes color.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes y-axis.',
                                                        'type': 'string'},
                                             'field3': {'description': 'nominal field, encodes x-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2', 'field3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[heatmap] Shows the pre-aggregated cube measure for each combination of two nominal '
                              'dimensions as a labeled heatmap. Design: Reads the cube marginal by filtering to rows '
                              'where the chosen dimension(s) are present and every other dimension is empty; the '
                              'measure is mapped directly with no re-aggregation. The marginal filter is expanded from '
                              "the per-request schema's dimension list, so this template works for any cube. The "
                              'measure maps to cell color with overlaid contrast-aware value labels. Prefer the '
                              'dimension with more categories on the y-axis. Tasks: Identify clusters or patterns '
                              'across two dimensions; compare values across combinations. Query patterns: Are there '
                              'clusters in the measure across two dimensions?; Make a heatmap across two categorical '
                              'dimensions.',
               'name': 'vis_068_heatmap_basic',
               'parameters': {'additionalProperties': False,
                              'properties': {'dimension1': {'description': 'cube nominal dimension, encodes x-axis.',
                                                            'type': 'string'},
                                             'dimension2': {'description': 'cube nominal dimension, encodes y-axis.',
                                                            'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension1', 'dimension2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[grouped_scatter] Plots two quantitative fields as a scatterplot with points colored by '
                              'a nominal field to reveal group-level clusters. Design: Adds color encoding to a '
                              'standard scatterplot to separate groups visually. Limited to fewer than 8 color '
                              'categories for perceptual clarity. Tasks: Identify clusters that separate by group; '
                              'assess whether the relationship between two quantitative fields differs across groups. '
                              'Query patterns: Are there clusters of <E> <F1:q> and <F2:q> values across different '
                              '<F3:n> groups?',
               'name': 'vis_069_grouped_scatter_by_color',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes x-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'quantitative field, encodes y-axis.',
                                                        'type': 'string'},
                                             'field3': {'description': 'nominal field, encodes color.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2', 'field3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[histogram] Shows the distribution of a quantitative field as a histogram with '
                              'automatically computed bins. Design: Uses binby to create equal-width bins. Rect marks '
                              'span from bin start to bin end on x, with count on y. Tasks: Characterize the shape of '
                              'a distribution; identify modes, skewness, and gaps. Query patterns: What is the '
                              'distribution of <F:q>?; Make a histogram of <F:q>?',
               'name': 'vis_070_histogram_distribution',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'quantitative field.', 'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[histogram] Shows the distribution of a quantitative field as a histogram whose bars '
                              'are stacked by a nominal field, e.g. how many records fall in each time range, split by '
                              'category. Design: Same equal-width bins as the plain histogram; binby then groupby adds '
                              'the category to the bin keys. The renderer stacks bars that span x..x2 and carry a '
                              'colour. Tasks: Compare how a distribution is composed across groups; see which group '
                              'dominates each range. Query patterns: What is the distribution of <F1:q> for each '
                              '<F2:n>?; Make a histogram of <F1:q>, stacked by <F2:n>.; How many <E> are there over '
                              '<F1:q>, broken down by <F2:n>?',
               'name': 'vis_071_histogram_histogram_stacked',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field.', 'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes color.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[area] Shows the distribution of a quantitative field as a smooth density curve (KDE) '
                              'rendered as an area chart. Design: Kernel density estimation produces a smooth curve. '
                              'Area mark fills below the density line. Used for moderate cardinality (50-250) where a '
                              'smooth estimate is more informative than binning. Tasks: Characterize the shape of a '
                              'distribution; identify modes and overall density patterns. Query patterns: What is the '
                              'distribution of <F:q>?',
               'name': 'vis_072_area_density',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'quantitative field, encodes x-axis.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[dot] Shows the distribution of a quantitative field as individual points along a '
                              'single axis. Design: Point marks on a single quantitative x-axis. Best for small '
                              'datasets (50 or fewer values) where individual observations are meaningful and '
                              'overplotting is minimal. Tasks: Characterize the distribution; identify individual '
                              'values, clusters, and outliers. Query patterns: What is the distribution of <F:q>?',
               'name': 'vis_073_dot_distribution',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'quantitative field, encodes x-axis.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[grouped_area] Compares the distribution of a quantitative field across categories '
                              'using overlapping density curves (KDE) with area and line marks. Design: Per-group KDE '
                              'with semi-transparent area fills and line outlines. Color encodes group identity. '
                              'Limited to fewer than 4 groups to avoid excessive overlap. Opacity set to 0.25 for '
                              'layering. Tasks: Compare distribution shapes across groups; identify shifts in central '
                              'tendency or spread. Query patterns: Is the distribution of <F1:q> similar for each '
                              '<F2:n>?',
               'name': 'vis_074_grouped_area_density',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes x-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes color.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[grouped_dot] Compares the distribution of a quantitative field across categories using '
                              'dot strips, with one row per category. Design: Points plotted on a quantitative x-axis '
                              'with nominal y-axis for group separation. Color reinforces group identity. Best for '
                              'small datasets (50 or fewer values per group). Tasks: Compare distributions across '
                              'groups; identify clusters and outliers within each group. Query patterns: Is the '
                              'distribution of <F1:q> similar for each <F2:n>?',
               'name': 'vis_075_grouped_dot_distribution',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'quantitative field, encodes x-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes y-axis, color.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Analyzes data completeness by counting and computing the percentage of records '
                              'with non-null values in a specified field. Design: Derives total count before '
                              'filtering, then computes valid count and percentage. Percentage bar with 50% reference '
                              'line provides visual context for data completeness. Tasks: Assess data completeness for '
                              'a field; determine how many records have valid values and what proportion. Query '
                              'patterns: How many <E> records have a non-null <F:q|o|n>?; What percentage of <E> '
                              'records have a non-null <F:q|o|n>?',
               'name': 'vis_076_table_count_null_nonnull',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'nominal field, encodes text label, x-axis, '
                                                                      'y-axis.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[table] Analyzes data quality by counting and computing the percentage of records with '
                              'null values in a specified field. Design: Derives null count as total minus valid '
                              'count. Percentage bar shows the null proportion with a 50% reference line. Tasks: '
                              'Assess data quality; determine how many records are missing a value and what '
                              'proportion. Query patterns: How many <E> records have a null <F:q|o|n>?; What '
                              'percentage of <E> records have a null <F:q|o|n>?',
               'name': 'vis_077_table_count_null',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'nominal field, encodes text label, x-axis, '
                                                                      'y-axis.',
                                                       'type': 'string'}},
                              'required': ['entity', 'field'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Shows the pre-aggregated cube measure by two nominal dimensions as a '
                              'horizontal stacked bar chart. Design: Reads the cube marginal by filtering to rows '
                              'where the chosen dimension(s) are present and every other dimension is empty; the '
                              'measure is mapped directly with no re-aggregation. The marginal filter is expanded from '
                              "the per-request schema's dimension list, so this template works for any cube. "
                              'Horizontal stacked layout for more than 4 primary categories or long labels (protocol '
                              'arms, site names), which a vertical axis would rotate or truncate. Color encodes the '
                              'sub-group; prefer the dimension with fewer categories for color. Tasks: Compare group '
                              'compositions across categories; identify dominant sub-groups. Query patterns: How many '
                              'are there by <dimension1> and <dimension2>?; Make a horizontal stacked bar chart across '
                              'two categorical dimensions.',
               'name': 'vis_078_stacked_bar_horiz_stacked',
               'parameters': {'additionalProperties': False,
                              'properties': {'dimension1': {'description': 'cube nominal dimension, encodes y-axis.',
                                                            'type': 'string'},
                                             'dimension2': {'description': 'cube nominal dimension, encodes color.',
                                                            'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension1', 'dimension2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Shows the pre-aggregated cube measure by two nominal dimensions as a '
                              'grouped (side-by-side) horizontal bar chart. Design: Reads the cube marginal by '
                              'filtering to rows where the chosen dimension(s) are present and every other dimension '
                              'is empty; the measure is mapped directly with no re-aggregation. The marginal filter is '
                              "expanded from the per-request schema's dimension list, so this template works for any "
                              'cube. yOffset gives side-by-side grouping in horizontal orientation. Chosen when there '
                              'are more than 4 primary categories or long labels (protocol arms, site names). Tasks: '
                              'Directly compare sub-group values within and across categories. Query patterns: Make a '
                              'horizontal grouped (side-by-side) bar chart across two categorical dimensions.',
               'name': 'vis_079_stacked_bar_horiz_grouped',
               'parameters': {'additionalProperties': False,
                              'properties': {'dimension1': {'description': 'cube nominal dimension, encodes y-axis.',
                                                            'type': 'string'},
                                             'dimension2': {'description': 'cube nominal dimension, encodes y-axis '
                                                                           'sub-group, color.',
                                                            'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension1', 'dimension2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[stacked_bar] Shows the relative proportion of one nominal dimension within each '
                              'category of another as a horizontal normalized stacked bar chart. Design: First filters '
                              'to the two-dimension marginal (expanded from the schema), then sums the measure per '
                              'primary-dimension group and divides each cell by its group total to obtain proportions. '
                              'Horizontal layout for more than 4 primary categories or long labels (protocol arms, '
                              'site names). Color is preferably the dimension with fewer categories. Tasks: Compare '
                              'relative proportions across categories; identify dominant sub-groups. Query patterns: '
                              'What is the proportion of <dimension2> for each <dimension1>, as horizontal bars?',
               'name': 'vis_080_stacked_bar_proportion_horiz_stacked_normalized',
               'parameters': {'additionalProperties': False,
                              'properties': {'dimension1': {'description': 'cube nominal dimension, encodes y-axis — '
                                                                           'the JOIN KEY on this table: the column '
                                                                           'holding the shared record id (e.g. a '
                                                                           'subject or patient id). Both sides of a '
                                                                           'join must name columns holding the SAME '
                                                                           'identifiers, or nothing matches.',
                                                            'type': 'string'},
                                             'dimension2': {'description': 'cube nominal dimension, encodes color.',
                                                            'type': 'string'},
                                             'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'}},
                              'required': ['entity', 'dimension1', 'dimension2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[barchart] Counts entities whose nominal or text field contains a given piece of text '
                              '(ignoring case) against those whose field does not, as two bars. For a partial match '
                              "inside values, e.g. every location mentioning 'brain stem'; for whole values use a "
                              'filter or a plain count by the field. Design: Both sides are lower-cased, so the match '
                              "ignores case whatever the reader typed. A null field is 'does not contain', on both "
                              'executors. Tasks: Compare how many records mention a term against how many do not. '
                              'Query patterns: How many <E> have a <F:n> containing <V1>, compared to those that do '
                              "not?; Compare the count of <E> whose <F:n> includes vs doesn't include <V1>.",
               'name': 'vis_081_barchart_count_contains',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field': {'description': 'nominal field, encodes x-axis.',
                                                       'type': 'string'},
                                             'value1': {'description': "The text to look for INSIDE the field's values "
                                                                       '(a substring, matched ignoring case), not '
                                                                       'necessarily a whole value. A literal data '
                                                                       'VALUE to match (not a column name) — one of '
                                                                       'the values actually present in the relevant '
                                                                       'column, copied exactly, including case and '
                                                                       'spacing.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field', 'value1'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[heatmap] Heatmap counting entities for each category of a nominal field (rows) and '
                              'each INDIVIDUAL value of a multi-value field (columns), one table. Use when the columns '
                              'field is marked multi_value in the schema (cells list several values); for '
                              'single-valued fields use the plain count heatmap. Design: Unnest runs before the count, '
                              'so each value of the multi-value field is its own column and a record listing several '
                              'values counts once in each. Rect marks with quantitative colour show density; black '
                              'text on a white halo gives exact counts. Tasks: See which individual values co-occur '
                              'with which categories. Query patterns: Make a heatmap of <E> <F1:n> by individual '
                              '<F2:n>.; How many <E> are there for each <F1:n> and each individual value of <F2:n>?',
               'name': 'vis_082_heatmap_count_multivalue',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'nominal field, encodes y-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes x-axis.',
                                                        'type': 'string'}},
                              'required': ['entity', 'field1', 'field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[heatmap] Heatmap of distinct subjects for each category of a nominal field on entity2 '
                              '(rows) and each INDIVIDUAL value of a multi-value field on entity1 (columns), e.g. '
                              'chemotherapy agents by diagnosis. Entity1 holds the multi-value field (marked '
                              'multi_value in the schema); entity2 holds the row field; field1 on each is the subject '
                              'id both tables share. Works for sibling tables with no direct relationship. Design: '
                              'Both sides are reduced to one row per (subject, value) before the join, so a cell '
                              'counts distinct subjects, never joined rows. Unnest runs before the count, so each '
                              'value of the multi-value field is its own column and a record listing several values '
                              'counts once in each. Rect marks with quantitative colour show density; black text on a '
                              'white halo gives exact counts. Tasks: Compare which individual values are used across '
                              'the categories of another table. Query patterns: Make a heatmap of individual <E1.F2:n> '
                              'across <E2.F2:n>.; How many subjects received each individual <E1.F2:n>, for each '
                              '<E2.F2:n>?',
               'name': 'vis_083_heatmap_subjects_multivalue_join',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity1': {'description': 'The primary data entity (table).',
                                                         'type': 'string'},
                                             'entity1_field1': {'description': 'any type field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity1_field2': {'description': 'nominal field, encodes x-axis.',
                                                                'type': 'string'},
                                             'entity2': {'description': 'The secondary data entity (table) to join '
                                                                        'with.',
                                                         'type': 'string'},
                                             'entity2_field1': {'description': 'any type field — the JOIN KEY on this '
                                                                               'table: the column holding the shared '
                                                                               'record id (e.g. a subject or patient '
                                                                               'id). Both sides of a join must name '
                                                                               'columns holding the SAME identifiers, '
                                                                               'or nothing matches.',
                                                                'type': 'string'},
                                             'entity2_field2': {'description': 'nominal field, encodes y-axis.',
                                                                'type': 'string'}},
                              'required': ['entity1',
                                           'entity2',
                                           'entity1_field1',
                                           'entity1_field2',
                                           'entity2_field1',
                                           'entity2_field2'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': "[heatmap] Heatmap of two nominal fields where each cell is the percentage of the ROW's "
                              'distinct subjects (field1 category, y-axis) having that field2 value. field3 is the '
                              'subject id, e.g. a patient id; on a table with one row per subject, bind its row id, '
                              'and with no id column at all do not use this template. Use ONLY when the request asks '
                              'for percentages, shares or composition within each category, e.g. converting a '
                              "heatmap's rows to percentages; for unique counts use the distinct-subject count "
                              'heatmap. Design: Cells and row totals both count distinct subjects, each reduced on its '
                              'own and joined on the row field; summing the cells instead would count a subject with '
                              'two column values twice. Colour shows the exact share; the label rounds it to a whole '
                              "percent. Tasks: Compare the composition of each category's subjects regardless of its "
                              'size.',
               'name': 'vis_084_heatmap_row_percentage',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'nominal field, encodes y-axis, color — the '
                                                                       'JOIN KEY on this table: the column holding the '
                                                                       'shared record id (e.g. a subject or patient '
                                                                       'id). Both sides of a join must name columns '
                                                                       'holding the SAME identifiers, or nothing '
                                                                       'matches.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes x-axis.',
                                                        'type': 'string'},
                                             'field3': {'description': 'any type field.', 'type': 'string'}},
                              'required': ['entity', 'field1', 'field2', 'field3'],
                              'type': 'object'}},
  'type': 'function'},
 {'function': {'description': '[heatmap] Heatmap of the number of DISTINCT subjects for each combination of two '
                              'nominal fields on one table. field3 is the subject id, e.g. a patient id. Use for '
                              'unique patient or subject counts on a table with several rows per subject (an event '
                              'log); a plain count heatmap counts rows instead. Design: Reduced to one row per (row, '
                              'column, subject) before counting, so repeated rows of one subject count once per cell. '
                              'Tasks: Compare how many subjects fall into each pairing of two categories. Query '
                              'patterns: Make a heatmap of unique <F3> counts by <F1:n> and <F2:n>.; How many distinct '
                              'subjects are there for each <F1:n> and <F2:n>?',
               'name': 'vis_085_heatmap_count_subjects',
               'parameters': {'additionalProperties': False,
                              'properties': {'entity': {'description': 'The data entity (table) to visualize.',
                                                        'type': 'string'},
                                             'field1': {'description': 'nominal field, encodes y-axis.',
                                                        'type': 'string'},
                                             'field2': {'description': 'nominal field, encodes x-axis.',
                                                        'type': 'string'},
                                             'field3': {'description': 'any type field.', 'type': 'string'}},
                              'required': ['entity', 'field1', 'field2', 'field3'],
                              'type': 'object'}},
  'type': 'function'}]


# Dispatch: tool name -> (template_index, param_to_binding_map)
TOOL_DISPATCH = {'vis_000_barchart_count_vert_grouped': (0, {'entity': 'E', 'field': 'F'}),
 'vis_001_barchart_count_horiz_grouped': (1, {'entity': 'E', 'field': 'F'}),
 'vis_002_barchart_join_count_vert_grouped': (2, {'entity1': 'E1', 'entity2': 'E2', 'entity2_field': 'E2.F'}),
 'vis_003_barchart_join_count_horiz_grouped': (3, {'entity1': 'E1', 'entity2': 'E2', 'entity2_field': 'E2.F'}),
 'vis_004_barchart_horiz': (4, {'dimension': 'D', 'entity': 'E'}),
 'vis_005_barchart_basic': (5, {'dimension': 'D', 'entity': 'E'}),
 'vis_006_stacked_bar_join_count_vert_stacked_grouped': (6,
                                                         {'entity1': 'E1',
                                                          'entity1_field1': 'E1.F1',
                                                          'entity2': 'E2',
                                                          'entity2_field2': 'E2.F2'}),
 'vis_007_stacked_bar_join_count_horiz_stacked_grouped': (7,
                                                          {'entity1': 'E1',
                                                           'entity1_field1': 'E1.F1',
                                                           'entity2': 'E2',
                                                           'entity2_field2': 'E2.F2'}),
 'vis_008_stacked_bar_count_vert_stacked_grouped': (8, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_009_stacked_bar_count_horiz_stacked_grouped': (9, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_010_stacked_bar_vert_stacked': (10, {'dimension1': 'D1', 'dimension2': 'D2', 'entity': 'E'}),
 'vis_011_stacked_bar_count_vert_grouped': (11, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_012_stacked_bar_count_horiz_grouped': (12, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_013_stacked_bar_grouped': (13, {'dimension1': 'D1', 'dimension2': 'D2', 'entity': 'E'}),
 'vis_014_stacked_bar_freq_vert_normalized': (14, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_015_stacked_bar_freq_horiz_normalized': (15, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_016_stacked_bar_proportion_stacked_normalized': (16, {'dimension1': 'D1', 'dimension2': 'D2', 'entity': 'E'}),
 'vis_017_barchart_min_horiz': (17, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_018_barchart_min_vert': (18, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_019_barchart_max_horiz': (19, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_020_barchart_max_vert': (20, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_021_barchart_avg_horiz': (21, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_022_barchart_avg_vert': (22, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_023_barchart_median_horiz': (23, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_024_barchart_median_vert': (24, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_025_barchart_sum_horiz': (25, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_026_barchart_sum_vert': (26, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_027_scatterplot_basic': (27, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_028_stacked_bar_count_vert_stacked_grouped': (28, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_029_stacked_bar_count_horiz_stacked_grouped': (29, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_030_circular_proportion_distribution': (30, {'entity': 'E', 'field': 'F'}),
 'vis_031_circular_proportion_distribution': (31, {'entity': 'E', 'field': 'F'}),
 'vis_032_circular_proportion': (32, {'dimension': 'D', 'entity': 'E'}),
 'vis_033_circular_proportion': (33, {'dimension': 'D', 'entity': 'E'}),
 'vis_034_table_count': (34, {'entity': 'E'}),
 'vis_035_table_raw': (35, {'entity': 'E'}),
 'vis_036_table_join': (36, {'entity1': 'E1', 'entity2': 'E2'}),
 'vis_037_table_join_count_ranked': (37, {'entity1': 'E1', 'entity2': 'E2'}),
 'vis_038_table_ranked': (38, {'entity': 'E', 'field': 'F'}),
 'vis_039_table_join_max_ranked': (39, {'entity1': 'E1', 'entity1_field': 'E1.F', 'entity2': 'E2'}),
 'vis_040_table_ranked': (40, {'entity': 'E', 'field': 'F'}),
 'vis_041_table_join_min_ranked': (41, {'entity1': 'E1', 'entity1_field': 'E1.F', 'entity2': 'E2'}),
 'vis_042_table_sorted': (42, {'entity': 'E', 'field': 'F'}),
 'vis_043_table_min': (43, {'entity': 'E', 'field': 'F'}),
 'vis_044_table_count_sorted_distinct': (44, {'entity': 'E', 'field': 'F'}),
 'vis_045_table_range': (45, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_046_table_ranked_mode': (46, {'entity': 'E', 'field': 'F'}),
 'vis_047_table_sum': (47, {'entity': 'E'}),
 'vis_048_table_sorted': (48, {'dimension': 'D', 'entity': 'E'}),
 'vis_049_line_cdf': (49, {'entity': 'E', 'field': 'F'}),
 'vis_050_grouped_line_cdf': (50, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_051_line_sorted': (51, {'dimension': 'D', 'entity': 'E'}),
 'vis_052_line_survival': (52,
                           {'confidence_band': 'CI',
                            'endpoint': 'ENDPOINT',
                            'entity1': 'E1',
                            'entity1_field1': 'E1.F1',
                            'entity1_field2': 'E1.F2',
                            'entity1_field3': 'E1.F3',
                            'entity2': 'E2',
                            'entity2_field1': 'E2.F1',
                            'entity2_field2': 'E2.F2',
                            'entity2_field3': 'E2.F3',
                            'estimator': 'ESTIMATOR',
                            'time_horizon': 'HORIZON',
                            'value1': 'V1',
                            'value2': 'V2',
                            'value3': 'V3'}),
 'vis_053_line_survival_baseline': (53,
                                    {'confidence_band': 'CI',
                                     'endpoint': 'ENDPOINT',
                                     'entity1': 'E1',
                                     'entity1_field1': 'E1.F1',
                                     'entity1_field2': 'E1.F2',
                                     'entity1_field3': 'E1.F3',
                                     'entity1_field4': 'E1.F4',
                                     'entity2': 'E2',
                                     'entity2_field1': 'E2.F1',
                                     'entity2_field2': 'E2.F2',
                                     'entity2_field3': 'E2.F3',
                                     'estimator': 'ESTIMATOR',
                                     'grouping': 'GROUP',
                                     'time_horizon': 'HORIZON',
                                     'value1': 'V1',
                                     'value2': 'V2',
                                     'value3': 'V3'}),
 'vis_054_line_survival_baseline_multivalue': (54,
                                               {'confidence_band': 'CI',
                                                'endpoint': 'ENDPOINT',
                                                'entity1': 'E1',
                                                'entity1_field1': 'E1.F1',
                                                'entity1_field2': 'E1.F2',
                                                'entity1_field3': 'E1.F3',
                                                'entity1_field4': 'E1.F4',
                                                'entity2': 'E2',
                                                'entity2_field1': 'E2.F1',
                                                'entity2_field2': 'E2.F2',
                                                'entity2_field3': 'E2.F3',
                                                'estimator': 'ESTIMATOR',
                                                'grouping': 'GROUP',
                                                'time_horizon': 'HORIZON',
                                                'value1': 'V1',
                                                'value2': 'V2',
                                                'value3': 'V3'}),
 'vis_055_line_survival_ever': (55,
                                {'confidence_band': 'CI',
                                 'endpoint': 'ENDPOINT',
                                 'entity1': 'E1',
                                 'entity1_field1': 'E1.F1',
                                 'entity1_field2': 'E1.F2',
                                 'entity1_field3': 'E1.F3',
                                 'entity1_field4': 'E1.F4',
                                 'entity2': 'E2',
                                 'entity2_field1': 'E2.F1',
                                 'entity2_field2': 'E2.F2',
                                 'entity2_field3': 'E2.F3',
                                 'estimator': 'ESTIMATOR',
                                 'grouping': 'GROUP',
                                 'time_horizon': 'HORIZON',
                                 'value1': 'V1',
                                 'value2': 'V2',
                                 'value3': 'V3'}),
 'vis_056_line_survival_ever_multivalue': (56,
                                           {'confidence_band': 'CI',
                                            'endpoint': 'ENDPOINT',
                                            'entity1': 'E1',
                                            'entity1_field1': 'E1.F1',
                                            'entity1_field2': 'E1.F2',
                                            'entity1_field3': 'E1.F3',
                                            'entity1_field4': 'E1.F4',
                                            'entity2': 'E2',
                                            'entity2_field1': 'E2.F1',
                                            'entity2_field2': 'E2.F2',
                                            'entity2_field3': 'E2.F3',
                                            'estimator': 'ESTIMATOR',
                                            'grouping': 'GROUP',
                                            'time_horizon': 'HORIZON',
                                            'value1': 'V1',
                                            'value2': 'V2',
                                            'value3': 'V3'}),
 'vis_057_line_survival_related': (57,
                                   {'confidence_band': 'CI',
                                    'endpoint': 'ENDPOINT',
                                    'entity1': 'E1',
                                    'entity1_field1': 'E1.F1',
                                    'entity1_field2': 'E1.F2',
                                    'entity1_field3': 'E1.F3',
                                    'entity2': 'E2',
                                    'entity2_field': 'E2.F',
                                    'entity2_field1': 'E2.F1',
                                    'entity3': 'E3',
                                    'entity3_field1': 'E3.F1',
                                    'entity3_field2': 'E3.F2',
                                    'entity3_field3': 'E3.F3',
                                    'estimator': 'ESTIMATOR',
                                    'grouping': 'GROUP',
                                    'time_horizon': 'HORIZON',
                                    'value1': 'V1',
                                    'value2': 'V2',
                                    'value3': 'V3'}),
 'vis_058_line_survival_related_numeric': (58,
                                           {'confidence_band': 'CI',
                                            'endpoint': 'ENDPOINT',
                                            'entity1': 'E1',
                                            'entity1_field1': 'E1.F1',
                                            'entity1_field2': 'E1.F2',
                                            'entity1_field3': 'E1.F3',
                                            'entity2': 'E2',
                                            'entity2_field': 'E2.F',
                                            'entity2_field1': 'E2.F1',
                                            'entity3': 'E3',
                                            'entity3_field1': 'E3.F1',
                                            'entity3_field2': 'E3.F2',
                                            'entity3_field3': 'E3.F3',
                                            'estimator': 'ESTIMATOR',
                                            'grouping': 'GROUP',
                                            'time_horizon': 'HORIZON',
                                            'value1': 'V1',
                                            'value2': 'V2',
                                            'value3': 'V3'}),
 'vis_059_line_survival_related_multivalue': (59,
                                              {'confidence_band': 'CI',
                                               'endpoint': 'ENDPOINT',
                                               'entity1': 'E1',
                                               'entity1_field1': 'E1.F1',
                                               'entity1_field2': 'E1.F2',
                                               'entity1_field3': 'E1.F3',
                                               'entity2': 'E2',
                                               'entity2_field': 'E2.F',
                                               'entity2_field1': 'E2.F1',
                                               'entity3': 'E3',
                                               'entity3_field1': 'E3.F1',
                                               'entity3_field2': 'E3.F2',
                                               'entity3_field3': 'E3.F3',
                                               'estimator': 'ESTIMATOR',
                                               'grouping': 'GROUP',
                                               'time_horizon': 'HORIZON',
                                               'value1': 'V1',
                                               'value2': 'V2',
                                               'value3': 'V3'}),
 'vis_060_line_survival_ever_matching': (60,
                                         {'confidence_band': 'CI',
                                          'endpoint': 'ENDPOINT',
                                          'entity1': 'E1',
                                          'entity1_field1': 'E1.F1',
                                          'entity1_field2': 'E1.F2',
                                          'entity1_field3': 'E1.F3',
                                          'entity2': 'E2',
                                          'entity2_field': 'E2.F',
                                          'entity2_field1': 'E2.F1',
                                          'entity3': 'E3',
                                          'entity3_field1': 'E3.F1',
                                          'entity3_field2': 'E3.F2',
                                          'entity3_field3': 'E3.F3',
                                          'estimator': 'ESTIMATOR',
                                          'grouping': 'GROUP',
                                          'time_horizon': 'HORIZON',
                                          'value1': 'V1',
                                          'value2': 'V2',
                                          'value3': 'V3'}),
 'vis_061_line_survival_presence': (61,
                                    {'confidence_band': 'CI',
                                     'endpoint': 'ENDPOINT',
                                     'entity1': 'E1',
                                     'entity1_field1': 'E1.F1',
                                     'entity1_field2': 'E1.F2',
                                     'entity1_field3': 'E1.F3',
                                     'entity2': 'E2',
                                     'entity2_field1': 'E2.F1',
                                     'entity3': 'E3',
                                     'entity3_field1': 'E3.F1',
                                     'entity3_field2': 'E3.F2',
                                     'entity3_field3': 'E3.F3',
                                     'estimator': 'ESTIMATOR',
                                     'time_horizon': 'HORIZON',
                                     'value1': 'V1',
                                     'value2': 'V2',
                                     'value3': 'V3'}),
 'vis_062_line_survival_presence_2x2': (62,
                                        {'confidence_band': 'CI',
                                         'endpoint': 'ENDPOINT',
                                         'entity1': 'E1',
                                         'entity1_field1': 'E1.F1',
                                         'entity1_field2': 'E1.F2',
                                         'entity1_field3': 'E1.F3',
                                         'entity2': 'E2',
                                         'entity2_field1': 'E2.F1',
                                         'entity3': 'E3',
                                         'entity3_field1': 'E3.F1',
                                         'entity4': 'E4',
                                         'entity4_field1': 'E4.F1',
                                         'entity4_field2': 'E4.F2',
                                         'entity4_field3': 'E4.F3',
                                         'estimator': 'ESTIMATOR',
                                         'time_horizon': 'HORIZON',
                                         'value1': 'V1',
                                         'value2': 'V2',
                                         'value3': 'V3'}),
 'vis_063_line_survival_cube': (63,
                                {'confidence_band': 'CI',
                                 'dimension1': 'D1',
                                 'dimension2': 'D2',
                                 'endpoint': 'ENDPOINT',
                                 'entity': 'E',
                                 'estimator': 'ESTIMATOR',
                                 'time_horizon': 'HORIZON',
                                 'value1': 'V1',
                                 'value2': 'V2'}),
 'vis_064_line_survival_cube_stratified': (64,
                                           {'confidence_band': 'CI',
                                            'dimension1': 'D1',
                                            'dimension2': 'D2',
                                            'dimension3': 'D3',
                                            'endpoint': 'ENDPOINT',
                                            'entity': 'E',
                                            'estimator': 'ESTIMATOR',
                                            'grouping': 'GROUP',
                                            'time_horizon': 'HORIZON',
                                            'value1': 'V1',
                                            'value2': 'V2'}),
 'vis_065_heatmap_count': (65, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_066_heatmap_count_join': (66,
                                {'entity1': 'E1',
                                 'entity1_field1': 'E1.F1',
                                 'entity2': 'E2',
                                 'entity2_field2': 'E2.F2'}),
 'vis_067_heatmap_avg': (67, {'entity': 'E', 'field1': 'F1', 'field2': 'F2', 'field3': 'F3'}),
 'vis_068_heatmap_basic': (68, {'dimension1': 'D1', 'dimension2': 'D2', 'entity': 'E'}),
 'vis_069_grouped_scatter_by_color': (69, {'entity': 'E', 'field1': 'F1', 'field2': 'F2', 'field3': 'F3'}),
 'vis_070_histogram_distribution': (70, {'entity': 'E', 'field': 'F'}),
 'vis_071_histogram_histogram_stacked': (71, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_072_area_density': (72, {'entity': 'E', 'field': 'F'}),
 'vis_073_dot_distribution': (73, {'entity': 'E', 'field': 'F'}),
 'vis_074_grouped_area_density': (74, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_075_grouped_dot_distribution': (75, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_076_table_count_null_nonnull': (76, {'entity': 'E', 'field': 'F'}),
 'vis_077_table_count_null': (77, {'entity': 'E', 'field': 'F'}),
 'vis_078_stacked_bar_horiz_stacked': (78, {'dimension1': 'D1', 'dimension2': 'D2', 'entity': 'E'}),
 'vis_079_stacked_bar_horiz_grouped': (79, {'dimension1': 'D1', 'dimension2': 'D2', 'entity': 'E'}),
 'vis_080_stacked_bar_proportion_horiz_stacked_normalized': (80,
                                                             {'dimension1': 'D1', 'dimension2': 'D2', 'entity': 'E'}),
 'vis_081_barchart_count_contains': (81, {'entity': 'E', 'field': 'F', 'value1': 'V1'}),
 'vis_082_heatmap_count_multivalue': (82, {'entity': 'E', 'field1': 'F1', 'field2': 'F2'}),
 'vis_083_heatmap_subjects_multivalue_join': (83,
                                              {'entity1': 'E1',
                                               'entity1_field1': 'E1.F1',
                                               'entity1_field2': 'E1.F2',
                                               'entity2': 'E2',
                                               'entity2_field1': 'E2.F1',
                                               'entity2_field2': 'E2.F2'}),
 'vis_084_heatmap_row_percentage': (84, {'entity': 'E', 'field1': 'F1', 'field2': 'F2', 'field3': 'F3'}),
 'vis_085_heatmap_count_subjects': (85, {'entity': 'E', 'field1': 'F1', 'field2': 'F2', 'field3': 'F3'})}


# Tags per tool name (drives per-request template selection)
TOOL_TAGS = {'vis_000_barchart_count_vert_grouped': ['line_item', 'barchart'],
 'vis_001_barchart_count_horiz_grouped': ['line_item', 'barchart'],
 'vis_002_barchart_join_count_vert_grouped': ['line_item', 'barchart'],
 'vis_003_barchart_join_count_horiz_grouped': ['line_item', 'barchart'],
 'vis_004_barchart_horiz': ['data_cube', 'barchart'],
 'vis_005_barchart_basic': ['data_cube', 'barchart'],
 'vis_006_stacked_bar_join_count_vert_stacked_grouped': ['line_item', 'stacked_bar'],
 'vis_007_stacked_bar_join_count_horiz_stacked_grouped': ['line_item', 'stacked_bar'],
 'vis_008_stacked_bar_count_vert_stacked_grouped': ['line_item', 'stacked_bar'],
 'vis_009_stacked_bar_count_horiz_stacked_grouped': ['line_item', 'stacked_bar'],
 'vis_010_stacked_bar_vert_stacked': ['data_cube', 'stacked_bar'],
 'vis_011_stacked_bar_count_vert_grouped': ['line_item', 'stacked_bar'],
 'vis_012_stacked_bar_count_horiz_grouped': ['line_item', 'stacked_bar'],
 'vis_013_stacked_bar_grouped': ['data_cube', 'stacked_bar'],
 'vis_014_stacked_bar_freq_vert_normalized': ['line_item', 'stacked_bar'],
 'vis_015_stacked_bar_freq_horiz_normalized': ['line_item', 'stacked_bar'],
 'vis_016_stacked_bar_proportion_stacked_normalized': ['data_cube', 'stacked_bar'],
 'vis_017_barchart_min_horiz': ['line_item', 'barchart'],
 'vis_018_barchart_min_vert': ['line_item', 'barchart'],
 'vis_019_barchart_max_horiz': ['line_item', 'barchart'],
 'vis_020_barchart_max_vert': ['line_item', 'barchart'],
 'vis_021_barchart_avg_horiz': ['line_item', 'barchart'],
 'vis_022_barchart_avg_vert': ['line_item', 'barchart'],
 'vis_023_barchart_median_horiz': ['line_item', 'barchart'],
 'vis_024_barchart_median_vert': ['line_item', 'barchart'],
 'vis_025_barchart_sum_horiz': ['line_item', 'barchart'],
 'vis_026_barchart_sum_vert': ['line_item', 'barchart'],
 'vis_027_scatterplot_basic': ['line_item', 'scatterplot'],
 'vis_028_stacked_bar_count_vert_stacked_grouped': ['line_item', 'stacked_bar'],
 'vis_029_stacked_bar_count_horiz_stacked_grouped': ['line_item', 'stacked_bar'],
 'vis_030_circular_proportion_distribution': ['line_item', 'circular'],
 'vis_031_circular_proportion_distribution': ['line_item', 'circular'],
 'vis_032_circular_proportion': ['data_cube', 'circular'],
 'vis_033_circular_proportion': ['data_cube', 'circular'],
 'vis_034_table_count': ['line_item', 'table'],
 'vis_035_table_raw': ['line_item', 'table'],
 'vis_036_table_join': ['line_item', 'table'],
 'vis_037_table_join_count_ranked': ['line_item', 'table'],
 'vis_038_table_ranked': ['line_item', 'table'],
 'vis_039_table_join_max_ranked': ['line_item', 'table'],
 'vis_040_table_ranked': ['line_item', 'table'],
 'vis_041_table_join_min_ranked': ['line_item', 'table'],
 'vis_042_table_sorted': ['line_item', 'table'],
 'vis_043_table_min': ['line_item', 'table'],
 'vis_044_table_count_sorted_distinct': ['line_item', 'table'],
 'vis_045_table_range': ['line_item', 'table'],
 'vis_046_table_ranked_mode': ['line_item', 'table'],
 'vis_047_table_sum': ['data_cube', 'table'],
 'vis_048_table_sorted': ['data_cube', 'table'],
 'vis_049_line_cdf': ['line_item', 'line'],
 'vis_050_grouped_line_cdf': ['line_item', 'grouped_line'],
 'vis_051_line_sorted': ['data_cube', 'line'],
 'vis_052_line_survival': ['line_item', 'line'],
 'vis_053_line_survival_baseline': ['line_item', 'line'],
 'vis_054_line_survival_baseline_multivalue': ['line_item', 'line'],
 'vis_055_line_survival_ever': ['line_item', 'line'],
 'vis_056_line_survival_ever_multivalue': ['line_item', 'line'],
 'vis_057_line_survival_related': ['line_item', 'line'],
 'vis_058_line_survival_related_numeric': ['line_item', 'line'],
 'vis_059_line_survival_related_multivalue': ['line_item', 'line'],
 'vis_060_line_survival_ever_matching': ['line_item', 'line'],
 'vis_061_line_survival_presence': ['line_item', 'line'],
 'vis_062_line_survival_presence_2x2': ['line_item', 'line'],
 'vis_063_line_survival_cube': ['data_cube', 'line'],
 'vis_064_line_survival_cube_stratified': ['data_cube', 'line'],
 'vis_065_heatmap_count': ['line_item', 'heatmap'],
 'vis_066_heatmap_count_join': ['line_item', 'heatmap'],
 'vis_067_heatmap_avg': ['line_item', 'heatmap'],
 'vis_068_heatmap_basic': ['data_cube', 'heatmap'],
 'vis_069_grouped_scatter_by_color': ['line_item', 'grouped_scatter'],
 'vis_070_histogram_distribution': ['line_item', 'histogram'],
 'vis_071_histogram_histogram_stacked': ['line_item', 'histogram'],
 'vis_072_area_density': ['line_item', 'area'],
 'vis_073_dot_distribution': ['line_item', 'dot'],
 'vis_074_grouped_area_density': ['line_item', 'grouped_area'],
 'vis_075_grouped_dot_distribution': ['line_item', 'grouped_dot'],
 'vis_076_table_count_null_nonnull': ['line_item', 'table'],
 'vis_077_table_count_null': ['line_item', 'table'],
 'vis_078_stacked_bar_horiz_stacked': ['data_cube', 'stacked_bar'],
 'vis_079_stacked_bar_horiz_grouped': ['data_cube', 'stacked_bar'],
 'vis_080_stacked_bar_proportion_horiz_stacked_normalized': ['data_cube', 'stacked_bar'],
 'vis_081_barchart_count_contains': ['line_item', 'barchart'],
 'vis_082_heatmap_count_multivalue': ['line_item', 'heatmap'],
 'vis_083_heatmap_subjects_multivalue_join': ['line_item', 'heatmap'],
 'vis_084_heatmap_row_percentage': ['line_item', 'heatmap'],
 'vis_085_heatmap_count_subjects': ['line_item', 'heatmap']}


# Entity keys per tool name that may share a table with another entity
# (validate_bindings otherwise requires every entity to be distinct)
TOOL_SHARED_ENTITIES = {'vis_000_barchart_count_vert_grouped': [],
 'vis_001_barchart_count_horiz_grouped': [],
 'vis_002_barchart_join_count_vert_grouped': [],
 'vis_003_barchart_join_count_horiz_grouped': [],
 'vis_004_barchart_horiz': [],
 'vis_005_barchart_basic': [],
 'vis_006_stacked_bar_join_count_vert_stacked_grouped': [],
 'vis_007_stacked_bar_join_count_horiz_stacked_grouped': [],
 'vis_008_stacked_bar_count_vert_stacked_grouped': [],
 'vis_009_stacked_bar_count_horiz_stacked_grouped': [],
 'vis_010_stacked_bar_vert_stacked': [],
 'vis_011_stacked_bar_count_vert_grouped': [],
 'vis_012_stacked_bar_count_horiz_grouped': [],
 'vis_013_stacked_bar_grouped': [],
 'vis_014_stacked_bar_freq_vert_normalized': [],
 'vis_015_stacked_bar_freq_horiz_normalized': [],
 'vis_016_stacked_bar_proportion_stacked_normalized': [],
 'vis_017_barchart_min_horiz': [],
 'vis_018_barchart_min_vert': [],
 'vis_019_barchart_max_horiz': [],
 'vis_020_barchart_max_vert': [],
 'vis_021_barchart_avg_horiz': [],
 'vis_022_barchart_avg_vert': [],
 'vis_023_barchart_median_horiz': [],
 'vis_024_barchart_median_vert': [],
 'vis_025_barchart_sum_horiz': [],
 'vis_026_barchart_sum_vert': [],
 'vis_027_scatterplot_basic': [],
 'vis_028_stacked_bar_count_vert_stacked_grouped': [],
 'vis_029_stacked_bar_count_horiz_stacked_grouped': [],
 'vis_030_circular_proportion_distribution': [],
 'vis_031_circular_proportion_distribution': [],
 'vis_032_circular_proportion': [],
 'vis_033_circular_proportion': [],
 'vis_034_table_count': [],
 'vis_035_table_raw': [],
 'vis_036_table_join': [],
 'vis_037_table_join_count_ranked': [],
 'vis_038_table_ranked': [],
 'vis_039_table_join_max_ranked': [],
 'vis_040_table_ranked': [],
 'vis_041_table_join_min_ranked': [],
 'vis_042_table_sorted': [],
 'vis_043_table_min': [],
 'vis_044_table_count_sorted_distinct': [],
 'vis_045_table_range': [],
 'vis_046_table_ranked_mode': [],
 'vis_047_table_sum': [],
 'vis_048_table_sorted': [],
 'vis_049_line_cdf': [],
 'vis_050_grouped_line_cdf': [],
 'vis_051_line_sorted': [],
 'vis_052_line_survival': ['E2'],
 'vis_053_line_survival_baseline': ['E2'],
 'vis_054_line_survival_baseline_multivalue': ['E2'],
 'vis_055_line_survival_ever': ['E2'],
 'vis_056_line_survival_ever_multivalue': ['E2'],
 'vis_057_line_survival_related': ['E3'],
 'vis_058_line_survival_related_numeric': ['E3'],
 'vis_059_line_survival_related_multivalue': ['E3'],
 'vis_060_line_survival_ever_matching': ['E3'],
 'vis_061_line_survival_presence': ['E3'],
 'vis_062_line_survival_presence_2x2': ['E4'],
 'vis_063_line_survival_cube': [],
 'vis_064_line_survival_cube_stratified': [],
 'vis_065_heatmap_count': [],
 'vis_066_heatmap_count_join': [],
 'vis_067_heatmap_avg': [],
 'vis_068_heatmap_basic': [],
 'vis_069_grouped_scatter_by_color': [],
 'vis_070_histogram_distribution': [],
 'vis_071_histogram_histogram_stacked': [],
 'vis_072_area_density': [],
 'vis_073_dot_distribution': [],
 'vis_074_grouped_area_density': [],
 'vis_075_grouped_dot_distribution': [],
 'vis_076_table_count_null_nonnull': [],
 'vis_077_table_count_null': [],
 'vis_078_stacked_bar_horiz_stacked': [],
 'vis_079_stacked_bar_horiz_grouped': [],
 'vis_080_stacked_bar_proportion_horiz_stacked_normalized': [],
 'vis_081_barchart_count_contains': [],
 'vis_082_heatmap_count_multivalue': [],
 'vis_083_heatmap_subjects_multivalue_join': [],
 'vis_084_heatmap_row_percentage': [],
 'vis_085_heatmap_count_subjects': []}

# User-facing text per tool name: (title_template, summary_template),
# with placeholders rewritten to tokens the frontend resolves against
# the live spec so both survive a field swap.
TOOL_TEXT = {'vis_000_barchart_count_vert_grouped': ('Bar chart of the number of {entity} by {enc:x}',
                                         'Displays the number of {entity} in each {enc:x} category as vertical bars.'),
 'vis_001_barchart_count_horiz_grouped': ('Bar chart of the number of {entity} by {enc:y}',
                                          'Displays the number of {entity} in each {enc:y} category as horizontal '
                                          'bars.'),
 'vis_002_barchart_join_count_vert_grouped': ('Bar chart of the number of {entity1} by {enc:x}',
                                              'Displays the number of {entity1} in each {enc:x} category as vertical '
                                              'bars.'),
 'vis_003_barchart_join_count_horiz_grouped': ('Bar chart of the number of {entity1} by {enc:y}',
                                               'Displays the number of {entity1} in each {enc:y} category as '
                                               'horizontal bars.'),
 'vis_004_barchart_horiz': ('{enc:x} by {enc:y}', 'Displays {enc:x} for each {enc:y} category as horizontal bars.'),
 'vis_005_barchart_basic': ('{enc:y} by {enc:x}', 'Displays {enc:y} across the values of {enc:x} as bars.'),
 'vis_006_stacked_bar_join_count_vert_stacked_grouped': ('Stacked bar chart of the number of {entity1} by {enc:x} and '
                                                         '{enc:color}',
                                                         'Displays the number of {entity1} in each {enc:x} category as '
                                                         'vertical bars, split by {enc:color}.'),
 'vis_007_stacked_bar_join_count_horiz_stacked_grouped': ('Stacked bar chart of the number of {entity1} by {enc:y} and '
                                                          '{enc:color}',
                                                          'Displays the number of {entity1} in each {enc:y} category '
                                                          'as horizontal bars, split by {enc:color}.'),
 'vis_008_stacked_bar_count_vert_stacked_grouped': ('Stacked bar chart of the number of {entity} by {enc:x} and '
                                                    '{enc:color}',
                                                    'Displays the number of {entity} in each {enc:x} category as '
                                                    'vertical bars, split by {enc:color}.'),
 'vis_009_stacked_bar_count_horiz_stacked_grouped': ('Stacked bar chart of the number of {entity} by {enc:y} and '
                                                     '{enc:color}',
                                                     'Displays the number of {entity} in each {enc:y} category as '
                                                     'horizontal bars, split by {enc:color}.'),
 'vis_010_stacked_bar_vert_stacked': ('{enc:y} by {enc:x} and {enc:color}',
                                      'Displays {enc:y} for each {enc:x} category as bars, split by {enc:color}.'),
 'vis_011_stacked_bar_count_vert_grouped': ('Grouped bar chart of the number of {entity} by {enc:x} and {enc:xOffset}',
                                            'Displays the number of {entity} in each {enc:x} category as vertical '
                                            'bars, placed side by side for each {enc:xOffset}.'),
 'vis_012_stacked_bar_count_horiz_grouped': ('Grouped bar chart of the number of {entity} by {enc:y} and {enc:yOffset}',
                                             'Displays the number of {entity} in each {enc:y} category as horizontal '
                                             'bars, placed side by side for each {enc:yOffset}.'),
 'vis_013_stacked_bar_grouped': ('{enc:y} by {enc:x} and {enc:xOffset}',
                                 'Displays {enc:y} for each {enc:x} category as bars, placed side by side for each '
                                 '{enc:xOffset}.'),
 'vis_014_stacked_bar_freq_vert_normalized': ('Normalized bar chart of {enc:color} within {enc:x}',
                                              'Displays what share of the {entity} in each {enc:x} category falls into '
                                              'each {enc:color} value, as vertical bars scaled to 100%.'),
 'vis_015_stacked_bar_freq_horiz_normalized': ('Normalized bar chart of {enc:color} within {enc:y}',
                                               'Displays what share of the {entity} in each {enc:y} category falls '
                                               'into each {enc:color} value, as horizontal bars scaled to 100%.'),
 'vis_016_stacked_bar_proportion_stacked_normalized': ('Normalized bar chart of {enc:color} within {enc:x}',
                                                       'Displays what share of {bind:M} in each {enc:x} category falls '
                                                       'into each {enc:color} value, as bars scaled to 100%.'),
 'vis_017_barchart_min_horiz': ('Bar chart of {enc:x} by {enc:y}',
                                'Displays the smallest {field:x} among the {entity} in each {enc:y} category as '
                                'horizontal bars.'),
 'vis_018_barchart_min_vert': ('Bar chart of {enc:y} by {enc:x}',
                               'Displays the smallest {field:y} among the {entity} in each {enc:x} category as '
                               'vertical bars.'),
 'vis_019_barchart_max_horiz': ('Bar chart of {enc:x} by {enc:y}',
                                'Displays the largest {field:x} among the {entity} in each {enc:y} category as '
                                'horizontal bars.'),
 'vis_020_barchart_max_vert': ('Bar chart of {enc:y} by {enc:x}',
                               'Displays the largest {field:y} among the {entity} in each {enc:x} category as vertical '
                               'bars.'),
 'vis_021_barchart_avg_horiz': ('Bar chart of {enc:x} by {enc:y}',
                                'Displays the mean {field:x} across the {entity} in each {enc:y} category as '
                                'horizontal bars.'),
 'vis_022_barchart_avg_vert': ('Bar chart of {enc:y} by {enc:x}',
                               'Displays the mean {field:y} across the {entity} in each {enc:x} category as vertical '
                               'bars.'),
 'vis_023_barchart_median_horiz': ('Bar chart of {enc:x} by {enc:y}',
                                   'Displays the middle {field:x} value among the {entity} in each {enc:y} category as '
                                   'horizontal bars.'),
 'vis_024_barchart_median_vert': ('Bar chart of {enc:y} by {enc:x}',
                                  'Displays the middle {field:y} value among the {entity} in each {enc:x} category as '
                                  'vertical bars.'),
 'vis_025_barchart_sum_horiz': ('Bar chart of {enc:x} by {enc:y}',
                                'Displays the sum of {field:x} across the {entity} in each {enc:y} category as '
                                'horizontal bars.'),
 'vis_026_barchart_sum_vert': ('Bar chart of {enc:y} by {enc:x}',
                               'Displays the sum of {field:y} across the {entity} in each {enc:x} category as vertical '
                               'bars.'),
 'vis_027_scatterplot_basic': ('Scatterplot of {enc:x} and {enc:y}',
                               'Displays a point for each {entity:one}, positioned by {enc:x} and {enc:y}.'),
 'vis_028_stacked_bar_count_vert_stacked_grouped': ('Stacked bar chart of the number of {entity} by {enc:x} and '
                                                    '{enc:color}',
                                                    'Displays the number of {entity} in each {enc:x} category as '
                                                    'vertical bars, split by {enc:color}.'),
 'vis_029_stacked_bar_count_horiz_stacked_grouped': ('Stacked bar chart of the number of {entity} by {enc:y} and '
                                                     '{enc:color}',
                                                     'Displays the number of {entity} in each {enc:y} category as '
                                                     'horizontal bars, split by {enc:color}.'),
 'vis_030_circular_proportion_distribution': ('Pie chart of the number of {entity} by {enc:color}',
                                              'Displays the share of {entity} that falls into each {enc:color} '
                                              'category as slices of a circle.'),
 'vis_031_circular_proportion_distribution': ('Donut chart of the number of {entity} by {enc:color}',
                                              'Displays the share of {entity} that falls into each {enc:color} '
                                              'category as segments of a ring.'),
 'vis_032_circular_proportion': ('{enc:theta} by {enc:color}',
                                 'Displays the share of {enc:theta} that falls into each {enc:color} category as '
                                 'slices of a circle.'),
 'vis_033_circular_proportion': ('{enc:theta} by {enc:color}',
                                 'Displays the share of {enc:theta} that falls into each {enc:color} category as '
                                 'segments of a ring.'),
 'vis_034_table_count': ('Table of the number of {entity}',
                         'Displays the total number of {entity} as a single figure.'),
 'vis_035_table_raw': ('Table of {entity}', 'Lists each {entity:one} record with all of its fields.'),
 'vis_036_table_join': ('Table of {entity1} and {ent:entity2}',
                        'Lists each {entity1:one} record alongside the related {ent:entity2:one} records it joins to.'),
 'vis_037_table_join_count_ranked': ('Table of {ent:entity2} by the number of {entity1}',
                                     'Ranks each {ent:entity2:one} by how many {entity1:one} records it has, with a '
                                     'bar in each row showing the count.'),
 'vis_038_table_ranked': ('Table of {entity} by {enc:x}',
                          'Ranks {entity} from the largest {enc:x} down, with a bar in each row showing the value.'),
 'vis_039_table_join_max_ranked': ('Table of {ent:entity2} by largest {enc:x}',
                                   'Ranks each {ent:entity2:one} by the largest {field:x} among its {entity1:one} '
                                   'records, with a bar in each row showing the value.'),
 'vis_040_table_ranked': ('Table of {entity} by {col:field}',
                          'Ranks {entity} from the smallest {col:field} up, highlighting the smallest value.'),
 'vis_041_table_join_min_ranked': ('Table of {ent:entity2} by smallest {col:entity1_field}',
                                   'Ranks each {ent:entity2:one} by the smallest {col:entity1_field} among its '
                                   '{entity1:one} records, highlighting the smallest value.'),
 'vis_042_table_sorted': ('Table of {entity} sorted by {enc:x}',
                          'Lists {entity} ordered by {enc:x}, with a bar in each row showing the value.'),
 'vis_043_table_min': ('Table of the {enc:text} range',
                       'Displays the smallest and largest {field:text} across all {entity} as a single row.'),
 'vis_044_table_count_sorted_distinct': ('Table of the number of {entity} by {enc:text}',
                                         'Lists every distinct {enc:text} value with how many {entity} have it, with a '
                                         'bar in each row showing the count.'),
 'vis_045_table_range': ('Table of the {enc:text} range by {enc:text}',
                         'Lists each {enc:text} category with the smallest and largest {field:text} among its '
                         '{entity}, drawn as a range bar.'),
 'vis_046_table_ranked_mode': ('Table of the number of {entity} by {enc:text}',
                               'Ranks every {enc:text} value by how many {entity} have it, highlighting the most '
                               'frequent.'),
 'vis_047_table_sum': ('{enc:text}', 'Displays the overall {enc:text} as a single figure.'),
 'vis_048_table_sorted': ('{enc:x} by {enc:text}',
                          'Lists each {enc:text} category with its {enc:x}, with a bar in each row showing the value.'),
 'vis_049_line_cdf': ('Line chart of the {enc:x} distribution',
                      'Displays what share of {entity} fall at or below each {enc:x} value, as a rising line.'),
 'vis_050_grouped_line_cdf': ('Line chart of the {enc:x} distribution by {enc:color}',
                              'Displays what share of {entity} fall at or below each {enc:x} value, as one line per '
                              '{enc:color} category.'),
 'vis_051_line_sorted': ('{enc:y} over {enc:x}', 'Displays how {enc:y} changes across {enc:x}, as a line.'),
 'vis_052_line_survival': ('{bind:ENDPOINT} curve for {ent:entity2}',
                           'Plots the share of {ent:entity2} still event-free over time, from the start event to the '
                           "end event, reading each subject's events from {entity1}."),
 'vis_053_line_survival_baseline': ('{bind:ENDPOINT} curves for {ent:entity2} by {col:entity1_field4}',
                                    "Plots one curve per {col:entity1_field4} value, read from each subject's start "
                                    'event, so every subject falls in exactly one group.'),
 'vis_054_line_survival_baseline_multivalue': ('{bind:ENDPOINT} curves for {ent:entity2} by each {col:entity1_field4} '
                                               'value',
                                               "Expands the {col:entity1_field4} list on each subject's start event, "
                                               'so a subject counts toward every value it listed then and the curves '
                                               'overlap.'),
 'vis_055_line_survival_ever': ('{bind:ENDPOINT} curves for {ent:entity2} by every {col:entity1_field4} ever recorded',
                                'A subject joins every group whose {col:entity1_field4} value appears anywhere on its '
                                'timeline, so the curves overlap and do not add up to the whole cohort.'),
 'vis_056_line_survival_ever_multivalue': ('{bind:ENDPOINT} curves for {ent:entity2} by every {col:entity1_field4} '
                                           'value ever listed',
                                           'Expands the delimited {col:entity1_field4} column on every event, so a '
                                           'subject joins each value listed at any point and the curves overlap.'),
 'vis_057_line_survival_related': ('{bind:ENDPOINT} curves for {ent:entity3} by {col:entity2_field}',
                                   'Joins {entity1} to {ent:entity2} on the subject id and plots one curve per '
                                   '{col:entity2_field} value; a subject with several {ent:entity2} records joins a '
                                   'group for each.'),
 'vis_058_line_survival_related_numeric': ('{bind:ENDPOINT} curves for {ent:entity3} by {col:entity2_field}',
                                           'Joins {entity1} to {ent:entity2} on the subject id and cuts '
                                           '{col:entity2_field} into buckets at the supplied thresholds, one curve per '
                                           'bucket.'),
 'vis_059_line_survival_related_multivalue': ('{bind:ENDPOINT} curves for {ent:entity3} by each {col:entity2_field} '
                                              'value',
                                              'Joins {entity1} to {ent:entity2} on the subject id, expands the '
                                              'delimited {col:entity2_field} column, and plots one curve per value; '
                                              'the curves overlap.'),
 'vis_060_line_survival_ever_matching': ('{bind:ENDPOINT} curves for {ent:entity3} by {col:entity2_field}',
                                         'Splits subjects by whether {ent:entity2} ever records one of the named '
                                         '{col:entity2_field} values for them, against everyone else.'),
 'vis_061_line_survival_presence': ('{bind:ENDPOINT} curves for {ent:entity3} by presence in {ent:entity2}',
                                    'Splits subjects by whether {ent:entity2} holds a row for them at all, giving two '
                                    'curves that together cover the whole cohort.'),
 'vis_062_line_survival_presence_2x2': ('{bind:ENDPOINT} curves for {ent:entity4} by presence in {ent:entity2} and '
                                        '{ent:entity3}',
                                        'Splits subjects four ways — {ent:entity2} only, {ent:entity3} only, both, '
                                        'neither — by whether each table holds a row for them.'),
 'vis_063_line_survival_cube': ('{bind:ENDPOINT} curve for {entity}',
                                'Plots the share of subjects still event-free at each {col:dimension1} value, counted '
                                "from the cube's measure; censored time points carry a tick."),
 'vis_064_line_survival_cube_stratified': ('{bind:ENDPOINT} curves for {entity} by {col:dimension3}',
                                           'Plots one curve per {col:dimension3} value, showing the share still '
                                           'event-free at each {col:dimension1}; each subject is counted once within '
                                           'its own stratum.'),
 'vis_065_heatmap_count': ('Heatmap of the number of {entity} by {enc:y} and {enc:x}',
                           'Displays the number of {entity} for each pairing of {enc:y} and {enc:x}, as a grid of '
                           'shaded, labelled cells.'),
 'vis_066_heatmap_count_join': ('Heatmap of the number of {ent:entity2} by {enc:y} and {enc:x}',
                                'Joins {entity1} to {ent:entity2} and counts distinct {ent:entity2} for each pairing '
                                'of {enc:y} and {enc:x}; one with several {entity1} rows under the same {enc:y} counts '
                                'once in that cell.'),
 'vis_067_heatmap_avg': ('Heatmap of {enc:color} by {enc:y} and {enc:x}',
                         'Displays the mean {field:color} for each pairing of {enc:y} and {enc:x}, as a grid of shaded '
                         'cells.'),
 'vis_068_heatmap_basic': ('{enc:color} by {enc:x} and {enc:y}',
                           'Displays {enc:color} for each pairing of {enc:x} and {enc:y}, as a grid of shaded, '
                           'labelled cells.'),
 'vis_069_grouped_scatter_by_color': ('Scatterplot of {enc:x} and {enc:y} by {enc:color}',
                                      'Displays a point for each {entity:one}, positioned by {enc:x} and {enc:y} and '
                                      'coloured by {enc:color}.'),
 'vis_070_histogram_distribution': ('Histogram of {col:field}',
                                    'Displays how many {entity} fall into each range of {col:field}, as adjacent '
                                    'bars.'),
 'vis_071_histogram_histogram_stacked': ('Histogram of {col:field1} by {enc:color}',
                                         'Displays how many {entity} fall into each range of {col:field1}, with each '
                                         'bar split by {enc:color}.'),
 'vis_072_area_density': ('Density plot of {enc:x}',
                          'Displays where {entity} concentrate across {enc:x}, as a smooth curve.'),
 'vis_073_dot_distribution': ('Dot plot of {enc:x}',
                              'Displays a point for each {entity:one} along a single {enc:x} axis.'),
 'vis_074_grouped_area_density': ('Density plot of {enc:x} by {enc:color}',
                                  'Displays where {entity} concentrate across {enc:x}, as one overlapping curve per '
                                  '{enc:color} category.'),
 'vis_075_grouped_dot_distribution': ('Dot plot of {enc:x} by {enc:y}',
                                      'Displays a point for each {entity:one} along {enc:x}, with one row per {enc:y} '
                                      'category.'),
 'vis_076_table_count_null_nonnull': ('Table of {enc:text} completeness',
                                      'Displays how many {entity} have a value for {field:text}, and what percentage '
                                      'of them that is.'),
 'vis_077_table_count_null': ('Table of missing {enc:text} values',
                              'Displays how many {entity} are missing {field:text}, and what percentage of them that '
                              'is.'),
 'vis_078_stacked_bar_horiz_stacked': ('{enc:x} by {enc:y} and {enc:color}',
                                       'Displays {enc:x} for each {enc:y} category as horizontal bars, split by '
                                       '{enc:color}.'),
 'vis_079_stacked_bar_horiz_grouped': ('{enc:x} by {enc:y} and {enc:yOffset}',
                                       'Displays {enc:x} for each {enc:y} category as horizontal bars, placed side by '
                                       'side for each {enc:yOffset}.'),
 'vis_080_stacked_bar_proportion_horiz_stacked_normalized': ('Normalized bar chart of {enc:color} within {enc:y}',
                                                             'Displays what share of {bind:M} in each {enc:y} category '
                                                             'falls into each {enc:color} value, as horizontal bars '
                                                             'scaled to 100%.'),
 'vis_081_barchart_count_contains': ('Number of {entity} whose {col:field} contains “{col:value1}”',
                                     'Displays how many {entity} have a {col:field} containing “{col:value1}” '
                                     '(ignoring case) and how many do not. A missing {col:field} counts as not '
                                     'containing it.'),
 'vis_082_heatmap_count_multivalue': ('Heatmap of the number of {entity} by {enc:y} and individual {enc:x}',
                                      'Splits each {enc:x} into its individual values and displays the number of '
                                      '{entity} for each pairing of {enc:y} and value; a record listing several values '
                                      'counts once under each.'),
 'vis_083_heatmap_subjects_multivalue_join': ('Heatmap of subjects by {enc:y} and individual {enc:x}',
                                              'Splits each {enc:x} into its individual values, joins {entity1} to '
                                              '{ent:entity2} on the subject id, and displays the number of distinct '
                                              'subjects for each pairing of {enc:y} and value.'),
 'vis_084_heatmap_row_percentage': ('Heatmap of {enc:x} as a percentage of unique subjects per {enc:y}',
                                    'Displays, for each {enc:y}, what percentage of its unique subjects (by '
                                    '{col:field3}) have each {enc:x}. A subject with several {enc:x} values counts '
                                    'under each, so a row can exceed 100%.'),
 'vis_085_heatmap_count_subjects': ('Heatmap of unique subjects by {enc:y} and {enc:x}',
                                    'Displays the number of unique subjects (by {col:field3}) for each pairing of '
                                    '{enc:y} and {enc:x}. A subject with several {enc:x} values counts once under '
                                    'each.')}
