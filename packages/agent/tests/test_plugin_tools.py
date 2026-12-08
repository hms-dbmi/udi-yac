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


# --- offering plugin tools and handling their calls ------------------------------

import contextlib  # noqa: E402
import copy  # noqa: E402
import json  # noqa: E402
from types import SimpleNamespace  # noqa: E402
from unittest.mock import patch  # noqa: E402

from udiagent.models import PluginTool  # noqa: E402
from udiagent.orchestrator import Orchestrator, OrchestratorResult, Usage  # noqa: E402
from udiagent.plugins import model_tool, validate_arguments  # noqa: E402
from udiagent.tools import ORCHESTRATOR_TOOLS, UI_ACTION_TOOLS  # noqa: E402

#: The built-in tools a request without issue reporting is offered, in order.
BUILT_INS = [
    t["function"]["name"]
    for t in [*ORCHESTRATOR_TOOLS, *UI_ACTION_TOOLS]
    if t["function"]["name"] != "OfferIssueReport"
]

TIMELINE = PluginTool.model_validate(_tool())


def _call(call_id, name, arguments):
    return SimpleNamespace(
        id=call_id,
        type="function",
        function=SimpleNamespace(name=name, arguments=json.dumps(arguments)),
    )


def _reply(*tool_calls):
    message = SimpleNamespace(tool_calls=list(tool_calls) or None, content=None)
    return SimpleNamespace(choices=[SimpleNamespace(message=message)], usage=None)


def _text(content):
    message = SimpleNamespace(tool_calls=None, content=content)
    return SimpleNamespace(choices=[SimpleNamespace(message=message)], usage=None)


REBUFF_TEXT = '{"message": "no", "suggestions": []}'


class _Client:
    """Plays back one reply per completion call and records every call's kwargs."""

    def __init__(self, replies):
        self.replies = list(replies)
        self.calls = []
        self.chat = SimpleNamespace(completions=SimpleNamespace(create=self._create))

    def _create(self, **kwargs):
        self.calls.append(copy.deepcopy(kwargs))
        return self.replies.pop(0)


def _run(replies, plugin_tools=(TIMELINE,), orchestrator=None):
    client = _Client(replies)
    agent = SimpleNamespace(
        gpt_model_name="test-model",
        _get_gpt_client=lambda _key=None: client,
        create_completion=lambda c, **kw: c.chat.completions.create(**kw),
        trace=lambda **_kw: contextlib.nullcontext(),
    )
    orchestrator = orchestrator or Orchestrator(agent=agent)
    orchestrator.agent = agent
    result = orchestrator.run(
        [{"role": "user", "content": "show patient timelines"}],
        json.dumps({"resources": []}),
        "[]",
        plugin_tools=plugin_tools,
    )
    return result, client


def _names(call_kwargs):
    return [t["function"]["name"] for t in call_kwargs["tools"]]


def test_without_plugins_the_tools_and_prompt_are_unchanged():
    _, bare = _run([_reply(_call("c", "Rebuff", {})), _text(REBUFF_TEXT)], plugin_tools=())
    assert _names(bare.calls[0]) == BUILT_INS
    assert "Views from the host app" not in bare.calls[0]["messages"][0]["content"]


def test_plugin_tools_follow_the_built_ins_and_the_prompt_names_them():
    _, client = _run([_reply(_call("c", "chronicle_timeline", {"view": "multi"}))])
    sent = client.calls[0]
    assert _names(sent)[-1] == "chronicle_timeline"
    assert _names(sent)[:-1] == BUILT_INS
    system = sent["messages"][0]["content"]
    assert "## Views from the host app" in system and "`chronicle_timeline`" in system


def test_a_valid_call_comes_back_unexecuted_after_one_model_call():
    result, client = _run([_reply(_call("c", "chronicle_timeline", {"view": "km"}))])
    assert result.tool_calls == [
        {"name": "chronicle_timeline", "arguments": {"view": "km"}, "meta": {"plugin": True}}
    ]
    assert result.orchestrator_choice == "render-visualization"
    assert len(client.calls) == 1


def test_bad_arguments_are_retried_with_only_that_tool_and_the_rejection_replayed():
    result, client = _run(
        [
            _reply(_call("c1", "chronicle_timeline", {"view": "sideways"})),
            _reply(_call("c2", "chronicle_timeline", {"view": "single"})),
        ]
    )
    assert result.tool_calls[0]["arguments"] == {"view": "single"}
    retry = client.calls[1]
    assert retry["tools"] == [model_tool(TIMELINE)]
    assert retry["tool_choice"] == "required"
    replayed = json.dumps(retry["messages"][-2:])
    assert "sideways" in replayed and "is not one of" in replayed


