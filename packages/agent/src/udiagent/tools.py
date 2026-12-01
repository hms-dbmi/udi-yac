"""Orchestrator tool definitions and visualization/filter business logic."""

import copy
import json
import logging

from udiagent.messages import normalize_tool_calls
from udiagent.schema import simplify_data_domains

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Top-level tool definitions (declarative registry)
# ---------------------------------------------------------------------------

#: Looks up a column's values from the domains the client sent. Answered by the
#: agent itself, so both the orchestrator and vis generation offer it.
LIST_FIELD_VALUES_TOOL = {
    "type": "function",
    "function": {
        "name": "ListFieldValues",
        "description": (
            "Look up the values in one column. The Column Values section of your "
            "instructions is only a sample — where it says 'showing N of M', or "
            "lists no values at all, the rest are here. Pass `contains` to search "
            "a long column for the values a user means (e.g. a protocol or a drug) "
            "rather than reading all of it. Call this before telling the user a "
            "value or a category does not exist, and before filtering or grouping "
            "on a value you have not seen spelled out. This does not produce a "
            "chart or any visible output; you will get the values back and can "
            "then continue."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "entity": {
                    "type": "string",
                    "description": "Table name, exactly as the schema spells it.",
                },
                "field": {
                    "type": "string",
                    "description": "Column name, exactly as the schema spells it.",
                },
                "contains": {
                    "type": "string",
                    "description": (
                        "Optional search: only values containing this text, or "
                        "every word of it, ignoring case (e.g. 'ACNS0334' or "
                        "'regimen b'). Omit to list every value."
                    ),
                },
            },
            "required": ["entity", "field"],
            "additionalProperties": False,
        },
    },
}

