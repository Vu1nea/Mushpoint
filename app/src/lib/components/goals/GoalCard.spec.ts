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
