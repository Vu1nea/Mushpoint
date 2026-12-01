# Goal cards with growing plants

Date: 2026-11-30. Status: approved.

Visual reference: `.superpowers/brainstorm/1519-1796058035/content/card-final.html`
(local, not committed).

## Intent

The goals page is a table with no personality. Replace it with cards where each goal
is a potted plant that grows with progress.

## Scope

- Goals: card grid on `/goals`, plant per goal, hover animation, progress visible on
  phones.
- Non-goals: dashboard, goal detail page, server or API changes, "tasks done" counts,
  motivation text or image on cards, card/table toggle.
- Anti-goals: neon or artificial colors, childish art, a plant that looks like
  decoration next to the number.

## Approaches

1. **Inside the app (chosen).** New components in `app/src/lib/components/goals/`.
   One repo, one PR.
2. **Inside `mushpoint-design`.** Reusable, but needs a second repo change and a
   commit pin bump for something only goals use.

The plant is inline SVG so the flower can follow the theme without duplicate assets.

## Design

### Page

`DataTable` is replaced by a responsive card grid: one column on phones, more as width
allows. Status tabs, search, filter popover, sort order, empty message, drawer, delete
confirm and error banners behave as today.

### Card, top to bottom

1. Plant, centered.
2. Title.
3. Large percent followed by "complete". No progress bar.
4. Extra gap, then category chip (left) and calendar icon with date (right).

A three-dot menu (`RowMenu`, Edit and Delete) sits top right. Clicking anywhere else
on the card opens the goal.

The category chip has a soft fill, thin ring and dot in the category color, matching
the filter badges. Uncategorized goals get a neutral chip.

### Plant

Sage leaves in two shades (`#8fa98a`, `#a9bfa0`), terracotta pot (`#b8765a`), cream
flower center (`#f0d9a8`). Bud and petals use `--mp-accent`: lavender on Nocturne,
pink on Coquette. Plant colors do not change with category.

| Progress | Stage |
|---|---|
| 0% | small two-leaf seedling in the soil (soil `#7a5242`, every stage) |
| above 0, below 34% | sprout |
| 34% to below 67% | leaves |
| 67% to below 100% | closed bud |
| 100% | full bloom |

The stage follows the same rounded percent the card shows, so 100% and the bloom
always agree.

### Edge cases

| Case | Behavior |
|---|---|
| No due date | timeframe text, no calendar icon |
| Overdue | date in the warning color |
| Completed or archived | status pill, as today |
| Promoted from an idea | idea icon beside the title, as today |
| Long title | truncated |

### Motion

On hover the card does not move; the plant (not the pot) sways once, 0.65s. No
animation under `prefers-reduced-motion`. Nothing extra on touch devices.

### Accessibility

The title stays a real link and is keyboard reachable, as is the menu. The plant is
`aria-hidden` because the percent text carries the value. The grid is a list labelled
like today's table ("All goals").

## Builder's calls

- `GoalPlant.svelte` (percent in, SVG out) and `GoalCard.svelte`.
- The stage mapping is a pure function with unit tests.
- Date text keeps today's `dueLabel` wording and `DUE_CLASSES` tones.
- Seed art: not mocked; draw it in the same style.
- Remove the `.goal-rows` rule in `app/src/routes/layout.css` once unused.
- Update the e2e specs that locate the goals table (`web.e2e.ts`, `shell.e2e.ts`).
