"""The `pluginTools` request field: what a client may declare.

Plugin tool schemas are evaluated on the server, so the request boundary refuses
anything that could make jsonschema fetch a URL, run a regular expression the
model controls, or recurse without bound (see `udiagent.plugins`).
"""

from unittest.mock import MagicMock

import pytest
from pydantic import ValidationError

from udiagent.models import YACCompletionRequest

BASE = {"messages": [], "dataSchema": "{}", "dataDomains": "{}"}


def _tool(**overrides):
    tool = {
        "name": "chronicle_timeline",
        "description": "Patient timelines for the current cohort.",
        "parameters": {
            "type": "object",
            "properties": {"view": {"type": "string", "enum": ["single", "multi", "km"]}},
            "additionalProperties": False,
        },
    }
    tool.update(overrides)
    return tool


def _request(*tools):
    return YACCompletionRequest.model_validate({**BASE, "pluginTools": list(tools)})


def _errors(*tools) -> str:
    with pytest.raises(ValidationError) as caught:
        _request(*tools)
    return str(caught.value)


def test_absent_means_no_plugin_tools():
    assert YACCompletionRequest.model_validate(BASE).pluginTools == []


def test_a_valid_tool_is_accepted_and_its_schema_uri_dropped():
    params = {**_tool()["parameters"], "$schema": "https://json-schema.org/draft/2020-12/schema"}
    tool = _request(_tool(parameters=params, split=True)).pluginTools[0]
    assert tool.split is True
    assert "$schema" not in tool.parameters


@pytest.mark.parametrize(
    "name",
    [
        "FilterData",
        "filterdata",
        "OpenTab",
        "RenderVisualization",
        "ListFieldValues",
        "UpdateDashboard",
        "resetconversation",
    ],
)
def test_built_in_names_are_reserved(name):
    assert "built-in tool" in _errors(_tool(name=name))


@pytest.mark.parametrize("name", ["", "1view", "has space", "a" * 65, "dot.name"])
def test_names_outside_the_function_name_alphabet_are_refused(name):
    assert "must start with a letter" in _errors(_tool(name=name))


def test_duplicate_names_are_refused_case_insensitively():
    assert "declared twice" in _errors(_tool(), _tool(name="Chronicle_Timeline"))


def test_at_most_eight_tools():
    tools = [_tool(name=f"view_{i}") for i in range(9)]
    assert "at most 8" in _errors(*tools)


def test_the_serialized_list_is_capped():
    tools = [_tool(name=f"view_{i}", description="x" * 1000) for i in range(8)]
    big = {
        "type": "object",
        "properties": {f"p{j}": {"type": "string", "description": "y" * 900} for j in range(2)},
    }
    tools = [{**t, "parameters": big} for t in tools]
    assert "characters serialized" in _errors(*tools)


def test_descriptions_are_capped():
    assert "1000" in _errors(_tool(description="x" * 1001))


@pytest.mark.parametrize(
    "parameters, message",
    [
        ({"type": "string"}, '"type": "object"'),
        ([], "valid dictionary"),
        ({"type": "object", "properties": {"x": {"type": 5}}}, "not a valid JSON Schema"),
        (
            {"type": "object", "properties": {"split_by": {"type": "object"}}},
            "`split_by` is reserved",
        ),
        (
            {"type": "object", "properties": {"x": {"$ref": "http://169.254.169.254/latest"}}},
            "must point inside the schema",
        ),
        (
            {"type": "object", "properties": {"x": {"$dynamicRef": "https://example.com/s"}}},
            "must point inside the schema",
        ),
        ({"type": "object", "$id": "https://example.com/s"}, "`$id` is not allowed"),
        (
            {"type": "object", "properties": {"x": {"type": "string", "pattern": "(a+)+$"}}},
            "`pattern` is not allowed",
        ),
        (
            {"type": "object", "patternProperties": {"^a": {"type": "string"}}},
            "`patternProperties` is not allowed",
        ),
    ],
)
def test_unsafe_or_invalid_schemas_are_refused(parameters, message):
    assert message in _errors(_tool(parameters=parameters))


def test_deep_nesting_is_refused():
    schema: dict = {"type": "string"}
    for _ in range(12):
        schema = {"type": "object", "properties": {"x": schema}}
    assert "nests deeper" in _errors(_tool(parameters=schema))


def test_keyword_names_used_as_property_names_are_fine():
    params = {
        "type": "object",
        "properties": {"pattern": {"type": "string"}, "$id": {"type": "string"}},
        "$defs": {"pattern": {"type": "string"}},
        "required": ["pattern"],
    }
    assert _request(_tool(parameters=params)).pluginTools[0].parameters == params


def test_a_local_ref_is_fine():
    params = {
        "type": "object",
        "$defs": {"view": {"type": "string", "enum": ["single", "multi"]}},
        "properties": {"view": {"$ref": "#/$defs/view"}},
    }
    assert _request(_tool(parameters=params)).pluginTools[0].parameters == params


def test_data_keywords_are_not_walked_as_schemas():
    params = {
        "type": "object",
        "properties": {"x": {"const": {"pattern": "literal"}, "default": {"$id": "y"}}},
    }
    assert _request(_tool(parameters=params)).pluginTools


def test_a_host_gets_a_bad_plugin_tool_as_a_bad_request():
    from udiagent.api import EndpointError, completions

    body = {**BASE, "pluginTools": [_tool(name="FilterData")]}
    with pytest.raises(EndpointError) as caught:
        completions(MagicMock(), body)
    assert caught.value.status == 422
    assert caught.value.code == "bad_request"
    assert any(e.startswith("pluginTools.0.name") for e in caught.value.errors)
