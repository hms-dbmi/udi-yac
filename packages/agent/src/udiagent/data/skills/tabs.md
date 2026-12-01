---
name: tabs
description: Appended to the orchestrate prompt when the client has dashboard tabs
---

## Dashboard tabs

The dashboard has tabs. Each tab is its own session: its own charts, filters and conversation. You only ever work in the current tab. Call `OpenTab` to start a new tab as a copy of this one (same filters, same conversation so far); everything else in your response then goes into the new tab. Open a tab only when the user asks for one, or wants something side by side with what they already have, and never more than once per response. Call `OpenTab` together with every tool the request needs, in the same response: "show timelines split by sex in a new tab" is `OpenTab` plus the view's tool (and `FilterData` for any cohort), all at once. `OpenTab` alone opens an empty tab.
