"""Plugin tools: views a host app adds to the chat, declared by the client.

A plugin (a separate frontend package such as ``udi-chronicle``) ships its own
tool definitions, and the chat sends them with each completions request as
``pluginTools``. The orchestrator offers them to the model next to the built-in
tools, validates the model's arguments against the declared schema, and returns
the call to the client unexecuted: the plugin, not the server, renders it.

This module is the trust boundary for those definitions. The client already
controls the messages, so a tool description is no new kind of input, but a
parameters schema is evaluated *on the server* by jsonschema, which brings
three risks a plain string never had:

- **SSRF.** jsonschema resolves a remote ``$ref`` by fetching it over HTTP
  (``jsonschema.validators._warn_for_remote_retrieve``), so a schema could make
  the server request any URL, including cloud metadata endpoints. Only local
  ``#...`` references are accepted, and runtime validators are built with an
  empty ``referencing.Registry`` so a missed one still cannot be fetched.
- **ReDoS.** ``pattern``/``patternProperties`` run Python's ``re``, which has no
  timeout, against arguments the model writes. Both are refused.
- **Recursion.** Nesting is capped at :data:`MAX_SCHEMA_DEPTH`.
"""

import copy
import re
from typing import TYPE_CHECKING, Any

from jsonschema import Draft202012Validator
from jsonschema.exceptions import SchemaError
from referencing import Registry
from referencing.exceptions import Unresolvable

from udiagent.filters import _value_lists
from udiagent.stratify import (
    GROUPING_SCHEMA,
    MAX_GROUPS,
    GroupingError,
    _nominal_groups,
    grouping_kind,
    parse_grouping,
    validate_grouping,
)
from udiagent.tools import INTERNAL_ORCHESTRATOR_TOOLS, ORCHESTRATOR_TOOLS, UI_ACTION_TOOLS

if TYPE_CHECKING:
    from udiagent.models import PluginTool

#: Tool names a plugin may not take, compared casefolded. The orchestrator's
#: own tools, the names it returns to the client, and the internal filter step.
RESERVED_TOOL_NAMES = frozenset(
    name.casefold()
    for name in (
        *(t["function"]["name"] for t in ORCHESTRATOR_TOOLS),
        *INTERNAL_ORCHESTRATOR_TOOLS,
        *(t["function"]["name"] for t in UI_ACTION_TOOLS),
        "RenderVisualization",
        "ApplyFilterOperations",
        "OpenTab",
    )
)

#: OpenAI's function-name alphabet, starting with a letter.
TOOL_NAME_PATTERN = re.compile(r"^[A-Za-z][A-Za-z0-9_-]{0,63}$")

MAX_PLUGIN_TOOLS = 8
MAX_DESCRIPTION_CHARS = 1000
#: The whole `pluginTools` list, serialized. Bounds the tokens plugins add to
#: every routing call.
# ponytail: one cap for all tools; per-tool budgets if a host ever needs more
MAX_PLUGIN_TOOLS_CHARS = 16_000
MAX_SCHEMA_DEPTH = 10

#: Keywords whose value maps names to subschemas (so the keys are not keywords).
_NAME_MAPS = frozenset({"properties", "$defs", "definitions", "dependentSchemas"})
#: Keywords whose value is data, not a schema: never walked.
_DATA_KEYWORDS = frozenset(
    {"enum", "const", "default", "examples", "description", "title", "required"}
)
_REFUSED_KEYWORDS = {
    "$id": "`$id` is not allowed",
    "pattern": "`pattern` is not allowed (no regular expressions in plugin schemas)",
    "patternProperties": "`patternProperties` is not allowed (no regular expressions in plugin schemas)",
}


