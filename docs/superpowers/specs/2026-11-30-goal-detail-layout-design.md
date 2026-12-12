# Goal detail page: plant sidebar layout

Date: 2026-11-30. Status: draft.

Visual reference: `.superpowers/brainstorm/1681-1796090671/content/goal-layout.html`,
option C (local, not committed).

## Intent

`/goals/[id]` looks cluttered and is hard to scan. Progress shows three times (big
percent, bar, stats row). Two dashed add forms with their own pickers are always open.
A tilted note and a description sit beside the list. The Goals grid now gives every
goal a growing plant, and the detail page has none of that identity.

The page is split into two columns. The left column works as the goal's card: plant,
percent, stats and the reason for the goal. The right column holds only the work.

## Scope

- Goals: two-column layout with a sticky sidebar. Lighter subgoal rows. Direct tasks
  become one group in the subgoal list. Add forms open on demand. A compact strip
  replaces the sidebar below `lg`.
- Non-goals: server or API changes. Kanban, Timeline, drawers and confirm dialogs keep
  their behavior. The Goals list page stays as it is. No new data on the page.
- Anti-goals: a page that hides actions people use every day; a plant that differs
  from the one on the goal's card; any lost keyboard or screen-reader access.

## Approaches

1. **New components inside the app (chosen).** `GoalSidebar`, a reworked
   `SubgoalRow`, a small `InlineAdd`, and a thin page. Kanban, Timeline, drawers and
   dialogs are untouched.
2. **Sidebar in `mushpoint-design`.** Rejected. Only goals use it, and it needs a
   second repo change and a pin bump. The goal cards spec rejected this for the same
   reason.
3. **Rewrite the page in one go.** Rejected. It puts working views at risk for no
   gain.

## Design

### Wide layout (`lg` and up, List view)

```
 ‹ Goals
 ┌──────────┐  Ship portfolio site     [gh] (✓) ⋯
 │  plant   │  List  Kanban  Timeline
 │   45%    │  ◉ Build pages        3/5   Dec 5
 │ complete │  ◔ Case studies       1/5   Dec 10
 │ Subgoals │  ☐ Other tasks        1/2
 │ Tasks    │  + Add subgoal
 │ Due      │
 │ “why…”   │
 │ descr…   │
 └──────────┘
```

- The back link reads "‹ Goals" and sits above both columns.
- The sidebar is the left column, about 16rem wide, and sticks while the work column
  scrolls.
- The right column starts with the title and the header actions: GitHub icon,
  `GoalStatusControl` (complete toggle and the ⋯ menu with Edit, Archive and Delete),
  unchanged. "Promoted from an idea" stays as the subtitle.
- The tabs follow, then the tab panel.

### Sidebar, top to bottom

1. `GoalPlant` with `goal.progress`, larger than on the card. It stays `aria-hidden`.
2. Percent (`stats.progressPct`) in the display font, with "complete" under it.
3. A `<dl>` of three rows: Subgoals `2/4`, Tasks `7/12`, Due (`dueLabel`, or "None").
   An overdue date uses the warning color (`dueTone`).
4. Motivation note: the current `GoalNote` look, but flat (no rotation), with its
   "Show more" fold and hover edit button. With no motivation, the dashed "+ Add why
   this goal matters" button stays.
5. Description as small muted text, folded to 3 lines with a "Show more" toggle.

The progress bar in the summary is removed: the percent and the plant carry it.
Archived goals dim the sidebar as today (`dim`). The filter stays off any ancestor of
the status control's dialogs.

Updated after review: with no motivation, "+ Add why this goal matters" is a textbox in
place. Once text is typed, "Save changes" appears and saves it to the goal. The note's
edit button swaps the note for the same textbox, filled in; "Save changes" appears once
the text differs. Escape, or leaving it unchanged, brings the note back. Saving it empty
clears the reason.

### Compact strip (below `lg`)

