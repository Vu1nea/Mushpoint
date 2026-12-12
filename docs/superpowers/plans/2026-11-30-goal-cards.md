# Goal Cards Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the goals table with a card grid where each goal is a potted plant that grows with progress.

**Architecture:** A pure `plantStage` function picks one of five stages, `GoalPlant.svelte` draws it as inline SVG, and `GoalCard.svelte` composes the card. `routes/goals/+page.svelte` swaps `DataTable` for a list of cards; loading, filtering, drawer and delete flows stay as they are.

**Tech Stack:** SvelteKit (Svelte 5 runes), Tailwind 4, `mushpoint-design` kit, Vitest (node environment, `svelte/server` for markup), Playwright.

**Spec:** `docs/superpowers/specs/2026-11-30-goal-cards-design.md`

## Global Constraints

- Work on `feature/ui-redesign`: the cards build on the redesign, which is not in `dev` yet.
- App only. No server, API, `mushpoint-design`, dashboard or goal detail changes, and no new dependencies.
- `GoalSummary.progress` is a 0–1 ratio. The shown percent and the plant stage both come from `Math.round(progress * 100)`.
- Plant colors: leaves `#8fa98a` and `#a9bfa0`, pot `#b8765a`, flower center `#f0d9a8`, bud and petals `var(--mp-accent)`. They never change with category.
- Sway lasts `0.65s`, moves the plant and not the pot, and nothing animates under `prefers-reduced-motion`.
- Accent-colored text uses `text-accent-ink`, not `text-accent`.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Commands run in `app/`. A Vitest worker dying with `0xC0000409` on Windows means rerun.

## Review Focus

- Progress that rounds across a boundary (`0.004`, `0.335`, `0.996`) or falls outside 0–1: stage always agrees with the shown percent (Task 1).
- Opening the menu, or picking Edit or Delete, must not navigate to the goal (Task 4).
- A 200-character title with no spaces: truncated, no sideways scroll at 390px (Task 4).
- A goal whose category id is missing from the list: neutral "Uncategorized" chip, not an accent one (Task 3).
- Keyboard only: the title link and the menu are both reachable, with a visible focus outline (Task 3 markup, checked by hand in Task 4).

---

### Task 1: Plant stage function

**Files:**
- Create: `app/src/lib/plant.ts`
- Test: `app/src/lib/plant.spec.ts`

**Interfaces:**
- Produces: `type PlantStage = 'seed' | 'sprout' | 'leaves' | 'bud' | 'bloom'` and `plantStage(progress: number): PlantStage`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { plantStage } from './plant';

describe('plantStage', () => {
	it.each([
		[0, 'seed'],
		[0.004, 'seed'],
		[0.005, 'sprout'],
		[0.33, 'sprout'],
		[0.335, 'leaves'],
		[0.66, 'leaves'],
		[0.67, 'bud'],
		[0.994, 'bud'],
		[0.996, 'bloom'],
		[1, 'bloom'],
		[-0.5, 'seed'],
		[1.5, 'bloom']
	] as const)('%s is %s', (progress, stage) => {
		expect(plantStage(progress)).toBe(stage);
	});
});
```

- [ ] **Step 2: Run it** — `npm test -- plant` — expect FAIL, `./plant` not found.
- [ ] **Step 3: Implement** — on the rounded percent: `<= 0` seed, `< 34` sprout, `< 67` leaves, `< 100` bud, otherwise bloom.
- [ ] **Step 4: Run it** — `npm test -- plant` — expect PASS.
- [ ] **Step 5: Commit** — `git add src/lib/plant.ts src/lib/plant.spec.ts`, message `feat(app): map goal progress to a plant stage`.

---

### Task 2: Plant drawing

**Files:**
- Create: `app/src/lib/components/goals/GoalPlant.svelte`
- Test: `app/src/lib/components/goals/GoalPlant.spec.ts`

**Interfaces:**
- Consumes: `plantStage` from `$lib/plant`
- Produces: `<GoalPlant progress={number} />`. Root is `<svg viewBox="0 0 140 110" aria-hidden="true" data-stage={stage}>`, moving parts are inside `<g class="plant">`, the pot is outside it. It sways when an ancestor with class `group` is hovered.

- [ ] **Step 1: Write the failing test**

```ts
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import GoalPlant from './GoalPlant.svelte';