ORCHESTRATOR_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "Rebuff",
            "description": (
                "Use this tool when the user's request CANNOT be fulfilled by any "
                "other available tool. For example: requests about topics unrelated "
                "to the loaded data, requests for unsupported chart types, or "
                "requests that require capabilities the system does not have."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "user_request": {
                        "type": "string",
                        "description": "The original user query that cannot be fulfilled.",
                    },
                    "reason": {
                        "type": "string",
                        "description": "A brief explanation of why the request cannot be fulfilled.",
                    },
                },
                "required": ["user_request", "reason"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "ClarifyVariable",
            "description": (
                "Use this tool when the user's request references an ambiguous variable "
                "that could match multiple fields or entities in the dataset. For example, "
                "'age' might match 'age_value' in donors or 'sample_age' in samples. "
                "Returns a clarification request with candidate variables for the user "
                "to choose from. Only for ambiguous FIELDS: never use it to ask which "
                "values to filter on — for that, call FilterData and say the values "
                "are not named, which shows the user the field's values to pick from."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "message": {
                        "type": "string",
                        "description": "One or two short sentences saying what is ambiguous and why clarification is needed.",
                    },
                    "ambiguous_variables": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "properties": {
                                "query_term": {
                                    "type": "string",
                                    "description": "The term from the user's request that is ambiguous.",
                                },
                                "candidates": {
                                    "type": "array",
                                    "items": {
                                        "type": "object",
                                        "properties": {
                                            "field_name": {
                                                "type": "string",
                                                "description": "The actual field name in the schema.",
                                            },
                                            "entity": {
                                                "type": "string",
                                                "description": "The dataset entity this field belongs to.",
                                            },
                                        },
                                        "required": ["field_name", "entity"],
                                        "additionalProperties": False,
                                    },
                                    "description": "Candidate fields that could match the ambiguous term.",
                                },
                            },
                            "required": ["query_term", "candidates"],
                            "additionalProperties": False,
                        },
                        "description": "List of ambiguous variables with their candidate matches.",
                    },
                },
                "required": ["message", "ambiguous_variables"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "FreeTextExplain",
            "description": (
                "Use this tool when the user asks an informational question — about "
                "available functionality, datasets, or general system capabilities — "
                "that does NOT require generating a visualization or filtering data. "
                "For example: 'what can I do?', 'what data is available?', 'how many "
                "tables are there?', 'what types of charts can you make?'"
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "user_request": {
                        "type": "string",
                        "description": "The original informational question from the user.",
                    },
                    "response_type": {
                        "type": "string",
                        "enum": ["capabilities", "data_summary", "general"],
                        "description": (
                            "The category of explanation needed: 'capabilities' for what the "
                            "system can do, 'data_summary' for information about loaded datasets, "
                            "'general' for other informational questions."
                        ),
                    },
                },
                "required": ["user_request", "response_type"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "CreateVisualization",
            "description": (
                "Create a data visualization. Supports: bar charts (vertical/horizontal, "
                "with count/min/max/avg/median/sum aggregations), stacked and grouped bar "
                "charts, scatterplots, heatmaps, histograms, CDF line charts, pie/donut "
                "charts, dot strips, density curves, and data tables. Also supports "
                "survival curves — requests for 'survival', 'Kaplan-Meier' or 'KM' plots — "
                "computed from an event-log table (one row per event, with a subject id, an "
                "event-type column and a numeric time column) by pairing a start event with "
                "an end event per subject. These also need a censoring source — a subject-level "
                "table with a status column and the date that status was current, plus the "
                "value meaning 'no event yet' (e.g. 'alive') — which places subjects who "
                "never had the event at the time their follow-up stopped and ticks each one; "
                "the curve is the Kaplan-Meier estimate. The end can be several event types "
                "(event-free survival) or death alone (overall survival). "
                "They can optionally be split into one curve per "
                "category — either by the value the subject had at the start event (the "
                "default, which partitions the cohort) or by every value it ever recorded "
                "(which overlaps) — including per value of a delimited multi-value column, "
                "by a field in another table, or by whether the subject appears in one or "
                "two other tables at all (e.g. treated vs untreated). Can "
                "visualize a single entity or join two related entities. The specific "
                "visualization type will be automatically selected based on the data and "
                "request."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "description": {
                        "type": "string",
                        "description": "A brief natural-language description of what visualization to create.",
                    },
                    "replaces": {
                        "type": "string",
                        "description": (
                            "The chart_id of an open chart this one replaces, when "
                            "the user asked to change or redo that chart ('make it a "
                            "pie chart instead', 'use age, not sex'). The new chart "
                            "takes its place and the old one moves to the memory "
                            "bank, where the user can restore it. Omit it for an "
                            "additional chart ('EFS too', 'also by sex')."
                        ),
                    },
                },
                # No `title`: chart names are built programmatically from the
                # generated spec on the frontend, which is free, deterministic,
                # and cannot drift from what is actually plotted.
                "required": ["description"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "FilterData",
            "description": (
                "Change the active data filters: add a filter (e.g. to Female "
                "donors, or age above 50), change or re-scope one that exists, "
                "remove one, or clear them all. One call covers every filter "
                "change in the request. Also covers questions about subjects "
                "rather than rows, e.g. 'patients who ever had …' or 'donors "
                "with no …'. When the user names a categorical field but not "
                "which values (e.g. 'filter by radiation type'), say so: the "
                "user is shown the field's values to choose from."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "request": {
                        "type": "string",
                        "description": (
                            "The filter change, in the user's terms plus anything "
                            "you have confirmed: the table and column, the exact "
                            "values, which current filter (by id) it changes, and "
                            "whether it is about rows or about subjects such as "
                            "patients."
                        ),
                    },
                },
                "required": ["request"],
                "additionalProperties": False,
            },
        },
    },
    LIST_FIELD_VALUES_TOOL,
    {
        "type": "function",
        "function": {
            "name": "GetVisualizationSpec",
            "description": (
                "Read the full UDI grammar specification of a chart already in this "
                "conversation. Charts made from a template appear in the history as "
                "the template call that produced them (template_tool and "
                "template_args), with the spec itself omitted. Call this when you "
                "need the exact specification — to answer a question about how a "
                "chart was built, what it computes, filters or encodes. You do not "
                "need it to make a new or adjusted chart: start from template_args. "
                "This does not produce any visible output; you will get the spec "
                "back and can then continue."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "chart_id": {
                        "type": "string",
                        "description": (
                            "The chart's chart_id as shown in the history, "
                            'e.g. "chart_1".'
                        ),
                    },
                },
                "required": ["chart_id"],
                "additionalProperties": False,
            },
        },
    },
]

