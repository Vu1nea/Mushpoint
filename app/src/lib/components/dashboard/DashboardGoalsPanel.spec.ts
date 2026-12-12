import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { GoalSummary } from '$lib/api';
import DashboardGoalsPanel from './DashboardGoalsPanel.svelte';

const draw = (goals: GoalSummary[]) =>
	render(DashboardGoalsPanel, { props: { goals, categories: [] } }).body;

describe('DashboardGoalsPanel', () => {
	it('shows the seedling when there are no active goals', () => {
		const html = draw([]);
		expect(html).toContain('data-stage="seed"');
		expect(html).toContain('No active goals yet.');
		expect(html).not.toContain('role="table"');
	});

	it('lists a goal without the seedling', () => {
		const goal = { id: 1, title: 'Run 5k', categoryId: null, progress: 0 } as GoalSummary;
		const html = draw([goal]);
		expect(html).toContain('role="table"');
		expect(html).toContain('Run 5k');
		expect(html).not.toContain('data-stage');
	});
});
