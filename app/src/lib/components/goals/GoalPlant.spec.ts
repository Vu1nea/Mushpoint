import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import GoalPlant from './GoalPlant.svelte';

const draw = (progress: number) => render(GoalPlant, { props: { progress } }).body;

describe('GoalPlant', () => {
	it.each([
		[0, 'seed'],
		[0.15, 'sprout'],
		[0.5, 'leaves'],
		[0.8, 'bud'],
		[1, 'bloom']
	] as const)('draws %s as %s', (progress, stage) => {
		expect(draw(progress)).toContain(`data-stage="${stage}"`);
	});

	it('is decoration: the card prints the percent', () => {
		expect(draw(0.5)).toContain('aria-hidden="true"');
	});

	it('colors only the bud and petals from the theme accent', () => {
		for (const progress of [0, 0.15, 0.5]) expect(draw(progress)).not.toContain('--mp-accent');
		for (const progress of [0.8, 1]) expect(draw(progress)).toContain('var(--mp-accent)');
	});
});