#: Tools the orchestrator answers itself and loops on, rather than returning to
#: the client. They gather context; they are not an outcome of the turn.
INTERNAL_ORCHESTRATOR_TOOLS = {"ListFieldValues", "GetVisualizationSpec"}

#: Offered only when the client has dashboard tabs (`tabs: true`). The client
#: forks the current tab, filters and conversation included, and everything
#: after this call in the reply lands in the new tab. Kept out of
#: ``ORCHESTRATOR_TOOLS`` for the same reason as ``OFFER_ISSUE_REPORT_TOOL``.
OPEN_TAB_TOOL = {
    "type": "function",
    "function": {
        "name": "OpenTab",
        "description": (
            "Open a new dashboard tab as a copy of the current one (same filters, "
            "same conversation), and put the rest of this response there. Call "
            "it only when the user asks for a new tab, or wants something side "
            "by side with what they have, at most once. Call it in the SAME "
            "response as the tools that fill the tab (filters, charts, views): "
            "on its own it opens an empty tab and nothing else happens."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "title": {
                    "type": "string",
                    "description": "A short tab title, e.g. 'Group 3 by sex'.",
                }
            },
            "required": ["title"],
            "additionalProperties": False,
        },
    },
}

#: Offered only when the client has issue reporting switched on and the server
#: can record reports (LangFuse).
OFFER_ISSUE_REPORT_TOOL = {
    "type": "function",
    "function": {
        "name": "OfferIssueReport",
        "description": (
            "Offer to send a problem report to the development team. The user "
            "reviews and sends it themselves. Call it in two cases. (1) The user "
            "asks to report a bug, an issue or feedback to the developers: set "
            "user_requested to true. (2) The user says a result is wrong, broken "
            "or not what they asked for: set user_requested to false, and still "
            "fix or answer the request with the other tools in the same response "
            "when you can. Never call it for questions about the data itself. "
            "In case (2), do not call it if OfferIssueReport already appears "
            "earlier in the conversation."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "message": {
                    "type": "string",
                    "description": "One short sentence shown to the user with the offer.",
                },
                "summary": {
                    "type": "string",
                    "description": (
                        "A 1-3 sentence draft of the problem, in the user's terms, "
                        "for them to edit before sending."
                    ),
                },
                "user_requested": {
                    "type": "boolean",
                    "description": "True only when the user asked to report an issue.",
                },
            },
            "required": ["message", "summary", "user_requested"],
            "additionalProperties": False,
        },
    },
}



UPDATE_DASHBOARD_TOOL = {
    "type": "function",
    "function": {
        "name": "UpdateDashboard",
        "description": (
            "Close charts on the dashboard or bring closed ones back. A closed "
            "chart moves to the memory bank, where the user can restore it. Close "
            "charts when the user asks to remove, close or clear them ('clear the "
            "dashboard' closes every open chart). Restore a chart when the user "
            "asks for a closed one back. Use the chart_ids in the Current "
            "dashboard section. To replace a chart with a changed version, use "
            "CreateVisualization's replaces instead."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "message": {
                    "type": "string",
                    "description": "One short sentence shown to the user saying what changed.",
                },
                "close": {
                    "type": "array",
                    "items": {"type": "string"},
                    "description": "chart_ids of open charts to close.",
                },
                "restore": {
                    "type": "array",
                    "items": {"type": "string"},
                    "description": "chart_ids of closed charts to bring back.",
                },
            },
            "required": ["message", "close", "restore"],
            "additionalProperties": False,
        },
    },
}