Updated after review: at `lg` and up the sidebar stays on all three views, with the
same note and description on each.

One row above the tabs: small plant (about 40px), percent, then
"2/4 subgoals · 7/12 tasks · due Dec 14" (wraps on narrow screens). A "Why" button
expands the note and description below the strip. The button is not shown when both are empty. 

### List view

Subgoals and direct tasks form one list:

- **Subgoal row:** status mark, title, done/total task count ("3/5"), due date. The
  count uses the sidebar's rule (`goalStats`: every task, done when its board column is
  done), so the rows add up to the sidebar's Tasks figure (builder check; my call). The chevron expand, the hover edit and delete buttons, and the expanded task
  list stay as today. The thin progress bar is removed.
- **Status mark:** a subgoal whose progress comes from counted tasks (recurrence
  `null`) shows a small progress ring filled to `subgoal.progress`. It is not
  clickable, because ticking it would not change the progress. A subgoal with no
  counted tasks shows a real checkbox that sets `isComplete`, replacing today's
  "Mark complete" checkbox inside the expanded row. A subgoal at 100% shows done:
  title muted and struck through.
- **"Other tasks" group:** the goal's direct tasks as one last row, shaped like a
  subgoal row. It has a count, no status mark, no date, and no edit or delete. Direct
  tasks have no server progress, and a ring for an all-habit group would read 0/0
  (builder check; my call). It expands
  to the task rows. It starts open, so daily habits stay one click away; subgoals
  start collapsed. Neither open state is remembered between visits. It is not shown when the goal has no direct tasks; "+ Add task" on
  the goal itself still makes the first one (below).
- **Adding:**
  - "+ Add subgoal" ends the list.
  - "+ Add task" sits in each expanded group: the subgoal's tasks, or the goal's own
    tasks in "Other tasks".
  - "+ Add task to goal" sits beside "+ Add subgoal" when there is no "Other tasks"
    group.
  - Each link opens the current input with its date or repeats picker in place.
    Submit or Escape closes it. After a submit the input stays open and focused, so
    several items can be added in a row.
- **Empty goal** (no subgoals, no direct tasks): one muted line explaining subgoals
  and direct tasks, then the add links.

## Accessibility

- The sidebar is an `<aside>` labelled "Goal summary", so it can be found by name.
  The strip uses the same label.
- The ring has `role="img"` with a label like "Build pages, 60% done"; the checkbox
  keeps its label.
- `InlineAdd` moves focus into the input on open and back to the link on Escape.
- The tab order is: back link, header actions, tabs, list, sidebar. The sidebar comes
  after the work in DOM order, as `GoalNote` does today.
- The compact strip is a separate placement, first in DOM order above the tabs, so its
  "Why" toggle and panel sit where they appear. CSS shows either the strip or the
  sidebar, by breakpoint.
- The subgoal row header is split: status mark, then the expand button, then edit and
  delete. A checkbox can't sit inside a button.

## Builder's calls

- Components: `GoalSidebar.svelte` (`compact` prop), `SubgoalRing.svelte` (or inline
  SVG in the row), `InlineAdd.svelte`, a reworked `SubgoalRow.svelte`, and an
  `OtherTasksRow` (or `SubgoalRow` with a mode, whichever is less code). `GoalNote`
  goes into the sidebar, or is deleted once unused.
- Unit tests: done/total counts, and the ring-or-checkbox choice as a pure function.
- Exact sidebar width, plant size and breakpoints, within the layout above.
- Keep the "Kanban" tab label; the mockup's "Board" was shorthand.
- Update `e2e/web.e2e.ts` (around line 311). It looks up the `Summary` group and the
  labels "Progress", "Subgoals done", "Tasks done" and "Due", and fills "New subgoal"
  directly. Point it at the "Goal summary" aside and open "+ Add subgoal" first. Keep
  the input's accessible name "New subgoal".
- Check `shell.e2e.ts` tab assertions still pass.
