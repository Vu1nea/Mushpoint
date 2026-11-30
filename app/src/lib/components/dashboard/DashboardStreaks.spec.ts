import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { StreakCard } from '$lib/api';
import DashboardStreaks from './DashboardStreaks.svelte';

const card: StreakCard = {
	task: {
		id: 1,
		title: 'Daily Neetcode',
		status: 'todo',
		dueDate: null,
		goalId: null,
		subgoalId: null,
		recurrence: 'daily',
		createdAt: '2026-01-01T00:00:00Z',
		updatedAt: '2026-01-01T00:00:00Z'
	},
	current: 0,
	longest: 2,
	doneToday: false,
	cells: []
};

const draw = (doneToday: boolean) =>
	render(DashboardStreaks, {
		props: { streaks: [{ ...card, doneToday }], onMutated: () => {}, onError: () => {} }
	}).body;

describe('DashboardStreaks', () => {
	it('offers a checkbox to mark each habit done today', () => {
		const html = draw(false);
		expect(html).toContain('Done today: Daily Neetcode');
		expect(html).toContain('type="checkbox"');
		expect(html).not.toMatch(/<input[^>]*\schecked/);
	});

	it('shows a habit already done today as checked', () => {
		expect(draw(true)).toMatch(/<input[^>]*\schecked/);
	});
});

describe('DashboardStreaks empty state', () => {
	const empty = () =>
		render(DashboardStreaks, {
			props: { streaks: [], onMutated: () => {}, onError: () => {} }
		}).body;

	it('shows the campfire and how to start when there are no habits', () => {
		const html = empty();
		expect(html).toContain('data-art="campfire"');
		expect(html).toContain('No habits tracked yet.');
		expect(html).toContain('Make a task repeat to start a streak.');
	});

	it('drops the campfire once there is a habit', () => {
		expect(draw(false)).not.toContain('data-art="campfire"');
	});
});
