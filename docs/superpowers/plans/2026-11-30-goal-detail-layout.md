# Goal Detail Plant Sidebar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `/goals/[id]` as a plant sidebar plus a work column, with a lighter
list and add forms that open on demand.

**Architecture:** Pure row helpers live in `app/src/lib/goalRows.ts`. New presentational
components (`SubgoalRing`, `InlineAdd`, `GoalSidebar`) go in
`app/src/lib/components/goals/`, and `SubgoalRow` is reworked. The route page shrinks to
layout and wiring. Kanban, Timeline, drawers, dialogs and the API are untouched.

**Tech Stack:** SvelteKit 2 / Svelte 5 runes, Tailwind 4, Vitest (node env, SSR
`render` from `svelte/server` for component specs), Playwright e2e.

**Spec:** `docs/superpowers/specs/2026-11-30-goal-detail-layout-design.md`

## Global Constraints

- No server, API or `types.ts` changes.
- Accent-colored text uses `text-accent-ink`, never `text-accent`.
- Overdue dates use `text-warn` via `dueTone(...) === 'overdue'`. Date wording is `dueLabel`.
- The plant is `GoalPlant` with `progress` (0-1), `aria-hidden`. No new plant art.
- Archived dimming (`dim` class) never goes on an ancestor of `GoalStatusControl`,
  `KanbanBoard`, `GanttChart` or any dialog.
- Respect `prefers-reduced-motion`: use the `motion()` helper for any transition.
- Keep these accessible names that e2e relies on: list `Subgoals`, input `New subgoal`,
  tabs `List` / `Kanban` / `Timeline`, h1 = goal title.
- On Windows, a Vitest `0xC0000409` worker crash means rerun; CI on Linux decides.

## Review Focus

1. **Archived goal:** the sidebar and strip dim; the status menu's dialogs still open
   centered on screen, not trapped. Checked by hand in Task 6, step 6.
2. **All-habit subgoal** (every task has a `recurrence`): it shows a checkbox, not a
   ring, because the server ignores habits for progress. Test in Task 1.
3. **Long motivation or description:** the sidebar folds them and never grows taller
   than the screen while sticky. Test in Task 4 (fold classes present).
4. **Goal with no subgoals and no direct tasks:** shows the hint line plus both add
   links, and no "Other tasks" row. Test in Task 6 e2e (fresh goal).
5. **Add, then keep typing:** after Enter the input stays open, empty and focused, and
   Escape closes it. Test in Task 6 e2e.

---

### Task 1: Row helpers

**Files:**
- Create: `app/src/lib/goalRows.ts`
- Test: `app/src/lib/goalRows.spec.ts`

**Interfaces:**
- Consumes: `taskColumn(task)` from `$lib/kanban`; `TaskSummary`, `SubgoalDetail` from `$lib/api/types`.
- Produces:
  - `taskCount(tasks: TaskSummary[]): { done: number; total: number }`. Done means
    `taskColumn(task) === 'done'`, the same rule as `goalStats`.
  - `subgoalMark(subgoal: Pick<SubgoalDetail, 'tasks'>): 'ring' | 'checkbox'`.
    Returns `'ring'` when any task has `recurrence === null`, otherwise `'checkbox'`.

- [ ] **Step 1: Write the failing tests** in `goalRows.spec.ts`. Build tasks with a
  small `task(partial)` factory, the way `kanban.spec.ts` / `goalStats.spec.ts` do.
  - `taskCount([])` → `{ done: 0, total: 0 }`
  - one-off done + one-off todo + daily expected today and not completed + daily not
    expected today → `{ done: 2, total: 4 }` (a habit not due today counts as done, as
    on the board)
  - `subgoalMark({ tasks: [] })` → `'checkbox'`
  - `subgoalMark({ tasks: [daily, weekly] })` → `'checkbox'` (Review Focus 2)
  - `subgoalMark({ tasks: [daily, oneOff] })` → `'ring'`
- [ ] **Step 2: Run** `cd app && npx vitest run src/lib/goalRows.spec.ts`. Expected:
  FAIL, module not found.
