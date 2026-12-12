import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { SubgoalDetail, TaskSummary } from '$lib/api/types';
import SubgoalRow from './SubgoalRow.svelte';

function task(id: number, over: Partial<TaskSummary> = {}): TaskSummary {
	return {
		id,
		title: `t${id}`,
		status: 'todo',
		dueDate: null,
		goalId: 1,
		subgoalId: 1,
		recurrence: null,
		createdAt: '2026-01-01T00:00:00Z',
		updatedAt: '2026-01-01T00:00:00Z',
		completedToday: false,
		expectedToday: true,
		...over
	};
}

function subgoal(over: Partial<SubgoalDetail> = {}): SubgoalDetail {
	return {
		id: 1,
		goalId: 1,
		title: 'Build pages',
		dueDate: null,
		isComplete: false,
		position: 0,
		createdAt: '2026-01-01T00:00:00Z',
		updatedAt: '2026-01-01T00:00:00Z',
		progress: 0,
		tasks: [],
		...over
	};
}

const handlers = { onMutated: () => {}, onError: () => {} };
const draw = (over: Partial<SubgoalDetail>) =>
	render(SubgoalRow, { props: { ...handlers, onEdit: () => {}, subgoal: subgoal(over) } }).body;

describe('SubgoalRow', () => {
	it('shows a ring, not a checkbox, when tasks count toward progress', () => {
		const body = draw({ progress: 0.6, tasks: [task(1)] });
		expect(body).toContain('Build pages, 60% done');
		expect(body).not.toContain('Mark Build pages complete');
	});

	it('shows a checkbox when only habits', () => {
		const body = draw({ tasks: [task(1, { recurrence: 'daily' })] });
		expect(body).toContain('Mark Build pages complete');
	});

	it('counts done over all tasks', () => {
		const body = draw({ tasks: [task(1, { status: 'done' }), task(2), task(3)] });
		expect(body).toContain('1/3');
	});

	it('strikes through a finished subgoal', () => {
		expect(draw({ progress: 1 })).toContain('line-through');
		expect(draw({ progress: 0.5 })).not.toContain('line-through');
	});

	it('warns about an overdue date', () => {
		expect(draw({ dueDate: '2000-01-01' })).toContain('text-warn');
	});

	it('groups direct tasks as an open row without edit or delete', () => {
		const other = {
			goalId: 1,
			tasks: [task(1, { subgoalId: null }), task(2, { subgoalId: null })]
		};
		const body = render(SubgoalRow, {
			props: { ...handlers, other, initiallyOpen: true }
		}).body;
		expect(body).toContain('Other tasks');
		expect(body).toContain('aria-expanded="true"');
		expect(body).toContain('+ Add task');
		expect(body).not.toContain('Edit');
		expect(body).not.toContain('Delete Other tasks');
	});
});
