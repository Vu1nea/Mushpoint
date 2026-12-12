<script lang="ts">
	import type { Snippet } from 'svelte';
	import PaperPlane from './PaperPlane.svelte';

	interface Props {
		message: string;
		hint?: string;
		/** Smaller drawing and padding, for dashboard cards. */
		compact?: boolean;
		/** The action under the text, if the place offers one. */
		children?: Snippet;
	}

	let { message, hint, compact = false, children }: Props = $props();
</script>

<div class="group flex flex-col items-center gap-2 px-4 text-center {compact ? 'py-4' : 'py-12'}">
	<div class={compact ? 'h-16 w-24' : 'h-28 w-44'}>
		<PaperPlane />
	</div>
	<p class={compact ? 'text-sm text-muted' : 'font-semibold text-content'}>{message}</p>
	{#if hint}
		<p class="text-sm text-muted">{hint}</p>
	{/if}
	{#if children}
		<div class="mt-2">{@render children()}</div>
	{/if}
</div>
