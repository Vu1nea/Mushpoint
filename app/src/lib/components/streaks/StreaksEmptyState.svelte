<script lang="ts">
	import Campfire from './Campfire.svelte';

	interface Props {
		/** Smaller drawing and padding, for dashboard cards. */
		compact?: boolean;
	}

	let { compact = false }: Props = $props();
</script>

<div class="group flex flex-col items-center gap-2 px-4 text-center {compact ? 'py-4' : 'py-10'}">
	<div class={compact ? 'h-16 w-24' : 'h-28 w-40'}>
		<Campfire />
	</div>
	<p class={compact ? 'text-sm text-content' : 'font-semibold text-content'}>
		No habits tracked yet.
	</p>
	<p class="text-sm text-muted">Make a task repeat to start a streak.</p>
</div>
