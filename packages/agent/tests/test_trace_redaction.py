"""Redacted LangFuse traces: a user who keeps their conversations out of LangFuse.

A redacted turn is still traced, so it counts toward sessions, usage and cost,
but every observation's input, output and metadata is replaced. The chat asks
for it with ``X-Trace-Content: redacted``; ``langfuse_redact_content`` asks for
it on every turn. The response echoes what was recorded, so the chat can tell
when an older agent, or a proxy that dropped the header, recorded it in full.
"""

import contextlib
import json
import os
import subprocess
import sys
import textwrap
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

import pytest
from starlette.testclient import TestClient

from udiagent.agent import REDACTED, REDACTED_TAG, UDIAgent, _redact_mask
from udiagent.api import redacts_trace
from udiagent.orchestrator import Orchestrator, OrchestratorResult, Usage

SRC = os.path.join(os.path.dirname(__file__), "..", "src")


@pytest.mark.parametrize(
    ("header", "redacted"),
    [(None, False), ("full", False), (" Full ", False), ("redacted", True), ("yes", True)],
)
def test_header_values_fail_closed(header, redacted):
    assert redacts_trace(header) is redacted


def test_mask_hides_content_only_inside_a_redacted_trace():
    agent = UDIAgent.__new__(UDIAgent)
    agent._langfuse_client = MagicMock()

    with patch("langfuse.propagate_attributes") as propagate:
        with agent.trace(session_id="conv-1", redact=True):
            assert _redact_mask(data={"messages": "patient"}) == REDACTED
        assert _redact_mask(data="after") == "after"
        with agent.trace(session_id="conv-1"):
            assert _redact_mask(data="full") == "full"

    assert propagate.call_args_list[0].kwargs == {
        "session_id": "conv-1",
        "tags": [REDACTED_TAG],
    }
    assert propagate.call_args_list[1].kwargs == {"session_id": "conv-1"}


def test_the_real_sdk_masks_content_but_keeps_usage():
    """Against the installed langfuse, in a fresh interpreter: conftest
    replaces the package with a mock, and this guards an SDK upgrade."""
    script = textwrap.dedent(
        """
        import json, os, sys
        sys.path.insert(0, sys.argv[1])
        from udiagent.agent import UDIAgent

        agent = UDIAgent(
            gpt_model_name="m",
            openai_api_key="sk-test",
            langfuse_public_key="pk-udiagent-redaction-test",
            langfuse_secret_key="sk-udiagent-redaction-test",
            langfuse_host="http://127.0.0.1:9",
        )
        out = []
        for redact in (True, False):
            with agent.trace(session_id="conv-1", redact=redact):
                gen = agent._langfuse_client.start_observation(
                    as_type="generation", name="g", input="secret-input", model="m"
                )
                gen.update(output="secret-output", usage_details={"input": 3, "output": 2})
                out.append({k: str(v) for k, v in gen._otel_span.attributes.items()})
                gen.end()
        print(json.dumps(out))
        sys.stdout.flush()
        os._exit(0)  # skip the exit-time flush to the unreachable host
        """
    )
    run = subprocess.run(
        [sys.executable, "-c", script, SRC], capture_output=True, text=True, timeout=60
    )
    assert run.returncode == 0, run.stderr
    redacted, full = json.loads(run.stdout.strip().splitlines()[-1])

    assert redacted["langfuse.observation.input"] == REDACTED
    assert redacted["langfuse.observation.output"] == REDACTED
    assert "secret" not in json.dumps(redacted)
    for kept in ("langfuse.observation.usage_details", "langfuse.observation.model.name", "session.id"):
        assert redacted[kept] == full[kept]
    assert REDACTED_TAG in redacted["langfuse.trace.tags"]
    assert full["langfuse.observation.input"] == "secret-input"


@pytest.mark.parametrize(
    ("requested", "always", "redacted"),
    [(False, False, False), (True, False, True), (False, True, True)],
)
def test_orchestrator_redacts_on_request_or_always(requested, always, redacted):
    traced = []
    agent = SimpleNamespace(
        langfuse_redact_content=always,
        trace=lambda **kw: traced.append(kw) or contextlib.nullcontext(),
    )
    orchestrator = Orchestrator(agent=agent)
    with patch.object(orchestrator, "_run", return_value=None):
        orchestrator.run([], "{}", "[]", session_id="conv-1", redact_trace=requested)
    assert traced == [{"session_id": "conv-1", "redact": redacted}]


COMPLETION = {"messages": [{"role": "user", "content": "hi"}], "dataSchema": "{}", "dataDomains": "[]"}


@pytest.mark.parametrize(
    ("header", "langfuse", "always", "redact_trace", "echo"),
    [
        ({}, MagicMock(), False, False, "full"),
        ({"X-Trace-Content": "redacted"}, MagicMock(), False, True, "redacted"),
        ({}, MagicMock(), True, False, "redacted"),
        ({"X-Trace-Content": "redacted"}, None, False, True, "off"),
    ],
)
def test_completions_reads_the_header_and_echoes_what_was_recorded(
    header, langfuse, always, redact_trace, echo
):
    with patch.object(UDIAgent, "__init__", lambda self, **kwargs: None):
        import udiagent.server.app as server_app

        agent = UDIAgent.__new__(UDIAgent)
        agent.gpt_model = MagicMock()
        agent.gpt_model_name = "gpt-test"
        agent._langfuse_client = langfuse
        agent.langfuse_redact_content = always
        server_app.agent = agent
        server_app.orchestrator.agent = agent

        calls = []

        def fake_run(**kwargs):
            calls.append(kwargs)
            return OrchestratorResult(tool_calls=[], orchestrator_choice="explain", usage=Usage())

        with patch.object(server_app.orchestrator, "run", fake_run):
            resp = TestClient(server_app.app).post(
                "/v1/yac/completions",
                json=COMPLETION,
                headers={"Authorization": "Bearer dev", **header},
            )

    assert resp.status_code == 200
    assert calls[0]["redact_trace"] is redact_trace
    assert resp.headers["X-Trace-Content"] == echo


def test_the_echo_is_readable_cross_origin():
    import udiagent.server.app as server_app

    with patch.object(server_app.orchestrator, "run") as run:
        run.return_value = OrchestratorResult(
            tool_calls=[], orchestrator_choice="explain", usage=Usage()
        )
        resp = TestClient(server_app.app).post(
            "/v1/yac/completions",
            json=COMPLETION,
            headers={"Authorization": "Bearer dev", "Origin": "https://host.example"},
        )
    assert "x-trace-content" in resp.headers["access-control-expose-headers"].lower()
