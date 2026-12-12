<script lang="ts">
	import Select from 'mushpoint-design/svelte/Select.svelte';
	import TagInput from 'mushpoint-design/svelte/TagInput.svelte';
	import type { Category, IdeaInput } from '$lib/api';
	import Icon from '$lib/components/ui/Icon.svelte';
	import Spinner from '$lib/components/ui/Spinner.svelte';
	import { field, outlineButton, tagField } from '$lib/components/ui';

	interface Props {
		categories: Category[];
		/** Resolves false when the save failed, so nothing typed is lost. */
		onAdd: (input: IdeaInput) => Promise<boolean>;
	}

	let { categories, onAdd }: Props = $props();

	let title = $state('');
	let note = $state('');
	let categoryId = $state('');
	let tags = $state<string[]>([]);
	let open = $state(false);
	let adding = $state(false);

	/** Folded details are still sent, so the toggle says they are there. */
	const filled = $derived(note.trim() !== '' || categoryId !== '' || tags.length > 0);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!title.trim() || adding) return;

		adding = true;
		const sent = { title, note, categoryId, tags };
		const saved = await onAdd({
			title: sent.title.trim(),
			note: sent.note.trim() || null,
			categoryId: sent.categoryId ? Number(sent.categoryId) : null,
			tagNames: [...sent.tags]
		});
		adding = false;
		if (!saved) return;

		// Anything changed while saving belongs to the next idea, so it stays.
		if (title === sent.title) title = '';
		if (note === sent.note) note = '';
		if (categoryId === sent.categoryId) categoryId = '';
		if (tags === sent.tags) tags = [];
		if (!title && !note && !categoryId && tags.length === 0) open = false;
	}
</script>

<form
	class="flex flex-col gap-3 rounded-card bg-surface p-4"
	aria-labelledby="capture-heading"
	onsubmit={submit}
>
	<h2 id="capture-heading" class="text-sm font-semibold">Plant a new idea</h2>

	<div class="flex gap-2">
		<input
			id="new-idea-title"
			class="{field.input} min-w-0 flex-1"
			bind:value={title}
			placeholder="Capture an idea…"
			aria-label="New idea title"
		/>
		<!-- The field stays editable while saving, so focus is not lost after Enter. -->
		<button
			type="submit"
			class="{outlineButton} shrink-0"
			disabled={adding || !title.trim()}
			aria-busy={adding}
		>
			{#if adding}
				<Spinner size={15} />
			{:else}
				<Icon name="plus" size={15} weight={2.4} />
			{/if}
			{adding ? 'Adding…' : 'Add'}
		</button>
	</div>

	<button
		type="button"
		class="self-start rounded-control text-xs font-semibold text-accent-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		{open ? 'Hide details' : filled ? 'Show details (filled in)' : 'Add details'}
	</button>

	{#if open}
		<div class="grid gap-3 sm:grid-cols-2">
			<div class="sm:col-span-2">
				<label class={field.label} for="capture-note">Note (optional)</label>
				<textarea
					id="capture-note"
					class="{field.input} w-full resize-y"
					rows="2"
					bind:value={note}
					placeholder="Any detail worth keeping…"
				></textarea>
			</div>
			<div>
				<label class={field.label} for="capture-category">Category</label>
				<Select
					id="capture-category"
					bind:value={categoryId}
					options={[
						{ value: '', label: 'Uncategorized' },
						...categories.map((category) => ({ value: String(category.id), label: category.name }))
					]}
				/>
			</div>
			<div>
				<span class={field.label}>Tags</span>
				<div class={tagField}>
					<TagInput bind:tags ariaLabel="Tags for the new idea" placeholder="Add tags…" />
				</div>
			</div>
		</div>
	{/if}
</form>
