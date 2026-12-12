# Paper airplane for empty task views

Date: 2026-11-30. Status: approved.

## Intent

Empty goals show a seedling. Empty tasks show one line of grey text. Give tasks their
own picture: a paper airplane with a dotted trail, shown only when there is nothing to
list.

## Scope

- Goals: one drawing, used by the tasks list view and the dashboard "Tasks today" card.
- Non-goals: progress stages, Kanban columns, calendar, habits, API or server changes,
  `mushpoint-design` changes.
- Anti-goals: childish art, neon colors, motion that replays on every filter change.

## Approaches

1. **Gliding with a dotted trail (chosen).** The trail makes it read as a plane even
   when small.
2. **Resting on the ground.** Calmer, but can read as a plain triangle.
3. **Looping flight on appear.** More charm, but replays on each filter change.

## Design

### Drawing

`PaperPlane.svelte`, inline SVG, `aria-hidden`. Cream paper, the fold shaded with
`--mp-accent` so it follows the theme, dotted trail in the muted text color. The parent
sets the size.

### Where it shows

| Place | When | Content under the plane |
|---|---|---|
| Tasks list | no tasks at all | "No tasks yet.", "Add one to get going.", New Task button |
| Tasks list | status tab or search hides every task | "No tasks match.", "Clear search and filters" button |
| Dashboard "Tasks today" | selected tab is empty | smaller plane and the current line for that tab |

The list view renders the empty state in place of the table, as the goals page does.
Messages keep their current wording. The dashboard card has no button.

### Motion

On hover over the empty state the plane (not the trail) bobs once, about 0.65s. No
animation under `prefers-reduced-motion` or without a hover pointer.

## Builder's calls

- `PaperPlane.svelte` and `TasksEmptyState.svelte` in
  `app/src/lib/components/tasks/`.
- "Clear search and filters" resets the list status to All and empties the search,
  through a callback the tasks page passes in.
- Server-render unit tests for each row of the table above.
