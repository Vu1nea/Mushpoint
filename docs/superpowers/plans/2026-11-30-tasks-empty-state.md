# Paper airplane empty state Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show a paper airplane when the tasks list or "Tasks today" has nothing to list.

**Architecture:** One decorative SVG component and one empty-state wrapper, rendered by
the two existing views in place of their `DataTable`.

**Tech Stack:** Svelte 5, Tailwind, Vitest server rendering.

**Spec:** `docs/superpowers/specs/2026-11-30-tasks-empty-state-design.md`

## Global Constraints

- Messages keep their current wording.
- Motion: one 0.65s bob of the plane, not the trail; only with a hover pointer and no
  reduced-motion preference.
- Fold uses `--mp-accent`. No Kanban, calendar, habits, server or design-package change.
- No commits unless the user asks.

## Review Focus

- Tasks exist but tab or search hides all: clear button shown, not New Task.
- Light theme: cream plane still visible (needs an outline).
- New user on `/tasks`: no table, so e2e specs expecting one must change.

---

### Task 1: Drawing and empty state in the tasks list

**Files:**
- Create: `app/src/lib/components/tasks/PaperPlane.svelte`, `TasksEmptyState.svelte`
- Modify: `TaskListView.svelte`, `app/src/routes/tasks/+page.svelte`, `app/e2e/web.e2e.ts`, `app/e2e/shell.e2e.ts`
- Test: `app/src/lib/components/tasks/TaskListView.spec.ts`

**Interfaces:**
- Produces: `PaperPlane` (no props, fills parent).
  `TasksEmptyState { message: string; hint?: string; compact?: boolean; children?: Snippet }`.
  `TaskListView` gains `onCreate: () => void` and `onClear: () => void`.

- [ ] Test: no tasks renders `No tasks yet.`, `Add one to get going.`, `New Task`, an
  `svg`, no `role="table"`.
- [ ] Test: hidden by query renders `No tasks match.`, `Clear search and filters`, no
  `New Task`.
- [ ] Test: with a matching task renders the table and no empty message.
- [ ] Run, expect failure. Implement. Run, expect pass.
- [ ] Page: `onCreate` calls `newTask()`; `onClear` sets status `all`, query `''`.
- [ ] Update the e2e specs that expect a table on an empty list.

### Task 2: Dashboard "Tasks today"

**Files:**
- Modify: `app/src/lib/components/dashboard/DashboardTasksToday.svelte`
- Test: `app/src/lib/components/dashboard/DashboardTasksToday.spec.ts`

**Interfaces:**
- Consumes: `TasksEmptyState` with `compact`.

- [ ] Test: no tasks renders `Nothing due today.`, an `svg`, no `role="table"`.
- [ ] Test: a task due today renders the table.
- [ ] Run, expect failure. Implement. Run `npm test`, `npm run check`, expect clean.
- [ ] Check both themes in a headless browser.
