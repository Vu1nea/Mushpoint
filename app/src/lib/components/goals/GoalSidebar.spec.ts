import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import GoalSidebar from './GoalSidebar.svelte';

const stats = {
	progressPct: 45,
	subgoalsDone: 2,
	subgoalsTotal: 4,
	tasksDone: 7,
	tasksTotal: 12
};

type Props = Parameters<typeof render<typeof GoalSidebar>>[1];

function draw(over: Record<string, unknown> = {}) {
	const props = {
		stats,
		progress: 0.45,
		dueDate: '2099-12-14',
		motivation: 'Because',
		description: null,
		onSaveMotivation: async () => {},
		...over
	};
	return render(GoalSidebar, { props } as unknown as NonNullable<Props>).body;
}

describe('GoalSidebar', () => {
	it('shows the plant, percent and counts under one name', () => {
		const body = draw();
		for (const text of ['aria-label="Goal summary"', '45%', 'complete', '2/4', '7/12']) {
			expect(body).toContain(text);
		}
		expect(body).toContain('aria-hidden="true"');
	});

	it('says None without a due date', () => {
		expect(draw({ dueDate: null })).toContain('None');
	});

	it('warns about an overdue date', () => {
		expect(draw({ dueDate: '2000-01-01' })).toContain('text-warn');
		expect(draw()).not.toContain('text-warn');
	});

	it('folds a long motivation', () => {
		const body = draw({ motivation: 'm'.repeat(300) });
		expect(body).toContain('line-clamp-6');
		expect(body).toContain('Show more');
	});

	it('folds a long description', () => {
		expect(draw({ description: 'd'.repeat(200) })).toContain('line-clamp-3');
	});

	it('invites a motivation when there is none', () => {
		expect(draw({ motivation: null })).toContain('Add why this goal matters');
	});

	it('compact: one line of counts instead of the list', () => {
		const body = draw({ compact: true });
		expect(body).toContain('aria-label="Goal summary"');
		// Tags stripped: the due part sits in its own span for the warning color.
		const text = body.replace(/<[^>]*>/g, '');
		expect(text).toContain('2/4 subgoals · 7/12 tasks · due ');
		expect(body).not.toContain('<dl');
	});

	it('compact: leaves out the due part without a date', () => {
		const body = draw({ compact: true, dueDate: null });
		expect(body).toContain('7/12 tasks');
		expect(body).not.toContain('· due');
	});

	it('compact: warns about an overdue date', () => {
		expect(draw({ compact: true, dueDate: '2000-01-01' })).toContain('text-warn');
	});

	it('compact: no Why button with nothing to show', () => {
		expect(draw({ compact: true, motivation: null, description: null })).not.toContain('Why');
	});

	it('compact: a closed Why toggle when there is a reason', () => {
		const body = draw({ compact: true });
		expect(body).toContain('aria-expanded="false"');
		expect(body).toContain('Why');
	});
});
