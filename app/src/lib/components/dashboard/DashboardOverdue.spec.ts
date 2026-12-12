import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { TaskSummary } from '$lib/api';
import DashboardOverdue from './DashboardOverdue.svelte';

const task: TaskSummary = {
	id: 1,
	title: 'File taxes',
	status: 'todo',
	dueDate: '2000-01-01',
	goalId: null,
	subgoalId: null,
	recurrence: null,
	createdAt: '2000-01-01T00:00:00Z',
	updatedAt: '2000-01-01T00:00:00Z',
	completedToday: false,
	expectedToday: true
};

const draw = (tasks: TaskSummary[]) =>
	render(DashboardOverdue, { props: { tasks, onMutated: () => {}, onError: () => {} } }).body;

describe('DashboardOverdue', () => {
	it('renders no card when nothing is overdue', () => {
		for (const tasks of [[], [{ ...task, status: 'done' as const }]]) {
			expect(draw(tasks)).not.toContain('<section');
		}
	});

	it('lists an overdue task', () => {
		expect(draw([task])).toContain('File taxes');
	});
});