def _walk(node: Any, depth: int) -> None:
    if depth > MAX_SCHEMA_DEPTH:
        raise ValueError(f"schema nests deeper than {MAX_SCHEMA_DEPTH} levels")
    if isinstance(node, list):
        for item in node:
            _walk(item, depth + 1)
        return
    if not isinstance(node, dict):
        return
    for key, value in node.items():
        if key in _DATA_KEYWORDS:
            continue
        if key in _NAME_MAPS and isinstance(value, dict):
            for sub in value.values():
                _walk(sub, depth + 1)
            continue
        if key in _REFUSED_KEYWORDS:
            raise ValueError(_REFUSED_KEYWORDS[key])
        if key in ("$ref", "$dynamicRef") and not (
            isinstance(value, str) and value.startswith("#")
        ):
            raise ValueError(f"`{key}` must point inside the schema (start with '#')")
        _walk(value, depth + 1)


def check_parameters_schema(parameters: Any) -> dict:
    """Validate a plugin tool's parameters schema; return it without ``$schema``.

    Raises ``ValueError`` (so pydantic reports it as a field error) when the
    schema is not a JSON Schema draft 2020-12 object schema, declares the
    host-reserved ``split_by`` property, or uses a refused keyword.
    """
    if not isinstance(parameters, dict) or parameters.get("type") != "object":
        raise ValueError('must be a JSON Schema with "type": "object"')
    parameters = {k: v for k, v in parameters.items() if k != "$schema"}
    try:
        Draft202012Validator.check_schema(parameters)
    except SchemaError as exc:
        raise ValueError(f"not a valid JSON Schema: {exc.message[:300]}") from None
    properties = parameters.get("properties")
    if isinstance(properties, dict) and "split_by" in properties:
        raise ValueError(
            "`split_by` is reserved: set `split: true` and the host adds it"
        )
    _walk(parameters, 0)
    return parameters


# ---------------------------------------------------------------------------
# Offering and checking a call
# ---------------------------------------------------------------------------

#: Attempts at valid arguments for one plugin call, the first being the
#: routing call's own. Same budget as the filter step.
MAX_PLUGIN_ATTEMPTS = 3

PLUGIN_RETRY_CLOSING = (
    "Call the tool again with those problems fixed. Keep every argument that "
    "was not named above exactly as it was."
)

#: Errors reported per attempt; more only lengthen the retry prompt.
_MAX_ARGUMENT_ERRORS = 5


#: The host-standard argument a ``split: true`` view takes. The client turns it
#: into one cohort per value (or per group of `grouping`) before rendering, so
#: plugins never implement splitting themselves. Same grouping shape, and the
#: same at-most-10 rule, as stratified charts (`udiagent.stratify`).
SPLIT_BY = "split_by"
SPLIT_BY_SCHEMA = {
    "type": "object",
    "description": (
        "OPTIONAL. Compare cohorts: one per value of this column, or one per "
        "group in `grouping`. Omit to show everyone the current filters keep "
        "as one cohort."
    ),
    "properties": {
        "entity": {"type": "string", "description": "The table holding the column."},
        "field": {"type": "string", "description": "The column to split by."},
        "grouping": GROUPING_SCHEMA,
    },
    "required": ["entity", "field"],
    "additionalProperties": False,
}


def model_tool(tool: "PluginTool") -> dict:
    """The OpenAI function definition offered to the model.

    Built field by field rather than passed through, so no other key the
    client sends (``strict``, say) reaches the model call. A ``split`` view
    gets the optional ``split_by`` argument added; it is never required.
    """
    parameters = tool.parameters
    if tool.split:
        parameters = copy.deepcopy(parameters)
        parameters.setdefault("properties", {})[SPLIT_BY] = SPLIT_BY_SCHEMA
    return {
        "type": "function",
        "function": {
            "name": tool.name,
            "description": tool.description,
            "parameters": parameters,
        },
    }


def validate_arguments(tool: "PluginTool", args: dict) -> list[str]:
    """Why ``args`` does not fit the tool's schema; empty when it does.

    The validator gets an empty registry: a remote reference the boundary
    somehow missed fails to resolve instead of being fetched.
    """
    errors = []
    if SPLIT_BY in args and not getattr(tool, "split", False):
        errors.append(f"{SPLIT_BY}: this view takes no {SPLIT_BY}")
    # `split_by` is the host's argument, checked by `validate_split_by`; the
    # plugin's own schema (often additionalProperties: false) never sees it.
    declared = {k: v for k, v in args.items() if k != SPLIT_BY}
    validator = Draft202012Validator(tool.parameters, registry=Registry())
    try:
        found = sorted(
            validator.iter_errors(declared), key=lambda e: list(map(str, e.path))
        )
    except Unresolvable as exc:
        return [f"the view's schema has a reference that does not resolve: {exc}"[:300]]
    for error in found[:_MAX_ARGUMENT_ERRORS]:
        where = ".".join(map(str, error.path)) or "arguments"
        errors.append(f"{where}: {error.message}"[:300])
    return errors


