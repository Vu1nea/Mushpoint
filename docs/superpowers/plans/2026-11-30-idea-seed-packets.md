# Idea seed packets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the ideas table with seed packet cards, one-line capture and an optional category per idea.

**Architecture:** An add-only migration and the idea repo carry `categoryId`. The app draws cards with new components in `app/src/lib/components/ideas/`; `ideas/+page.svelte` composes them.

**Tech Stack:** Express 5, Postgres, zod, SvelteKit, Tailwind 4, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-30-idea-seed-packets-design.md`

## Global Constraints

- `server/src/types.ts` and `app/src/lib/api/types.ts` stay byte-identical.
- Another user's category answers 404.
- Accent text uses `text-accent-ink`.
- Packet paper `#f3e6c8`, neutral strip `#c9b48c`, label "SEEDS" about 10px in a `0 0 96 116` viewBox.
- No `mushpoint-design` changes. Migrations only add.
- No commits unless the user asks.

## Review Focus

- Quick add while a search or tag filter is active: the new packet is visible.
- Enter pressed twice during a slow save: one idea.
- Failed quick add: the typed title is not lost.
- 200-character title or unbroken note at phone width: no sideways scroll.
- Category deleted: its ideas stay, with the neutral strip.

---

### Task 1: Ideas carry a category (server)

**Files:**
- Create: `server/src/db/migrations/0007_idea_category.sql`
- Modify: `server/src/types.ts`, `app/src/lib/api/types.ts`, `server/src/schemas.ts`, `server/src/repo/idea.ts`, `server/src/postman.ts`, generated OpenAPI and Postman files
- Test: `server/src/repo/idea.spec.ts`, `server/src/routes/idor.spec.ts`

**Interfaces:**
- Produces: `Idea.categoryId: number | null`; `IdeaInput.categoryId?: number | null` (absent: none on create, unchanged on update).

- [ ] Write failing tests in `idea.spec.ts`: create stores `categoryId`; update without the key keeps it; update with `null` clears it; unknown id rejects `not_found`; `category.remove` leaves the idea with `categoryId` null. Add IDOR attack `create idea in their category` expecting 404.
- [ ] Run `npm test -- idea idor`; expect failures.
- [ ] Add the migration (column referencing `categories(id) ON DELETE SET NULL`, index `idx_ideas_category`), types, `categoryId: nullableId.optional()`, repo check through `category.get`, Postman create body `categoryId: '{{categoryId}}'`.
- [ ] Run `npm test`, `npm run check`, `npm run openapi`, `npm run postman`; all pass.

### Task 2: Packet, card and empty state (app)

**Files:**
- Create: `app/src/lib/components/ideas/{SeedPacket,IdeaCard,IdeasEmptyState}.svelte`, `IdeaCard.spec.ts`, `IdeasEmptyState.spec.ts`

**Interfaces:**
- `SeedPacket({ color?: string })`, default `#c9b48c`.
- `IdeaCard({ idea: Idea, category?: Category, onEdit(), onDelete(), onPlant() })`, renders an `li.group`.
- `IdeasEmptyState({ message: string, hint?: string, onClear?: () => void })`.

- [ ] Write failing server-render tests: card shows title, note, category chip and color, 3 tags and "+1", "Plant it" labelled `Plant it: <title>`, menu `Actions for <title>`; no category shows `#c9b48c` and no chip; packet is `aria-hidden`. Empty state shows message, hint, and "Clear search and filters" only with `onClear`.
- [ ] Run `npm test -- ideas`; expect failures.
- [ ] Implement. Motion only under `(hover: hover) and (prefers-reduced-motion: no-preference)`.
- [ ] Run `npm test -- ideas`; pass.

### Task 3: Page, drawers and e2e

**Files:**
- Modify: `app/src/routes/ideas/+page.svelte`, `IdeaDrawer.svelte`, `GoalDrawer.svelte`, `DashboardQuickAdd.svelte`, `app/src/lib/components/ui/index.ts`, `app/e2e/web.e2e.ts`, `app/e2e/shell.e2e.ts`

**Interfaces:**
- `button` outline style shared as `outlineButton` from `$lib/components/ui`.
- `IdeaDrawer` gains `categories: Category[]`.
- `GoalDrawer` `prefill` gains `categoryId?: number | null`.

- [ ] Rewrite the ideas e2e cases for the list labelled "Ideas", the quick line (button "Add"), edit drawer tags and category, and menu items Edit and Delete.
- [ ] Implement: quick line clears the title only after success, ignores submits while busy, then clears search and tag filter; grid; empty states; drawer category Select; prefill.
- [ ] Run `npm run check`, `npm run lint`, `npm test`, `npm run build`; e2e if the Supabase test project is configured.
- [ ] Look at the page in a browser in both themes and at phone width.
