import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import GoalsEmptyState from './GoalsEmptyState.svelte';
import type { GoalFilter } from '../../../routes/goals/+page';

const draw = (filter: GoalFilter, narrowed = false) =>
	render(GoalsEmptyState, {
		props: { filter, narrowed, onCreate: () => {}, onClear: () => {} }
	}).body;

describe('GoalsEmptyState', () => {
	it('shows a seedling, the message and a create button on the active tab', () => {
		const html = draw('active');
		expect(html).toContain('data-stage="seed"');
		expect(html).toContain('No active goals here yet');
		expect(html).toContain('Create one to start tracking progress.');
		expect(html).toContain('New Goal');
	});

	it('offers to create a goal on the all tab', () => {
		const html = draw('all');
		expect(html).toContain('No goals here yet');
		expect(html).toContain('New Goal');
	});

	it.each(['completed', 'archived'] as const)('has no create button on the %s tab', (filter) => {
		const html = draw(filter);
		expect(html).toContain(`No ${filter} goals here yet`);
		expect(html).not.toContain('<button');
		expect(html).not.toContain('Create one');
	});

	it('offers to clear instead when search or filters hide every goal', () => {
		const html = draw('active', true);
		expect(html).toContain('No goals match your search or filters');
		expect(html).toContain('Clear search and filters');
		expect(html).not.toContain('New Goal');
		expect(html).not.toContain('here yet');
	});
});
