---
name: figma-sync
description: Refresh the chat's design tokens from the YAC v2 Figma file, and find the code for a Figma component. Use when the design system changed in Figma, when asked to sync or check tokens against Figma, or when restyling a chat component to match the Figma design.
---

# Syncing udi-yac with the YAC v2 design system

The design system lives in the Figma file **YAC-v2** (file key `fFYiHYzEOA4jVdQTGLMbAQ`), on the page `->DS v2` (node `571:29789`). The chat follows it in two places:

- **Tokens.** `packages/chat/src/styles/figma-variables.json` holds the Figma variables exactly as the Figma MCP's `get_variable_defs` returns them. `packages/chat/scripts/figma-tokens.mjs` turns them into `src/styles/figma-tokens.css`, one `--ds-*` property per color, dimension and shadow, scoped to `.udi-yac`. `src/index.css` maps the shadcn tokens (`--primary`, `--border`, …) and a few `--color-udi-*` utilities onto those properties. Components use the shadcn tokens wherever the design has an equivalent, because hosts such as radiant-portal theme the chat through those names.
- **Components.** The table below maps each Figma component to its code.

Code Connect, which would show these mappings in Figma's Dev Mode, needs a Dev or Full seat on an Organization or Enterprise plan. The Figma MCP refuses it on the team's current plans, so the mapping lives here instead.

## Refresh the tokens

1. Open a Figma MCP session on the file (`create_session`), then call `get_variable_defs` on each node below. It only returns the variables a node uses, so read all of them, plus any section added to the page since:

   | Node        | What                         |
   | ----------- | ---------------------------- |
   | `708:12253` | Full layout, chat open       |
   | `808:4010`  | 01 · Buttons & controls      |
   | `808:4011`  | 02 · Inputs & dropdowns      |
   | `808:4012`  | 03 · Filters & ranges        |
   | `808:4013`  | 04 · Conversation & feedback |
   | `808:4014`  | 05 · Charts & dashboards     |

   Pass a frame or section, not the page: on the page node the tool errors with "You currently have nothing selected".

2. Save each response as JSON, merge them, and sort the keys so the diff only shows real changes:

   ```bash
   jq -S -s add frame-*.json > packages/chat/src/styles/figma-variables.json
   pnpm --filter udi-yac figma-tokens
   ```

   The script fails if a `--ds-*` property that the code uses is no longer among the variables (a variable renamed or deleted in Figma), and names the file that uses it.

3. Read the diff of `figma-tokens.css`. Every changed `--ds-*` line is a changed token; `src/index.css` shows which shadcn token each one feeds. List those in the pull request: radiant-portal overrides the shadcn names (`patient-exploration-chat.tsx`, `THEME_TOKENS`) and has to be checked against them.

`pnpm --filter udi-yac test` runs `figma-tokens.mjs --check` first, so a hand edit to the CSS, or a JSON change without the regenerated CSS, fails CI.

## Figma components and their code