const draw = (progress: number) => render(GoalPlant, { props: { progress } }).body;

describe('GoalPlant', () => {
	it.each([
		[0, 'seed'],
		[0.15, 'sprout'],
		[0.5, 'leaves'],
		[0.8, 'bud'],
		[1, 'bloom']
	] as const)('draws %s as %s', (progress, stage) => {
		expect(draw(progress)).toContain(`data-stage="${stage}"`);
	});

	it('is decoration: the card prints the percent', () => {
		expect(draw(0.5)).toContain('aria-hidden="true"');
	});

	it('colors only the bud and petals from the theme accent', () => {
		for (const progress of [0, 0.15, 0.5]) expect(draw(progress)).not.toContain('--mp-accent');
		for (const progress of [0.8, 1]) expect(draw(progress)).toContain('var(--mp-accent)');
	});
});
```

- [ ] **Step 2: Run it** — `npm test -- GoalPlant` — expect FAIL, component not found.
- [ ] **Step 3: Implement the component** with this artwork (approved in the mockups; `seed` and `leaves` were not mocked and follow the same style). Set colors with the `fill` / `stroke` attributes.

Pot, every stage, outside `g.plant`:

```svg
<path d="M48 82H92L86 108H54Z" fill="#b8765a"/>
<rect x="44" y="76" width="52" height="9" rx="3" fill="#b8765a"/>
```

Stems are `fill="none" stroke="#8fa98a" stroke-width="4" stroke-linecap="round"`.

`seed`:

```svg
<path d="M70 76v-6" /> <!-- stem style -->
<ellipse cx="70" cy="70" rx="5" ry="4" fill="#a9bfa0"/>
```

`sprout`:

```svg
<path d="M70 78Q66 69 70 60" /> <!-- stem style -->
<path d="M70 62q-6.4 -12.8 -16 -8q3.2 11.2 16 8z" fill="#8fa98a"/>
<path d="M70 62q6.4 -12.8 16 -8q-3.2 11.2 -16 8z" fill="#a9bfa0"/>
```

`leaves` and `bud` (same plant; `bud` adds the bud):

```svg
<path d="M70 78Q66 53 70 28" /> <!-- stem style -->
<path d="M69 66q-11.2 -22.4 -28 -14q5.6 19.6 28 14z" fill="#a9bfa0"/>
<path d="M69 56q12 -24 30 -15q-6 21 -30 15z" fill="#8fa98a"/>
<path d="M69 42q-8.8 -17.6 -22 -11q4.4 15.4 22 11z" fill="#8fa98a"/>
<!-- bud only -->
<ellipse cx="70" cy="24" rx="7" ry="10" fill="var(--mp-accent)"/>
```

`bloom`:

```svg
<path d="M70 78Q66 52 70 26" /> <!-- stem style -->
<path d="M69 68q-12.8 -25.6 -32 -16q6.4 22.4 32 16z" fill="#8fa98a"/>
<path d="M69 60q13.6 -27.2 34 -17q-6.8 23.8 -34 17z" fill="#a9bfa0"/>
<path d="M69 45q-9.6 -19.2 -24 -12q4.8 16.8 24 12z" fill="#a9bfa0"/>
<path d="M69 40q8.8 -17.6 22 -11q-4.4 15.4 -22 11z" fill="#8fa98a"/>
<!-- petals r=8, fill var(--mp-accent), at (70,10) (82,19) (77,32) (63,32) (58,19) -->
<circle cx="70" cy="22" r="7" fill="#f0d9a8"/>
```

Motion, in the component's `<style>`:

```css
.plant {
	transform-box: view-box;
	transform-origin: 70px 80px;
}
@media (prefers-reduced-motion: no-preference) {
	:global(.group:hover) .plant {
		animation: sway 0.65s ease-in-out;
	}
}
@keyframes sway {
	25% { transform: rotate(6deg); }
	55% { transform: rotate(-4deg); }
	80% { transform: rotate(2deg); }
}
```

- [ ] **Step 4: Run it** — `npm test -- GoalPlant` — expect PASS.
- [ ] **Step 5: Commit** both files, message `feat(app): draw the goal plant`.

---

### Task 3: Goal card

**Files:**
- Create: `app/src/lib/components/goals/GoalCard.svelte`
- Modify: `app/src/lib/theme/category.ts` (add `badgeStyle`)
- Modify: `app/src/routes/goals/+page.svelte:89-97` (delete the local `badgeStyle`, import it)
- Test: `app/src/lib/components/goals/GoalCard.spec.ts`

**Interfaces:**
- Consumes: `<GoalPlant progress />`
- Produces:
  - `badgeStyle(color: string | null, active?: boolean): string` in `$lib/theme/category`, moved unchanged
  - `<GoalCard goal={GoalSummary} category={Category | undefined} onEdit={() => void} onDelete={() => void} />`, root element `<li>`

- [ ] **Step 1: Write the failing test**

```ts
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { GOAL_STATUS_LABELS, TIMEFRAME_LABELS, type Category, type GoalSummary } from '$lib/api';
import GoalCard from './GoalCard.svelte';

