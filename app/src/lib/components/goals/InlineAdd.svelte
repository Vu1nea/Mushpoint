<script lang="ts">
	import { tick, type Snippet } from 'svelte';

	import Icon from '../ui/Icon.svelte';
	import { button, field } from '../ui';

	interface Props {
		/** Link text, e.g. "+ Add subgoal". */
		label: string;
		inputLabel: string;
		placeholder?: string;
		onAdd: (title: string) => Promise<void> | void;
		/** A picker beside the input; the parent binds its value. */
		extra?: Snippet;
		/** Runs on cancel, so the parent can clear its picker. */
		onCancel?: () => void;
		open?: boolean;
	}

	let {
		label,
		inputLabel,
		placeholder,
		onAdd,
		extra,
		onCancel,
		open = $bindable(false)
	}: Props = $props();

	let title = $state('');
	let input = $state<HTMLInputElement>();
	let link = $state<HTMLButtonElement>();

	$effect(() => {
		if (open) input?.focus();
	});

	/** The input stays open and focused, so several items can be added in a row. */
	function submit(event: SubmitEvent) {
		event.preventDefault();
		const value = title.trim();
		if (!value) return;
		title = '';
		input?.focus();
		onAdd(value);
	}

	/** Drops the draft and goes back to the link. Items already added stay. */
	async function cancel() {
		open = false;
		title = '';
		onCancel?.();
		await tick();
		link?.focus();
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape') return;
		event.preventDefault();
		cancel();
	}
</script>

{#if open}
	<form class="flex w-full max-w-xl flex-wrap gap-2 py-1" onsubmit={submit}>
		<input
			bind:this={input}
			bind:value={title}
			class="{field.input} min-w-40 flex-1"
			{placeholder}
			aria-label={inputLabel}
			onkeydown={onKeydown}
		/>
		{@render extra?.()}
		<button type="button" class="{button.bare} mp-hit self-center" onclick={cancel}>
			<Icon name="close" size={15} weight={2} label="Cancel" />
		</button>
	</form>
{:else}
	<button bind:this={link} type="button" class="{button.bare} mp-hit" onclick={() => (open = true)}>
		<!-- Colored on a child, so it is not at odds with the bare button's muted text. -->
		<span class="text-sm font-semibold text-accent-ink">{label}</span>
	</button>
{/if}
