import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import SubgoalRing from './SubgoalRing.svelte';

const draw = (progress: number) =>
	render(SubgoalRing, { props: { progress, label: 'Build pages' } }).body;

describe('SubgoalRing', () => {
	it('names the subgoal and its percent', () => {
		const body = draw(0.6);
		expect(body).toContain('role="img"');
		expect(body).toContain('aria-label="Build pages, 60% done"');
		expect(body).toContain('stroke-dasharray="60 100"');
	});

	it('draws an empty ring at zero', () => {
		const body = draw(0);
		expect(body).toContain('data-progress="0"');
		expect(body).not.toContain('stroke-dasharray');
		expect(body).toContain('data-done="false"');
	});

	it('shows done at 100%', () => {
		expect(draw(1)).toContain('data-done="true"');
	});

	it('clamps progress to 0-1', () => {
		expect(draw(1.4)).toContain('data-progress="1"');
		expect(draw(-0.2)).toContain('data-progress="0"');
	});
});
