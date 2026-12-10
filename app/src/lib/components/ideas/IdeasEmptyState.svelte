<script lang="ts">
	import SeedPacket from '$lib/components/ideas/SeedPacket.svelte';
	import { button } from '$lib/components/ui';

	interface Props {
		message: string;
		hint?: string;
		/** Given when a search is hiding ideas; draws the button that undoes it. */
		onClear?: () => void;
	}

	let { message, hint, onClear }: Props = $props();
</script>

<div class="group flex flex-col items-center gap-2 px-4 py-12 text-center">
	<div class="h-36 w-30">
		<SeedPacket />
	</div>
	<p class="font-semibold text-content">{message}</p>
	{#if hint}
		<p class="text-sm text-muted">{hint}</p>
	{/if}
	{#if onClear}
		<button type="button" class="{button.ghost} mt-2 border border-subtle" onclick={onClear}>
			Clear search and filters
		</button>
	{/if}
</div>
