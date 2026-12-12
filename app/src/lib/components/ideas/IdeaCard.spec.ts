import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { Category, Idea } from '$lib/api';
import IdeaCard from './IdeaCard.svelte';

const idea: Idea = {
	id: 3,
	title: 'Weekend pottery class',
	note: 'Studio near the library',
	promotedGoalId: null,
	categoryId: 1,
	tags: ['hobby', 'art', 'weekend', 'someday'].map((name, id) => ({ id, name })),
	createdAt: '2026-01-01T00:00:00Z',
	updatedAt: '2026-01-01T00:00:00Z'
};
const health = { id: 1, name: 'Health', colorToken: 'accent-secondary' } as Category;

const draw = (change: Partial<Idea> = {}, category: Category | undefined = health) =>
	render(IdeaCard, {
		props: {
			idea: { ...idea, ...change },
			category,
			onEdit: () => {},
			onDelete: () => {},
			onPlant: () => {}
		}
	}).body;

describe('IdeaCard', () => {
	it('shows the title, the note, the category, the menu and Plant it', () => {
		const html = draw();
		expect(html).toMatch(/<h2[^>]*>Weekend pottery class<\/h2>/);
		// Editing is in the menu only, so nothing covers the card.
		expect(html).not.toContain('after:inset-0');
		expect(html).toContain('Studio near the library');
		expect(html).toContain('Health');
		expect(html).toContain('aria-label="Actions for Weekend pottery class"');
		expect(html).toContain('aria-label="Plant it: Weekend pottery class"');
	});

	it('shows three tags and counts the rest', () => {
		const html = draw();
		for (const name of ['hobby', 'art', 'weekend']) expect(html).toContain(name);
		expect(html).not.toContain('someday');
		expect(html).toContain('+1');
	});

	it('draws a decorative seed packet striped in the category color', () => {
		const html = draw();
		expect(html).toMatch(/<svg[^>]*aria-hidden="true"[^>]*data-packet/);
		expect(html).toContain('stroke="var(--mp-accent-secondary)"');
		expect(html).toContain('SEEDS');
	});

	it('uses a neutral stripe and no chip without a category', () => {
		const html = render(IdeaCard, {
			props: {
				idea: { ...idea, categoryId: null },
				onEdit: () => {},
				onDelete: () => {},
				onPlant: () => {}
			}
		}).body;
		expect(html).toContain('stroke="#c9b48c"');
		expect(html).not.toContain('color-mix');
		expect(html).not.toContain('Uncategorized');
	});
});