def plugin_failure_args(tool: "PluginTool", errors: list[str]) -> dict:
    """FreeTextExplain arguments for a plugin call that never validated."""
    lines = [f"I could not open the {tool.name} view: its settings did not fit."]
    lines += [f"• {e}" for e in errors]
    lines.append("Try asking again, naming what you want the view to show.")
    return {"response_type": "general", "text": lines, "has_structured_elements": False}


def validate_split_by(split_by: Any, schema: dict, data_domains: Any) -> list[str]:
    """Why a ``split_by`` argument cannot be resolved into cohorts; empty if it can.

    ``schema`` is the parsed request schema (``vis_generate._parse_request_schema``).
    An empty one skips the checks, as the filter step does: nothing to check
    against is not an error.
    """
    if not isinstance(split_by, dict):
        return [f"{SPLIT_BY} must be an object with 'entity' and 'field'"]
    entities = schema.get("entities") or {}
    if not entities:
        return []
    entity, field = split_by.get("entity"), split_by.get("field")
    if entity not in entities:
        return [f"{SPLIT_BY}.entity: no table {entity!r}. Tables: {', '.join(entities)}"]
    fields = entities[entity].get("fields") or {}
    if field not in fields:
        names = list(fields)
        listed = ", ".join(names[:40]) + ("…" if len(names) > 40 else "")
        return [f"{SPLIT_BY}.field: no column {field!r} on {entity!r}. Columns: {listed}"]

    try:
        grouping = parse_grouping(split_by.get("grouping"))
    except GroupingError as exc:
        return [f"{SPLIT_BY}.grouping: {exc}"]
    field_type = fields[field].get("type")
    cardinality = fields[field].get("cardinality")
    if grouping is None:
        if field_type == "quantitative":
            return [
                f"{SPLIT_BY}: {field!r} is a number, so it has no categories to split "
                'by. Add a quantitative grouping with cut points, e.g. {"type": '
                '"quantitative", "cuts": [5]}.'
            ]
        if isinstance(cardinality, int) and cardinality > MAX_GROUPS:
            return [
                f"{SPLIT_BY}: {field!r} has {cardinality} values, more than the "
                f"{MAX_GROUPS} cohorts allowed. Add a nominal grouping that combines "
                "them into named groups."
            ]
        return []

    errors = [f"{SPLIT_BY}.grouping: {e}" for e in validate_grouping(grouping, field_type)]
    if errors or grouping_kind(grouping) != "nominal":
        return errors
    known = _value_lists(data_domains).get((entity, field))
    if known:
        # Imported here: vis_generate is heavy and imports this module's peers.
        from udiagent.vis_generate import _missing_value_error

        for _label, values in _nominal_groups(grouping):
            for value in values:
                if value not in known:
                    errors.append(
                        f"{SPLIT_BY}.grouping: "
                        + _missing_value_error(
                            str(value), field, entity, known, "so its group would be empty"
                        )
                    )
    return errors


def normalize_split_by(args: dict) -> dict:
    """``args`` with ``split_by.grouping`` parsed into an object, or dropped if empty.

    The model may send the grouping as a JSON string or as an empty value;
    the client gets one shape. Call only on arguments that validated.
    """
    split_by = args.get(SPLIT_BY)
    if not isinstance(split_by, dict) or "grouping" not in split_by:
        return args
    grouping = parse_grouping(split_by["grouping"])
    rest = {k: v for k, v in split_by.items() if k != "grouping"}
    return {**args, SPLIT_BY: rest if grouping is None else {**rest, "grouping": grouping}}
