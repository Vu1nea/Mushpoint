import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import IdeasEmptyState from './IdeasEmptyState.svelte';

describe('IdeasEmptyState', () => {
	it('shows a packet, the message and the hint, with no button', () => {
		const html = render(IdeasEmptyState, {
			props: { message: 'No ideas yet.', hint: 'Capture one above.' }
		}).body;
		expect(html).toContain('data-packet');
		expect(html).toContain('No ideas yet.');
		expect(html).toContain('Capture one above.');
		expect(html).not.toContain('<button');
	});

	it('offers to clear search and filters when asked to', () => {
		const html = render(IdeasEmptyState, {
			props: { message: 'No ideas match.', onClear: () => {} }
		}).body;
		expect(html).toContain('No ideas match.');
		expect(html).toContain('Clear search and filters');
	});
});
