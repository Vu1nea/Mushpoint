import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { TaskSummary } from '$lib/api';
import { dayKey } from '$lib/dashboard';
import DashboardTasksToday from './DashboardTasksToday.svelte';

const today = dayKey(new Date());

const task: TaskSummary = {
	id: 1,
	title: 'File taxes',
	status: 'todo',
	dueDate: today,
	goalId: null,
	subgoalId: null,
	recurrence: null,
	createdAt: `${today}T00:00:00Z`,
	updatedAt: `${today}T00:00:00Z`,
	completedToday: false,
	expectedToday: true
};

const draw = (tasks: TaskSummary[]) =>
	render(DashboardTasksToday, {
		props: { tasks, goals: [], onMutated: () => {}, onError: () => {} }
	}).body;

describe('DashboardTasksToday', () => {
	it('shows the paper plane when nothing is due', () => {
		const html = draw([]);
		expect(html).toContain('data-art="paper-plane"');
		expect(html).toContain('Nothing due today.');
		expect(html).not.toContain('role="table"');
	});

	it('lists a task due today', () => {
		const html = draw([task]);
		expect(html).toContain('role="table"');
		expect(html).toContain('File taxes');
		expect(html).not.toContain('data-art="paper-plane"');
	});
});