- [ ] **Step 3: Implement** both functions in `goalRows.ts`, each with a one-line doc
  comment.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(app): goal row count and status mark helpers`.

### Task 2: SubgoalRing

**Files:**
- Create: `app/src/lib/components/goals/SubgoalRing.svelte`
- Test: `app/src/lib/components/goals/SubgoalRing.spec.ts`

**Interfaces:**
- Produces: `<SubgoalRing progress={number} label={string} />`, an 18px inline SVG
  ring. The track uses `--mp-border-subtle` (or the existing subtle border token) and
  the arc uses `var(--mp-accent-secondary)`, filled to `progress` (0-1, clamped). Root:
  `role="img"`, `aria-label="{label}, {percent(progress)} done"`. At `progress >= 1`
  the ring is full with a check mark inside.

- [ ] **Step 1: Write the failing tests** (SSR `render`, as `GoalPlant.spec.ts` does):
  - `progress 0.6, label 'Build pages'` → body contains `role="img"` and
    `aria-label="Build pages, 60% done"`
  - `progress 0` → arc `stroke-dasharray` / `stroke-dashoffset` shows an empty arc
    (assert a `data-progress="0"` attribute on the root)
  - `progress 1` → contains `data-done="true"`
  - `progress 1.4` → `data-progress="1"` (clamped)
- [ ] **Step 2: Run** `npx vitest run src/lib/components/goals/SubgoalRing.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Draw a circle with `pathLength="100"` and
  `stroke-dasharray="{p*100} 100"`, rotated -90°.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(app): subgoal progress ring`.

### Task 3: InlineAdd

**Files:**
- Create: `app/src/lib/components/goals/InlineAdd.svelte`
- Test: `app/src/lib/components/goals/InlineAdd.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  interface Props {
    label: string;          // link text, e.g. '+ Add subgoal'
    inputLabel: string;     // input aria-label, e.g. 'New subgoal'
    placeholder?: string;
    onAdd: (title: string) => Promise<void> | void;
    extra?: Snippet;        // picker beside the input (DatePicker / Select), parent binds its value
    open?: boolean;         // $bindable, default false
  }
  ```
- Closed: a `button.bare` showing `label` in `text-accent-ink text-sm font-semibold`.
- Open: a `<form>` holding a `field.input` (accessible name `inputLabel`) and `extra`.
  - Submit: trims the title and ignores an empty one; otherwise clears the input,
    calls `onAdd(title)` and keeps the input open and focused.
  - Escape on the input: closes and moves focus back to the link button.
  - Opening moves focus into the input (`$effect` + `tick`).

- [ ] **Step 1: Write the failing tests** (SSR):
  - default → body contains the label text and no `<input`
  - `open: true, inputLabel: 'New subgoal'` → body contains `aria-label="New subgoal"`
    and `<form`
- [ ] **Step 2: Run** `npx vitest run src/lib/components/goals/InlineAdd.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Interactive behavior (focus, Enter, Escape) is covered by
  the e2e test in Task 6.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(app): inline add link that opens an input in place`.

### Task 4: GoalSidebar (full and compact)

**Files:**
- Create: `app/src/lib/components/goals/GoalSidebar.svelte`
- Test: `app/src/lib/components/goals/GoalSidebar.spec.ts`
- Delete in Task 6: `app/src/lib/components/goals/GoalNote.svelte` (its note markup
  moves here)

**Interfaces:**
- Consumes: `GoalPlant`, `GoalStats` from `$lib/goalStats`, `dueLabel` / `dueTone`.
- Produces:
  ```ts
  interface Props {
    stats: GoalStats;
    progress: number;              // goal.progress, for the plant
    dueDate: string | null;
    motivation: string | null | undefined;
    description: string | null | undefined;
    onEdit: () => void;
    compact?: boolean;             // default false
    class?: string;
  }
  ```
- Root: `<aside aria-label="Goal summary">` in both modes.
- **Full mode**, in order:
  1. `GoalPlant`, about 120px.
  2. `{stats.progressPct}%` in `font-display text-4xl font-bold tabular-nums`, with
     "complete" under it in `text-muted`.
  3. A `<dl>` of three rows: `Subgoals` = `{subgoalsDone}/{subgoalsTotal}`, `Tasks` =
     `{tasksDone}/{tasksTotal}`, `Due` = `dueLabel` or `None`. The Due value gets
     `text-warn` when overdue.
  4. The note: today's `GoalNote` markup without `lg:-rotate-1`, keeping the tape, the
     `line-clamp-6` fold over 220 chars, the hover edit button, and the dashed "+ Add
     why this goal matters" button when the motivation is empty.
  5. The description: `text-sm text-muted`, with `line-clamp-3` plus a Show more/less
     toggle when it is longer than 160 chars.
- **Compact mode:** one flex-wrap row.
  - A 40px `GoalPlant`, `{pct}%` bold, then one muted line:
    `{subgoalsDone}/{subgoalsTotal} subgoals · {tasksDone}/{tasksTotal} tasks · due {dueLabel}`.
    Leave out the due part when there is no date.
  - A `Why` button (`aria-expanded`, `aria-controls`) appears only when the motivation
    or the description is non-empty. It toggles a panel below the row holding the
    same note and description blocks.

- [ ] **Step 1: Write the failing tests** (SSR, using fixed `stats` of 45%, 2/4, 7/12):
  - full → contains `aria-label="Goal summary"`, `45%`, `complete`, `2/4`, `7/12`,
    `aria-hidden="true"` (the plant)
  - full, `dueDate: null` → contains `None`
  - full, motivation of 300 chars → contains `line-clamp-6` and `Show more` (Review Focus 3)
  - full, description of 200 chars → contains `line-clamp-3`
  - full, motivation null → contains `Add why this goal matters`
  - compact → contains `2/4 subgoals · 7/12 tasks` and has no `<dl`
  - compact, motivation and description both null → no `>Why<`
  - compact, motivation set → contains `aria-expanded="false"` and `Why`
- [ ] **Step 2: Run** `npx vitest run src/lib/components/goals/GoalSidebar.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(app): goal sidebar with compact strip mode`.

### Task 5: SubgoalRow rework and "Other tasks" mode

**Files:**
- Modify: `app/src/lib/components/goals/SubgoalRow.svelte`
- Test: `app/src/lib/components/goals/SubgoalRow.spec.ts` (new)

**Interfaces:**
- Consumes: `taskCount`, `subgoalMark` (Task 1), `SubgoalRing` (Task 2), `InlineAdd` (Task 3).
- Produces: the existing props, plus:
  ```ts
  // Either a subgoal (today's props) or the goal's direct tasks:
  other?: { goalId: number; tasks: TaskSummary[] };  // when set, `subgoal` is ignored
  initiallyOpen?: boolean;                            // default false
  ```
  When `other` is set, `subgoal` may be omitted. Type the two cases as a union so
  exactly one is required.
- **Header** is split into three siblings:
  1. Mark: subgoal with `subgoalMark === 'ring'` → `SubgoalRing`. Subgoal with
     `'checkbox'` → `Checkbox` labelled `Mark {title} complete` and wired to the
     existing optimistic `toggleComplete`. Other mode → no mark, just a spacer of the
     same width.
  2. Expand button (`aria-expanded`): chevron, title (`Other tasks` in other mode),
     count `{done}/{total}` from `taskCount`, and the due date (subgoal only, `text-warn`
     when overdue). The title is `line-through text-muted` when `subgoal.progress >= 1`.
  3. Edit and delete buttons, subgoal mode only, as today.
- **Removed:** the `ProgressBar`, the percent column, and the `Checkbox` inside the
  expanded panel.
- **Expanded panel:** the task rows, then
  `InlineAdd label="+ Add task" inputLabel="New task in {title}"` with today's Select
  repeats picker in `extra`. In other mode the call is
  `createTask({ title, dueDate: null, goalId, subgoalId: null, recurrence })`; in
  subgoal mode it is today's call.
- `expanded` starts as `initiallyOpen`.

- [ ] **Step 1: Write the failing tests** (SSR, with a subgoal factory):
  - subgoal with a one-off task at 0.6 → contains `Build pages, 60% done` and does not
    contain `Mark Build pages complete`
  - subgoal with only daily tasks → contains `Mark Build pages complete`
  - subgoal with 1 done and 2 todo one-off tasks → contains `1/3`
  - subgoal at progress 1 → contains `line-through`
  - `other` with 2 tasks, `initiallyOpen: true` → contains `Other tasks`,
    `aria-expanded="true"`, `+ Add task`, and no `Edit`
- [ ] **Step 2: Run** `npx vitest run src/lib/components/goals/SubgoalRow.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** it, then `npm run check`. Expected: PASS, 0 errors. The page still
  compiles because the existing `subgoal` props are unchanged.
