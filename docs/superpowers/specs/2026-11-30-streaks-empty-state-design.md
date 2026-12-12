# Unlit campfire for empty streaks

Date: 2026-11-30. Status: approved.

## Intent

Goals have a seedling and tasks a paper airplane when empty. Give streaks an unlit
campfire with one spark, tying to the flame icon: ready to light.

## Scope

- Goals: one drawing for the dashboard "Streaks" panel and the tasks page "Streaks"
  section when there are no habits.
- Non-goals: buttons, progress stages, server or API changes, `mushpoint-design`
  changes.
- Anti-goals: childish art, neon colors, a fire that looks already lit.

## Approaches

1. **Unlit campfire (chosen).** Matches the flame icon.
2. **Match and matchbox.** Thin lines get lost when small.
3. **Calendar row with a dashed flame.** Explains the feature but looks like UI, not a
   drawing beside the plant and plane.

## Design

`Campfire.svelte`, inline SVG, `aria-hidden`: two crossed logs in warm brown like the
plant soil, stones in the muted color, one small spark above in `--mp-accent`.

`StreaksEmptyState.svelte` shows the drawing, "No habits tracked yet." and the hint
"Make a task repeat to start a streak." Both places use it. The dashboard panel uses
the smaller size, as "Tasks today" does for the plane.

On hover the spark (nothing else) flickers once, about 0.65s. No animation under
`prefers-reduced-motion` or without a hover pointer.

## Builder's calls

- Both components live in `app/src/lib/components/streaks/`.
- Server-render unit tests for both places, empty and with a habit.