| Figma component (node)                                                         | Code                                                                                                  | Notes                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Buttons (`669:7465`)                                                           | `packages/chat/src/components/ui/button.tsx`                                                          | text → `ghost`, outline → `outline`, emphasis → `default`; icon / icon active → `ghost` / `outline` at `size="icon"` (36px) or `"icon-sm"` (32px).                                                                                                                       |
| icon toggle (`669:7813`)                                                       | `components/ui/tabs.tsx` (`TabsList` default variant)                                                 | Grey track, the active option white with an outline.                                                                                                                                                                                                                     |
| Input (`674:8858`)                                                             | `components/ui/input.tsx`, `textarea.tsx`, `select.tsx` (trigger)                                     | 32px; hover is a highlight border, focus adds the Pressed Primary glow (`shadow-udi-focus`).                                                                                                                                                                             |
| Dropdown Menu (`698:10127`), Dropdown Row (`698:10092`)                        | `components/ui/dropdown-menu.tsx`, `select.tsx` (popup)                                               | Rows 32px, 2px radius; a selected or checked row is Highlight Pale.                                                                                                                                                                                                      |
| checks (inside Dropdown Row)                                                   | `components/ui/checkbox.tsx`                                                                          | 14px, filled with Text/Primary when checked.                                                                                                                                                                                                                             |
| Dashboard tab (`707:890`), Dashboard Tabs add (`707:902`)                      | `features/dashboard/components/TabStrip.tsx`                                                          | Active tab shares the panel's fill (`bg-muted`) and 2px edge (`border-secondary`); 16px top radius is `rounded-3xl`.                                                                                                                                                     |
| Chart Area and Controls (`883:8948`, inside the Flows page's Chat Menu)        | `DashboardPanel.tsx` (panel), `TabStrip.tsx` (Controls: gear, Share)                                  | Share is `ShareMenu.tsx`: session, downloads, issue report.                                                                                                                                                                                                              |
| Footer (`708:12372`): Filter Chip "4 Data Sources", InfoCards                  | `DashboardPanel.tsx` (`DataSourcesButton`), `DataCounts.tsx`                                          | The button opens the data overview until the designed browser lands (#324).                                                                                                                                                                                              |
| Chat Header (`883:17004`), Chat History (`883:8928`), breadcrumb (`708:12301`) | `features/chat/components/ChatHeaderBar.tsx`, `AllChats.tsx`                                          | One chat per tab, so All Chats lists the tabs. No timestamps or dashboard chip: the chat records neither.                                                                                                                                                                |
| Filter Chip (`688:2913`)                                                       | `features/dashboard/components/FilterToolbar.tsx` (`CHIP`, `FilterChips`)                             | Large, no icon. Hover is Highlight Pale with the glow, focus and open a Primary25 tint; Linked (its chat item hovered) adds a 2px edge and the ↔ badge; Updated is amber with the agent's value struck through (`agentSelections`). Active and Warning are not used yet. |
| Filter (`698:6884`), Filter Control (`698:6486` range, `705:10743` checks)     | `FilterControls.tsx`, `IntervalFilterComponent.tsx`, `PointFilterComponent.tsx`                       | The heading is "Filtering {table} › {field}"; the footer holds the scope (`FilterScopeControl.tsx`, in the icon toggle's look) where the design has Data Source, and the filter bar's Remove filter.                                                                     |
| Range Slider (`698:6355`)                                                      | `components/ui/slider.tsx`                                                                            | 24px grey track, Primary50 range, 4px bar handles. Ticks and end labels are drawn by `IntervalFilterComponent`.                                                                                                                                                          |
| Question Input (`695:419`)                                                     | `features/chat/components/ChatInput.tsx`, the feedback line in `ChatPanel.tsx`                        | No "+" (nothing to attach). Running shows a spinner on the Primary button, not the stop button: the chat can't cancel a request yet.                                                                                                                                     |
| user message (`793:7578`), system response (`794:8912`)                        | `features/chat/components/MessageBubble.tsx`                                                          | The user's bubble is Message Background with the corner by the sender squared off; the reply is plain text, no bubble. The response's dashboard chip isn't drawn: a reply lands in the tab it was asked from.                                                            |
| question prompt (`794:6344`)                                                   | `features/chat/components/InlineExamplePrompts.tsx`                                                   | One row per example prompt.                                                                                                                                                                                                                                              |
| Chart Message (`706:952`)                                                      | `components/MessageCard.tsx`, used by `VisualizationCard.tsx` and `FilterCard` (`FilterControls.tsx`) | added → `MessageCard` (the header folds the settings; a chart's header adds the jump to the dashboard), deleted → `ClosedMessageCard` with Restore. A filter uses the same card. The note says "Closed, in the memory bank": the chat records no close time.             |

Get a component's exact spec with `get_design_context` on its node (load the `figma:figma-design-to-code` skill first), or on one variant's node to keep the response small: `get_metadata` on the component set lists them.
