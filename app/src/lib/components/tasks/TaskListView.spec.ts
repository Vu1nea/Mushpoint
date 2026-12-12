import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { TaskSummary } from '$lib/api';
import TaskListView from './TaskListView.svelte';

const task: TaskSummary = {
	id: 1,
	title: 'File taxes',
	status: 'todo',
	dueDate: null,
	goalId: null,
	subgoalId: null,
	recurrence: null,
	createdAt: '2000-01-01T00:00:00Z',
	updatedAt: '2000-01-01T00:00:00Z',
	completedToday: false,
	expectedToday: true
};

const draw = (tasks: TaskSummary[], query = '') =>
	render(TaskListView, {
		props: {
			tasks,
			status: 'all',
			query,
			goals: [],
			subgoals: [],
			onMutated: () => {},
			onError: () => {},
			onEditTask: () => {},
			onDeleteTask: () => {},
			onCreate: () => {},
			onClear: () => {}
		}
	}).body;

describe('TaskListView empty state', () => {
	it('invites a first task when there are none', () => {
		const html = draw([]);
		expect(html).toContain('<svg');
		expect(html).toContain('No tasks yet.');
		expect(html).toContain('Add one to get going.');
		expect(html).toContain('New Task');
		expect(html).not.toContain('role="table"');
	});

	it('offers to clear the search when it hides every task', () => {
		const html = draw([task], 'zzz');
		expect(html).toContain('No tasks match.');
		expect(html).toContain('Clear search and filters');
		expect(html).not.toContain('New Task');
		expect(html).not.toContain('role="table"');
	});

	it('shows the table when a task matches', () => {
		const html = draw([task]);
		expect(html).toContain('role="table"');
		expect(html).toContain('File taxes');
		expect(html).not.toContain('No tasks');
	});
});
