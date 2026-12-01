<!-- app/src/lib/components/ideas/IdeaDrawer.svelte -->
<script lang="ts">
	import { tick } from 'svelte';
	import { createIdea, updateIdea, type Category, type Idea } from '$lib/api';
	import FormModal from '../ui/FormModal.svelte';
	import Icon from '../ui/Icon.svelte';
	import Select from 'mushpoint-design/svelte/Select.svelte';
	import TagInput from 'mushpoint-design/svelte/TagInput.svelte';
	import { field, tagField } from '../ui';

	interface Props {
		open: boolean;
		/** Null creates an idea; an idea edits it in place. */
		idea?: Idea | null;
		categories: Category[];
		onClose: () => void;
		onSaved: () => Promise<void> | void;
	}

	let { open, idea = null, categories, onClose, onSaved }: Props = $props();

	let submitting = $state(false);
	let error = $state<unknown>(null);
	let titleMissing = $state(false);
	let shake = $state(false);

	let form = $state({ title: '', note: '', categoryId: '', tags: [] as string[] });

	// Each opening starts from the record being edited, or from a blank idea.
	$effect(() => {
		if (!open) return;
		error = null;
		titleMissing = false;
		form = {
			title: idea?.title ?? '',
			note: idea?.note ?? '',
			categoryId: String(idea?.categoryId ?? ''),
			tags: idea?.tags.map((tag) => tag.name) ?? []
		};
	});

	async function submit() {
		if (!form.title.trim()) {
			titleMissing = true;
			// After render, so the field is read with its error message.
			tick().then(() => document.getElementById('idea-title')?.focus());
			shake = true;
			return;
		}

		submitting = true;
		error = null;
		const input = {
			title: form.title.trim(),
			note: form.note.trim() || null,
			categoryId: form.categoryId ? Number(form.categoryId) : null,
			tagNames: form.tags
		};

		try {
			await (idea ? updateIdea(idea.id, input) : createIdea(input));
			await onSaved();
			onClose();
		} catch (failure) {
			error = failure;
		} finally {
			submitting = false;
		}
	}
</script>

<FormModal
	{open}
	title={idea ? 'Edit Idea' : 'New Idea'}
	submitLabel={idea ? 'Save' : 'Create'}
	{submitting}
	{error}
	{onClose}
	onSubmit={submit}
>
	<div>
		<label class={field.label} for="idea-title">Title</label>
		<input
			id="idea-title"
			class="{field.input} {titleMissing ? 'border-warn' : ''} {shake ? 'mp-shake' : ''}"
			bind:value={form.title}
			oninput={() => (titleMissing = false)}
			onanimationend={() => (shake = false)}
			placeholder="What's the idea…"
			aria-invalid={titleMissing}
			aria-describedby={titleMissing ? 'idea-title-error' : undefined}
		/>
		{#if titleMissing}
			<p id="idea-title-error" class="mt-1.5 flex items-center gap-1.5 text-xs text-warn">
				<Icon name="warning" size={13} weight={2} /> Title is required
			</p>
		{/if}
	</div>

	<div>
		<label class={field.label} for="idea-note">Note (optional)</label>
		<textarea
			id="idea-note"
			class="{field.input} resize-y"
			rows="3"
			bind:value={form.note}
			placeholder="Any detail worth keeping…"
		></textarea>
	</div>

	<div>
		<label class={field.label} for="idea-category">Category</label>
		<Select
			id="idea-category"
			bind:value={form.categoryId}
			options={[
				{ value: '', label: 'Uncategorized' },
				...categories.map((category) => ({ value: String(category.id), label: category.name }))
			]}
		/>
	</div>

	<div>
		<span class={field.label}>Tags</span>
		<div class={tagField}>
			<TagInput bind:tags={form.tags} ariaLabel="Idea tags" placeholder="Add tags…" />
		</div>
	</div>
</FormModal>
