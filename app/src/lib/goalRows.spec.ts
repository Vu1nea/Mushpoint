import { describe, expect, it } from 'vitest';
import type { TaskSummary } from './api/types';
import { subgoalMark, taskCount } from './goalRows';

function task(over: Partial<TaskSummary> = {}): TaskSummary {
	return {
		id: 1,
		title: 't',
		status: 'todo',
		dueDate: null,
		goalId: 1,
		subgoalId: null,
		recurrence: null,
		createdAt: '2026-01-01T00:00:00Z',
		updatedAt: '2026-01-01T00:00:00Z',
		completedToday: false,
		expectedToday: true,
		...over
	};
}

describe('taskCount', () => {
	it('is zero for no tasks', () => {
		expect(taskCount([])).toEqual({ done: 0, total: 0 });
	});

	it('counts done by the board column, so a habit not due today is done', () => {
		const tasks = [
			task({ status: 'done' }),
			task(),
			task({ recurrence: 'daily' }),
			task({ recurrence: 'daily', expectedToday: false })
		];
		expect(taskCount(tasks)).toEqual({ done: 2, total: 4 });
	});
});

describe('subgoalMark', () => {
	it('is a checkbox with no tasks', () => {
		expect(subgoalMark({ tasks: [] })).toBe('checkbox');
	});

	it('is a checkbox when every task is a habit', () => {
		const tasks = [task({ recurrence: 'daily' }), task({ recurrence: 'weekly' })];
		expect(subgoalMark({ tasks })).toBe('checkbox');
	});

	it('is a ring when any task counts toward progress', () => {
		expect(subgoalMark({ tasks: [task({ recurrence: 'daily' }), task()] })).toBe('ring');
	});
});
