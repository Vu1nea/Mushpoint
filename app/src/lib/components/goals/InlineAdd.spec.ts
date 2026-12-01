import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import InlineAdd from './InlineAdd.svelte';

const base = { label: '+ Add subgoal', inputLabel: 'New subgoal', onAdd: () => {} };

describe('InlineAdd', () => {
	it('is just a link until opened', () => {
		const body = render(InlineAdd, { props: base }).body;
		expect(body).toContain('+ Add subgoal');
		expect(body).not.toContain('<input');
	});

	it('shows a named input in a form when open', () => {
		const body = render(InlineAdd, { props: { ...base, open: true } }).body;
		expect(body).toContain('<form');
		expect(body).toContain('aria-label="New subgoal"');
	});

	it('offers a cancel button that does not submit the form', () => {
		const body = render(InlineAdd, { props: { ...base, open: true } }).body;
		expect(body).toMatch(/<button[^>]*type="button"/);
		expect(body).toContain('aria-label="Cancel"');
	});
});
