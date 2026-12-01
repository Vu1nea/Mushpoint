import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import MotivationEditor from './MotivationEditor.svelte';

const draw = (draft?: string) =>
	render(MotivationEditor, { props: { onSave: async () => {}, draft } }).body;

describe('MotivationEditor', () => {
	it('is a named textbox inviting a reason, with no save button yet', () => {
		const body = draw();
		expect(body).toContain('<textarea');
		expect(body).toContain('aria-label="Why this goal matters"');
		expect(body).toContain('placeholder="+ Add why this goal matters"');
		expect(body).not.toContain('Save changes');
	});

	it('offers to save once something is typed', () => {
		const body = draw('Because');
		expect(body).toContain('Save changes');
		// Outlined, so the page keeps one filled button.
		expect(body).toContain('border-accent-ink');
		expect(body).not.toMatch(/bg-accent[ "]/);
	});

	it('does not offer to save blank space', () => {
		expect(draw('  \n ')).not.toContain('Save changes');
	});

	describe('editing a saved reason', () => {
		const edit = (draft?: string) =>
			render(MotivationEditor, { props: { onSave: async () => {}, saved: 'Because', draft } }).body;

		it('starts as just the filled textbox', () => {
			expect(edit()).toMatch(/<textarea[^>]*>Because<\/textarea>/);
			expect(edit()).not.toContain('Save changes');
		});

		it('offers to save a change, including clearing it', () => {
			expect(edit('Because I can')).toContain('Save changes');
			expect(edit('')).toContain('Save changes');
		});

		it('ignores a change of surrounding space only', () => {
			expect(edit(' Because ')).not.toContain('Save changes');
		});
	});
});
