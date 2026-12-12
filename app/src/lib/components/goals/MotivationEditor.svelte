<script lang="ts">
	import { slide } from 'svelte/transition';

	import { motion } from '$lib/motion';
	import { outlineButton } from '../ui';

	interface Props {
		/** An empty string clears the reason. */
		onSave: (motivation: string) => Promise<void>;
		/** The reason being edited; empty when adding the first one. */
		saved?: string;
		/** Set when editing. `refocus` is true when the keyboard asked to leave. */
		onCancel?: (refocus: boolean) => void;
		draft?: string;
	}

	let { onSave, saved = '', onCancel, draft = $bindable(saved) }: Props = $props();

	let saving = $state(false);
	let input = $state<HTMLTextAreaElement>();
	const text = $derived(draft.trim());
	const changed = $derived(text !== saved.trim());

	$effect(() => {
		if (!onCancel || !input) return;
		input.focus();
		input.setSelectionRange(input.value.length, input.value.length);
	});

	/** On success fresh data replaces this box; on failure the draft stays for a retry. */
	async function save(event: SubmitEvent) {
		event.preventDefault();
		if (!changed || saving) return;
		saving = true;
		try {
			await onSave(text);
		} finally {
			saving = false;
		}
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !onCancel) return;
		event.preventDefault();
		onCancel(true);
	}

	/** Leaving an untouched edit closes it; a changed one waits to be saved. */
	function onBlur() {
		if (!changed) onCancel?.(false);
	}
</script>

<form class="flex flex-col items-start" onsubmit={save}>
	<textarea
		bind:this={input}
		bind:value={draft}
		rows="3"
		class="field-sizing-content max-h-60 min-h-22 w-full resize-y rounded-control border border-dashed border-accent/30 bg-transparent px-4 py-3 text-sm text-content transition-colors placeholder:text-muted hover:border-accent/60 focus:border-accent focus:outline-none"
		aria-label="Why this goal matters"
		placeholder="+ Add why this goal matters"
		onkeydown={onKeydown}
		onblur={onBlur}
	></textarea>
	{#if changed}
		<!-- Padding, not a form gap, so the space slides away with the button. -->
		<div class="pt-2" transition:slide={{ duration: motion(180) }}>
			<button type="submit" class={outlineButton} disabled={saving}>Save changes</button>
		</div>
	{/if}
</form>
