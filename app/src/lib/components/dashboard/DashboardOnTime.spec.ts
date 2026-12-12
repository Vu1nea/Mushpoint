import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { TaskSummary } from '$lib/api';
import { dayKey } from '$lib/dashboard';
import DashboardOnTime from './DashboardOnTime.svelte';

const today = dayKey(new Date());

const task: TaskSummary = {
	id: 1,
	title: 'File taxes',
	status: 'done',
	dueDate: today,
	goalId: null,
	subgoalId: null,
	recurrence: null,
	createdAt: `${today}T00:00:00Z`,
	updatedAt: `${today}T00:00:00Z`,
	completedToday: false,
	expectedToday: true
};

const draw = (tasks: TaskSummary[]) => render(DashboardOnTime, { props: { tasks } }).body;

describe('DashboardOnTime', () => {
	it('shows only the message when nothing was due in the period', () => {
		const html = draw([{ ...task, dueDate: '2000-01-01' }]);
		expect(html).toContain('No tasks were due in this period.');
		expect(html).not.toContain('<svg');
		expect(html).not.toContain('<table');
	});

	it('draws the chart and its table when something was due', () => {
		const html = draw([task]);
		expect(html).toContain('<svg');
		expect(html).toContain('<table');
		expect(html).not.toContain('No tasks were due in this period.');
	});

	it('sizes axis labels like the other small text on the page', () => {
		const html = draw([task]);
		expect(html).toContain('text-xs');
		expect(html).not.toContain('text-[10px]');
	});
});
