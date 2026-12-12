# Campfire empty state Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Show an unlit campfire where there are no habits.

**Architecture:** `Campfire.svelte` (SVG) inside `StreaksEmptyState.svelte` (`compact?: boolean`),
used by `DashboardStreaks.svelte` (compact) and `routes/tasks/+page.svelte`.

**Tech Stack:** Svelte 5, Tailwind, Vitest server rendering.

**Spec:** `docs/superpowers/specs/2026-11-30-streaks-empty-state-design.md`

## Global Constraints

- Copy: "No habits tracked yet." and "Make a task repeat to start a streak."
- Only the spark moves: 0.65s, hover pointer only, none under reduced motion.
- No buttons, server or design-package change. No commits unless asked.

## Review Focus

- Light theme: logs and stones stay visible.

---

### Task 1: Campfire and both places

- [ ] Tests in `DashboardStreaks.spec.ts` and `routes/tasks/streaks.spec.ts`: no habits
      renders `data-art="campfire"` and both lines; with a habit, no campfire.
- [ ] Run, expect failure. Implement. `npm test`, `npm run check`, expect clean.
- [ ] Screenshot both themes.