def test_arguments_that_never_fit_become_an_explanation():
    bad = _reply(_call("c", "chronicle_timeline", {"view": "sideways"}))
    result, client = _run([bad, copy.deepcopy(bad), copy.deepcopy(bad)])
    assert len(client.calls) == 3
    [explain] = result.tool_calls
    assert explain["name"] == "FreeTextExplain"
    assert "chronicle_timeline" in explain["arguments"]["text"][0]


def test_a_plugin_call_with_a_filter_counts_as_both():
    orchestrator = Orchestrator.__new__(Orchestrator)
    Orchestrator.__init__(orchestrator, agent=SimpleNamespace())
    orchestrator._handle_filter_data = lambda *a, **k: {"name": "FilterData", "arguments": {}}
    result, _ = _run(
        [
            _reply(
                _call("c1", "FilterData", {"request": "medulloblastoma"}),
                _call("c2", "chronicle_timeline", {"view": "multi"}),
            )
        ],
        orchestrator=orchestrator,
    )
    assert [c["name"] for c in result.tool_calls] == ["FilterData", "chronicle_timeline"]
    assert result.orchestrator_choice == "both"


def test_the_capability_lists_include_plugin_views():
    result, client = _run(
        [
            _reply(_call("c", "Rebuff", {"user_request": "x", "reason": "y"})),
            _text(REBUFF_TEXT),
        ]
    )
    assert "chronicle_timeline: Patient timelines" in client.calls[1]["messages"][0]["content"]


def test_argument_validation_never_fetches_a_remote_reference():
    sneaky = SimpleNamespace(
        name="sneaky", parameters={"$ref": "http://169.254.169.254/latest/meta-data"}
    )
    with patch("urllib.request.urlopen", side_effect=AssertionError("fetched")) as urlopen:
        errors = validate_arguments(sneaky, {})
    urlopen.assert_not_called()
    assert errors and "does not resolve" in errors[0]


def test_the_server_forwards_plugin_tools_to_the_orchestrator():
    from udiagent.api import completions

    seen = {}

    def run(**kwargs):
        seen.update(kwargs)
        return OrchestratorResult(tool_calls=[], usage=Usage())

    agent = SimpleNamespace(
        gpt_model=MagicMock(), gpt_model_name="gpt-test", use_bedrock=False, langfuse_enabled=False
    )
    completions(SimpleNamespace(agent=agent, run=run), {**BASE, "pluginTools": [_tool()]})
    assert [t.name for t in seen["plugin_tools"]] == ["chronicle_timeline"]

    seen.clear()
    completions(SimpleNamespace(agent=agent, run=run), BASE)
    assert "plugin_tools" not in seen


def test_an_echoed_plugin_call_reads_as_an_ordinary_tool_call():
    from udiagent.messages import normalize_tool_calls

    history = [
        {"role": "user", "content": "timelines"},
        {
            "role": "assistant",
            "content": None,
            # As the chat echoes it: the call it received, meta and all.
            "tool_calls": [
                {
                    "name": "chronicle_timeline",
                    "arguments": {"view": "multi"},
                    "meta": {"plugin": True},
                }
            ],
        },
    ]
    shown = normalize_tool_calls(history)
    assert shown[1]["tool_calls"][0] == {
        "id": "call_1_0",
        "type": "function",
        "function": {"name": "chronicle_timeline", "arguments": json.dumps({"view": "multi"})},
    }
    assert shown[2] == {"role": "tool", "tool_call_id": "call_1_0", "content": "OK"}


# --- split_by ----------------------------------------------------------------------

from pathlib import Path  # noqa: E402

from udiagent.plugins import (  # noqa: E402
    SPLIT_BY_SCHEMA,
    normalize_split_by,
    validate_split_by,
)
from udiagent.vis_generate import _parse_request_schema  # noqa: E402

PCX_PACKAGE = (
    Path(__file__).resolve().parents[3] / "sample-data" / "pcx" / "datapackage.json"
).read_text()
PCX = _parse_request_schema(PCX_PACKAGE)
DOMAINS = json.dumps(
    [
        {
            "entity": "Demographics",
            "field": "gender",
            "type": "point",
            "domain": {"values": ["Male", "Female"]},
        }
    ]
)
SPLIT_TIMELINE = PluginTool.model_validate(_tool(split=True))


def _split_errors(split_by):
    return validate_split_by(split_by, PCX, DOMAINS)


def test_split_views_get_the_optional_split_by_argument():
    params = model_tool(SPLIT_TIMELINE)["function"]["parameters"]
    assert params["properties"]["split_by"] == SPLIT_BY_SCHEMA
    assert "split_by" not in params.get("required", [])
    # The declared schema itself is left alone.
    assert "split_by" not in SPLIT_TIMELINE.parameters["properties"]
    assert "split_by" not in model_tool(TIMELINE)["function"]["parameters"]["properties"]


