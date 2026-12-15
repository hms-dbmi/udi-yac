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

import re
from typing import Any

from jsonschema import Draft202012Validator
from jsonschema.exceptions import SchemaError

from udiagent.tools import INTERNAL_ORCHESTRATOR_TOOLS, ORCHESTRATOR_TOOLS, UI_ACTION_TOOLS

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