RESET_CONVERSATION_TOOL = {
    "type": "function",
    "function": {
        "name": "ResetConversation",
        "description": (
            "Offer to start a new conversation, which clears the chat, every chart, "
            "the memory bank and every filter set in chat or on a chart. The user "
            "is asked to confirm, and nothing is cleared unless they do. Call it "
            "only when the user asks to start over, reset, or begin a new "
            "conversation. To clear only the charts use UpdateDashboard; to clear "
            "only the filters use FilterData."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "message": {
                    "type": "string",
                    "description": "One short sentence shown to the user with the confirmation.",
                },
            },
            "required": ["message"],
            "additionalProperties": False,
        },
    },
}

#: Tools that act on the chat's own UI rather than on the data: the client
#: carries them out, and none makes an LLM call. Kept out of
#: ``ORCHESTRATOR_TOOLS`` so the capability lists the Rebuff and FreeTextExplain
#: prompts are built from stay about the data.
UI_ACTION_TOOLS = [OFFER_ISSUE_REPORT_TOOL, UPDATE_DASHBOARD_TOOL, RESET_CONVERSATION_TOOL]

# ---------------------------------------------------------------------------
# Visualization rendering functions
# ---------------------------------------------------------------------------


def function_call_render_visualization(
    agent,
    messages,
    data_schema,
    grammar,
    usage=None,
    openai_api_key=None,
    data_domains=None,
    model=None,
    request_text=None,
):
    """Visualization generation via the skills pipeline. `request_text` is the
    user's own request when `messages` ends in a rewrite of it."""
    from udiagent.vis_generate import generate_vis_spec

    msgs = normalize_tool_calls(copy.deepcopy(messages))
    result = generate_vis_spec(
        agent=agent,
        messages=msgs,
        data_schema=data_schema,
        grammar=grammar,
        usage=usage,
        openai_api_key=openai_api_key,
        data_domains=data_domains,
        model=model,
        request_text=request_text,
    )
    failure = result.get("failure")
    if failure:
        # Say so, rather than rendering an empty card. A chart that cannot be
        # built is a fact the reader can act on — pick a different column, name
        # a value that exists — and an empty card is not.
        return {
            "name": "FreeTextExplain",
            "arguments": _visualization_failure_args(failure),
            "meta": result.get("meta"),
        }
    arguments = {"spec": result["spec"]}
    # The chosen template's user-facing title and one-line summary, with tokens
    # the frontend resolves against the live spec. Costs no output tokens: the
    # text comes from the template registry, not the model.
    text = result.get("text_templates")
    if text:
        if text.get("title"):
            arguments["titleTemplate"] = text["title"]
        if text.get("summary"):
            arguments["summaryTemplate"] = text["summary"]
    return {
        "name": "RenderVisualization",
        "arguments": arguments,
        "meta": result.get("meta"),
    }


#: Reader-facing wording per failure reason. The validation errors are already
#: written for a reader (they name the column and its valid values), so they are
#: passed through rather than summarised away.
_FAILURE_OPENERS = {
    "validation_failed": (
        "I could not build that chart: the template I picked needs arguments this "
        "data package cannot satisfy."
    ),
    "no_tool_call": (
        "I could not find a chart template that fits that request against this "
        "data package."
    ),
    "unknown_tool": "I could not build that chart — I picked a template that no longer exists.",
    "instantiate_failed": (
        "I could not build that chart: the template failed to resolve against this "
        "data package. This is a bug in the template rather than in your request."
    ),
    "raw_expression": (
        "I could not build that chart: part of the calculation could only be written "
        "in a form the chart cannot evaluate, so it would have shown wrong numbers."
    ),
}


def _visualization_failure_args(failure):
    """FreeTextExplain arguments describing why no chart was produced.

    Built here rather than asked of the model: the reasons are already known and
    already phrased for a reader, and a second LLM call to restate them is a cost
    with no information in it.
    """
    reason = failure.get("reason")
    lines = [_FAILURE_OPENERS.get(reason, "I could not build that chart.")]
    for error in failure.get("errors") or []:
        lines.append(f"• {error}")
    lines.append(
        "Try naming the columns or values you want it to use, or ask for a "
        "simpler version of the chart."
    )
    return {
        "response_type": "general",
        "text": lines,
        "has_structured_elements": False,
    }
