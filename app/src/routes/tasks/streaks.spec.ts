import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Page from './+page.svelte';

const draw = () =>
	render(Page, {
		props: { data: { tasks: [], streaks: [], goals: [], subgoals: [], error: null } as never }
	}).body;

describe('tasks page streaks section', () => {
	it('shows the campfire and how to start when there are no habits', () => {
		const html = draw();
		expect(html).toContain('data-art="campfire"');
		expect(html).toContain('No habits tracked yet.');
		expect(html).toContain('Make a task repeat to start a streak.');
	});
});
