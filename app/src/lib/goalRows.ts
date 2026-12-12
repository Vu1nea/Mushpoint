import type { SubgoalDetail, TaskSummary } from './api/types';
import { taskColumn } from './kanban';

/** Done/total for a goal-detail row; done by board column, the same rule as `goalStats`. */
export function taskCount(tasks: TaskSummary[]): { done: number; total: number } {
	return {
		done: tasks.filter((task) => taskColumn(task) === 'done').length,
		total: tasks.length
	};
}

/** A ring when some task counts toward progress (not a habit), else a tickable checkbox. */
export function subgoalMark(subgoal: Pick<SubgoalDetail, 'tasks'>): 'ring' | 'checkbox' {
	return subgoal.tasks.some((task) => task.recurrence === null) ? 'ring' : 'checkbox';
}