- [ ] **Step 5: Commit** `feat(app): lighter subgoal rows with ring or checkbox, and an other-tasks mode`.

### Task 6: Page layout, e2e, cleanup

**Files:**
- Modify: `app/src/routes/goals/[id]/+page.svelte`
- Modify: `app/e2e/web.e2e.ts:311-324`
- Delete: `app/src/lib/components/goals/GoalNote.svelte`

**Interfaces:**
- Consumes: Tasks 2-5.

**Layout:**
- Back link text becomes `Goals`, and the link sits above everything.
- Outer wrapper on List view at `lg`:
  `lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12 lg:items-start`.
  - The work column is `lg:col-start-2 lg:row-start-1`.
  - The full sidebar comes after the work column in DOM order and gets
    `hidden lg:block lg:sticky lg:top-6 lg:col-start-1 lg:row-start-1 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto`
    plus `dim`.
- Work column, top to bottom:
  1. `PageHeader` (title, subtitle, GitHub link, `GoalStatusControl`), unchanged
     except it now sits in the work column.
  2. The error banner.
  3. `GoalSidebar compact`, with `dim`. It renders on Kanban/Timeline at every width
     and on List below `lg` (`lg:hidden` only when `view === 'list'`).
  4. Tabs, then the tab panel.
- Kanban/Timeline: there is no grid and no full sidebar, so the work column is full
  width.