const goal: GoalSummary = {
	id: 7,
	categoryId: 1,
	title: 'Run a half marathon',
	description: null,
	timeframe: 'short',
	status: 'active',
	dueDate: null,
	motivationText: null,
	motivationImagePath: null,
	repoUrl: null,
	createdAt: '2026-01-01T00:00:00Z',
	updatedAt: '2026-01-01T00:00:00Z',
	progress: 0.62,
	subgoalCount: 0,
	taskCount: 0,
	fromIdea: false
};
const health = { id: 1, name: 'Health', colorToken: 'accent-secondary' } as Category;

const draw = (change: Partial<GoalSummary> = {}, category: Category | undefined = health) =>
	render(GoalCard, {
		props: { goal: { ...goal, ...change }, category, onEdit: () => {}, onDelete: () => {} }
	}).body;

describe('GoalCard', () => {
	it('shows the title as a link, the percent, the category and the menu, with no bar', () => {
		const html = draw();
		expect(html).toMatch(/<a[^>]*href="\/goals\/7"/);
		expect(html).toContain('Run a half marathon');
		expect(html).toContain('62%');
		expect(html).toContain('complete');
		expect(html).toContain('Health');
		expect(html).toContain('var(--mp-accent-secondary)');
		expect(html).toContain('aria-label="Actions for Run a half marathon"');
		expect(html).not.toContain('progressbar');
	});

	it('shows a neutral chip when the category is unknown', () => {
		const html = render(GoalCard, {
			props: { goal: { ...goal, categoryId: 99 }, onEdit: () => {}, onDelete: () => {} }
		}).body;
		expect(html).toContain('Uncategorized');
		expect(html).not.toContain('color-mix');
	});

	it('shows the timeframe without a calendar when there is no due date', () => {
		const html = draw();
		expect(html).toContain(TIMEFRAME_LABELS.short);
		expect(html).not.toContain('data-due-icon');
	});

	it('shows a calendar and the warning tone when overdue', () => {
		const html = draw({ dueDate: '2000-01-01' });
		expect(html).toContain('data-due-icon');
		expect(html).toContain('overdue');
		expect(html).toContain('text-warn');
	});

	it('shows a status pill only when not active', () => {
		expect(draw()).not.toContain(GOAL_STATUS_LABELS.active);
		expect(draw({ status: 'archived' })).toContain(GOAL_STATUS_LABELS.archived);
	});

	it('marks a goal promoted from an idea', () => {
		expect(draw({ fromIdea: true })).toContain('Promoted from an idea');
	});
});
```

- [ ] **Step 2: Run it** — `npm test -- GoalCard` — expect FAIL, component not found.
- [ ] **Step 3: Implement.** Move `badgeStyle` first, then the card:
  - `<li class="group relative min-w-0 rounded-card border border-subtle bg-surface …">`; on hover `-translate-y-0.75` and an accent-tinted border, with `motion-reduce:transform-none motion-reduce:transition-none`.
  - Order: centered `GoalPlant` (130px wide, top padding to clear the menu), title row, `percent(goal.progress)` large in `font-display` followed by "complete" in muted text, then after extra gap (`mt-3.5`) chip left and date right, wrapping if narrow.
  - Whole-card click is a stretched link, no `goto`: the title `<a>` is `truncate` with `after:absolute after:inset-0` and a visible focus outline. The menu wrapper (absolute, top right) and the idea icon take `relative`/`absolute` with `z-10`.
  - Chip: `badgeStyle(category ? categoryColor(category.colorToken) : null)`, colored dot only when `category` exists.
  - Date: `goal.dueDate ? dueLabel(goal.dueDate) : TIMEFRAME_LABELS[goal.timeframe]`, class `DUE_CLASSES[dueTone(goal.dueDate)]`; `Icon name="calendar"` inside a `<span data-due-icon>` only when there is a due date.
  - Reuse `Pill` with `statusTone`, and `RowMenu` with the same items as the table (`+page.svelte:333-339`).

- [ ] **Step 4: Run** — `npm test -- GoalCard` then `npm run check` — expect PASS, 0 errors.
- [ ] **Step 5: Commit**, message `feat(app): goal card with plant, percent and category chip`.

---

### Task 4: Card grid on the goals page

**Files:**
- Modify: `app/src/routes/goals/+page.svelte`
- Modify: `app/src/routes/layout.css:35-42` (delete the `.goal-rows` rule and its comment)
- Modify: `app/e2e/web.e2e.ts`, `app/e2e/shell.e2e.ts`

**Interfaces:**
- Consumes: `<GoalCard goal category onEdit onDelete />`
- Produces: `<ul aria-label="All goals">` with one `listitem` per visible goal; when none are visible the `empty` text renders inside the same list as a single `listitem` spanning all columns.

- [ ] **Step 1: Update the e2e specs** so they describe cards:
  - `web.e2e.ts` `removeRow`: take a container locator role. For goals use `page.getByRole('list', { name: 'All goals' }).getByRole('listitem')`; ideas stay on the table.
  - Delete-from-menu test: same locator, same dialog assertions.
  - Journey step "A sees the goal as a table row": rename to "as a card"; drop the column header loop; the card contains `Uncategorized` and `0%`, and its title link has `href` matching `/\/goals\/\d+$/`. Before following the link, open the card's menu, press Escape, and assert `await expect(page).toHaveURL(/\/goals$/)`.
  - User B step and `shell.e2e.ts:55-69`: `getByRole('list', { name: 'All goals' })` contains the empty message.
  - Add to the delete test, before deleting: at width 390, `scrollWidth - clientWidth <= 0`. Create that goal with a 200-character title without spaces in its random part (copy the construction from the task list test).
  - Leave the dashboard's `Active goals` table assertion alone.
- [ ] **Step 2: Swap the markup.** Remove `columns`, `cellContent`, `DataTable`, `ProgressBar`, `RowMenu`, `Pill`, `open` and any import left unused. Grid classes: `grid gap-3.5 grid-cols-[repeat(auto-fill,minmax(min(14rem,100%),1fr))]`, inside the existing `page-gutter pb-6` wrapper and `{#if !data.error}`. Pass `category={goal.categoryId ? categoryById.get(goal.categoryId) : undefined}`. `categoryName` stays for search.
- [ ] **Step 3: Verify** — `npm run check && npm run lint && npm test` — expect 0 errors, all tests pass. Run `npm run format` if lint complains.
- [ ] **Step 4: E2E** — `npm run test:e2e` if `.env.e2e` exists (see `app/README.md`). It does not on this machine at plan time; then say it was not run and let CI cover it.
- [ ] **Step 5: Look at it** with the dev server: both themes, 390px and desktop, each status tab, Tab key through a card, hover sway.
- [ ] **Step 6: Commit**, message `feat(app): goals page shows plant cards instead of a table`.
