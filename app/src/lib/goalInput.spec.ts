import { describe, expect, it } from 'vitest';
import type { GoalDetail } from './api/types';
import { toGoalInput } from './goalInput';

const goal: GoalDetail = {
	id: 7,
	categoryId: 3,
	title: 'Ship',
	description: 'About',
	timeframe: 'short',
	status: 'active',
	dueDate: '2099-01-01',
	motivationText: null,
	motivationImagePath: 'u/pic.png',
	repoUrl: 'https://example.com',
	createdAt: '2026-01-01T00:00:00Z',
	updatedAt: '2026-01-01T00:00:00Z',
	progress: 0,
	category: null,
	subgoals: [],
	directTasks: [],
	fromIdea: false
};

describe('toGoalInput', () => {
	// The update replaces the whole goal, so a field left out here would be wiped.
	it('keeps every editable field and nothing else', () => {
		expect(toGoalInput(goal)).toStrictEqual({
			categoryId: 3,
			title: 'Ship',
			description: 'About',
			timeframe: 'short',
			dueDate: '2099-01-01',
			motivationText: null,
			motivationImagePath: 'u/pic.png',
			repoUrl: 'https://example.com'
		});
	});
});
