import type { Goal, GoalInput } from './api/types';

/** A stored goal as an update body. The update replaces the whole goal, so change one
 * field by spreading over this. */
export function toGoalInput(goal: Goal): GoalInput {
	return {
		categoryId: goal.categoryId,
		title: goal.title,
		description: goal.description,
		timeframe: goal.timeframe,
		dueDate: goal.dueDate,
		motivationText: goal.motivationText,
		motivationImagePath: goal.motivationImagePath,
		repoUrl: goal.repoUrl
	};
}
