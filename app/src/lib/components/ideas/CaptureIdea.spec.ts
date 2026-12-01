import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import CaptureIdea from './CaptureIdea.svelte';

describe('CaptureIdea', () => {
	const html = () =>
		render(CaptureIdea, { props: { categories: [], onAdd: async () => true } }).body;

	it('is a titled quick line on a card with no border', () => {
		expect(html()).toContain('Plant a new idea');
		expect(html()).toContain('aria-label="New idea title"');
		expect(html()).toMatch(/<form[^>]*class="[^"]*rounded-card bg-surface/);
		expect(html()).not.toMatch(/<form[^>]*class="[^"]*border/);
	});

	it('keeps note, category and tags folded away until asked for', () => {
		expect(html()).toContain('Add details');
		expect(html()).toContain('aria-expanded="false"');
		expect(html()).not.toContain('capture-note');
		expect(html()).not.toContain('Tags for the new idea');
	});
});