def test_split_by_is_not_checked_against_the_plugins_own_schema():
    # additionalProperties: false in the declared schema must not refuse it.
    assert validate_arguments(SPLIT_TIMELINE, {"view": "km", "split_by": {}}) == []


def test_a_view_without_split_refuses_split_by():
    assert validate_arguments(TIMELINE, {"split_by": {"entity": "Demographics"}}) == [
        "split_by: this view takes no split_by"
    ]


def test_a_nominal_column_splits_without_a_grouping():
    assert _split_errors({"entity": "Demographics", "field": "gender"}) == []


@pytest.mark.parametrize(
    "split_by, message",
    [
        ("gender", "must be an object"),
        ({"entity": "Nope", "field": "gender"}, "no table 'Nope'"),
        ({"entity": "Demographics", "field": "sex"}, "no column 'sex' on 'Demographics'"),
        (
            {"entity": "Patient", "field": "age_at_vital_status_days"},
            "is a number",
        ),
        ({"entity": "Demographics", "field": "research_id"}, "more than the 10 cohorts"),
        (
            {"entity": "Demographics", "field": "gender", "grouping": "{not json"},
            "split_by.grouping: grouping is not valid JSON",
        ),
        (
            {
                "entity": "Demographics",
                "field": "gender",
                "grouping": {"type": "quantitative", "cuts": [5]},
            },
            "the field is nominal",
        ),
        (
            {
                "entity": "Demographics",
                "field": "gender",
                "grouping": {"type": "nominal", "groups": [{"label": "F", "values": ["female"]}]},
            },
            "but 'Female' does",
        ),
    ],
)
def test_split_by_errors_name_the_problem(split_by, message):
    errors = _split_errors(split_by)
    assert errors and message in errors[0], errors


def test_a_number_cut_into_groups_is_fine():
    split = {
        "entity": "Patient",
        "field": "age_at_vital_status_days",
        "grouping": {"type": "quantitative", "cuts": [1825]},
    }
    assert _split_errors(split) == []


def test_an_empty_schema_skips_the_checks():
    assert validate_split_by({"entity": "X", "field": "y"}, {"entities": {}}, "[]") == []


def test_the_grouping_reaches_the_client_as_an_object_or_not_at_all():
    grouping = {"type": "quantitative", "cuts": [5]}
    as_string = {"split_by": {"entity": "E", "field": "f", "grouping": json.dumps(grouping)}}
    assert normalize_split_by(as_string)["split_by"]["grouping"] == grouping
    empty = {"view": "km", "split_by": {"entity": "E", "field": "f", "grouping": ""}}
    assert normalize_split_by(empty) == {"view": "km", "split_by": {"entity": "E", "field": "f"}}


def _run_split(replies):
    client = _Client(replies)
    agent = SimpleNamespace(
        gpt_model_name="test-model",
        _get_gpt_client=lambda _key=None: client,
        create_completion=lambda c, **kw: c.chat.completions.create(**kw),
        trace=lambda **_kw: contextlib.nullcontext(),
    )
    orchestrator = Orchestrator(agent=agent)
    orchestrator._handle_filter_data = lambda *a, **k: {"name": "FilterData", "arguments": {}}
    result = orchestrator.run(
        [{"role": "user", "content": "timelines for medulloblastoma patients split by sex"}],
        PCX_PACKAGE,
        DOMAINS,
        plugin_tools=(SPLIT_TIMELINE,),
    )
    return result, client


def test_a_cohort_split_by_sex_is_a_filter_plus_a_split_view():
    split = {"entity": "Demographics", "field": "gender", "grouping": "null"}
    result, _ = _run_split(
        [
            _reply(
                _call("c1", "FilterData", {"request": "medulloblastoma"}),
                _call("c2", "chronicle_timeline", {"view": "multi", "split_by": split}),
            )
        ]
    )
    assert result.tool_calls == [
        {"name": "FilterData", "arguments": {}},
        {
            "name": "chronicle_timeline",
            "arguments": {"view": "multi", "split_by": {"entity": "Demographics", "field": "gender"}},
            "meta": {"plugin": True},
        },
    ]
    assert result.orchestrator_choice == "both"


def test_a_bad_split_is_retried_like_any_bad_argument():
    result, client = _run_split(
        [
            _reply(
                _call(
                    "c1",
                    "chronicle_timeline",
                    {"view": "km", "split_by": {"entity": "Demographics", "field": "sex"}},
                )
            ),
            _reply(
                _call(
                    "c2",
                    "chronicle_timeline",
                    {"view": "km", "split_by": {"entity": "Demographics", "field": "gender"}},
                )
            ),
        ]
    )
    assert result.tool_calls[0]["arguments"]["split_by"]["field"] == "gender"
    assert "no column 'sex'" in json.dumps(client.calls[1]["messages"][-2:])