- Remove the old summary block, its `ProgressBar` import, and `GoalNote`.

**List view panel:**
- `<ul aria-label="Subgoals" class="divide-y divide-subtle">` holds one `SubgoalRow`
  per subgoal (`stagger(index)` delay as now).
- After them comes
  `<SubgoalRow other={{ goalId: goal.id, tasks: goal.directTasks }} initiallyOpen />`,
  only when `goal.directTasks.length > 0`. It sits inside the same `ul`, as a `li`.
- When there are no subgoals and no direct tasks, show one muted line above the add
  links: "Break the goal into subgoals, or add tasks straight to it."
- Under the list, in a `flex flex-wrap gap-x-5` row:
  - `InlineAdd label="+ Add subgoal" inputLabel="New subgoal"`, with the DatePicker
    (`ariaLabel="New subgoal due date"`) in `extra`. It reuses today's `addSubgoal`
    logic, changed to take the title.
  - `InlineAdd label="+ Add task to goal" inputLabel="New direct task"`, with the
    repeats Select in `extra`. It reuses `addDirectTask`. Show it only when
    `goal.directTasks.length === 0`; otherwise the group's own "+ Add task" covers it.

- [ ] **Step 1: Update the e2e test first.** In `web.e2e.ts`, replace lines 311-324
  with:
  ```ts
  const summary = page.getByRole('complementary', { name: 'Goal summary' }).last();
  await expect(summary).toContainText('complete');
  await expect(summary).toContainText('0/0');

  const subgoals = page.getByRole('list', { name: 'Subgoals' });
  await expect(subgoals.getByRole('listitem')).toHaveCount(0);
  await page.getByRole('button', { name: '+ Add subgoal' }).click();
  const input = page.getByLabel('New subgoal', { exact: true });
  await input.fill('E2E subgoal');
  await page.keyboard.press('Enter');
  await expect(subgoals.getByRole('listitem')).toHaveCount(1);
  await expect(subgoals).toContainText('E2E subgoal');
  await expect(summary).toContainText('0/1');
  // Stays open for the next one; Escape closes it (Review Focus 5).
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
  await page.keyboard.press('Escape');
  await expect(input).toBeHidden();
  ```
  Before the add, also assert `page.getByRole('button', { name: '+ Add task to goal' })`
  is visible and `Other tasks` is not (Review Focus 4).
  `.last()` picks the visible full sidebar at desktop width. Playwright's default
  viewport is 1280 wide, so it is `lg`.
- [ ] **Step 2: Rewire the page** as described above, and delete `GoalNote.svelte`.
- [ ] **Step 3: Run** `cd app && npm run check && npm run lint && npm test`. Expected:
  0 errors, prettier clean, all unit tests pass.
- [ ] **Step 4: Run** `npx playwright test e2e/web.e2e.ts e2e/shell.e2e.ts`, if the
  Supabase test project env is set (see `app/README.md`). Otherwise note that it was
  skipped; CI on `dev` runs it. Expected: PASS.
- [ ] **Step 5: Visual check** with `npm run dev` on a goal that has subgoals, direct
  habits, a long motivation and a due date. Check List at 1280px and 390px, and
  Kanban and Timeline at 1280px. Expected: sidebar on the left on List desktop, strip
  everywhere else, and "Other tasks" open.
- [ ] **Step 6: Archived check** (Review Focus 1): archive the goal from the ⋯ menu.
  Expected: the sidebar and strip dim, and Unarchive or Delete dialogs open centered.
- [ ] **Step 7:** Run `graphify update .` from the repo root.
- [ ] **Step 8: Commit** `feat(app): goal detail page with plant sidebar and lighter list`.
