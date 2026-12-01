"""`OpenTab`: the agent forks the current dashboard tab.

Offered only to clients that send `tabs: true`. The client mints the tab id
and forks the tab, so the server keeps no tab state: it only makes sure the
kept `OpenTab` leads the reply and that there is at most one.
"""

import contextlib
import copy
import json
from types import SimpleNamespace
from unittest.mock import MagicMock

from udiagent.orchestrator import Orchestrator, OrchestratorResult, Usage


def _call(call_id, name, arguments):
    return SimpleNamespace(
        id=call_id,
        type="function",
        function=SimpleNamespace(name=name, arguments=json.dumps(arguments)),
    )


def _reply(*tool_calls):
    message = SimpleNamespace(tool_calls=list(tool_calls), content=None)
    return SimpleNamespace(choices=[SimpleNamespace(message=message)], usage=None)


class _Client:
    def __init__(self, replies):
        self.replies = list(replies)
        self.calls = []
        self.chat = SimpleNamespace(completions=SimpleNamespace(create=self._create))

    def _create(self, **kwargs):
        self.calls.append(copy.deepcopy(kwargs))
        return self.replies.pop(0)


def _run(replies, tabs=True):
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
        [{"role": "user", "content": "put Group 3 in a new tab"}],
        json.dumps({"resources": []}),
        "[]",
        tabs=tabs,
    )
    return result, client


def _tool_names(call_kwargs):
    return [t["function"]["name"] for t in call_kwargs["tools"]]


FILTER = _call("f", "FilterData", {"request": "Group 3"})


def test_open_tab_is_offered_only_to_clients_with_tabs():
    _, without = _run([_reply(FILTER)], tabs=False)
    assert "OpenTab" not in _tool_names(without.calls[0])
    assert "Dashboard tabs" not in without.calls[0]["messages"][0]["content"]

    _, with_tabs = _run([_reply(FILTER)])
    assert _tool_names(with_tabs.calls[0])[-1] == "OpenTab"
    assert "## Dashboard tabs" in with_tabs.calls[0]["messages"][0]["content"]


def test_open_tab_leads_the_reply_whatever_order_the_model_used():
    result, _ = _run([_reply(FILTER, _call("t", "OpenTab", {"title": "Group 3"}))])
    assert result.tool_calls == [
        {"name": "OpenTab", "arguments": {"title": "Group 3"}},
        {"name": "FilterData", "arguments": {}},
    ]
    # The choice describes what goes in the tab, not the tab itself.
    assert result.orchestrator_choice == "get-subset-of-data"


def test_only_one_open_tab_is_kept():
    result, _ = _run(
        [
            _reply(
                _call("t1", "OpenTab", {"title": "First"}),
                _call("t2", "OpenTab", {"title": "Second"}),
                FILTER,
            )
        ]
    )
    assert [c["name"] for c in result.tool_calls] == ["OpenTab", "FilterData"]
    assert result.tool_calls[0]["arguments"] == {"title": "First"}


def test_a_blank_title_gets_a_default_and_a_long_one_is_cut():
    result, _ = _run([_reply(_call("t", "OpenTab", {"title": "  "}), FILTER)])
    assert result.tool_calls[0]["arguments"] == {"title": "New tab"}
    result, _ = _run([_reply(_call("t", "OpenTab", {"title": "x" * 300}), FILTER)])
    assert result.tool_calls[0]["arguments"]["title"] == "x" * 100


def test_the_server_forwards_the_tabs_flag_only_when_set():
    from udiagent.api import completions

    seen = {}

    def run(**kwargs):
        seen.clear()
        seen.update(kwargs)
        return OrchestratorResult(tool_calls=[], usage=Usage())

    agent = SimpleNamespace(
        gpt_model=MagicMock(), gpt_model_name="gpt-test", use_bedrock=False, langfuse_enabled=False
    )
    host = SimpleNamespace(agent=agent, run=run)
    body = {"messages": [], "dataSchema": "{}", "dataDomains": "{}"}
    completions(host, {**body, "tabs": True})
    assert seen["tabs"] is True
    completions(host, body)
    assert "tabs" not in seen
