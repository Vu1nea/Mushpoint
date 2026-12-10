<script lang="ts">
	import { percent } from '$lib/format';

	interface Props {
		progress: number;
		label: string;
	}

	let { progress, label }: Props = $props();

	const p = $derived(Math.min(Math.max(progress, 0), 1));
</script>

<svg
	viewBox="0 0 18 18"
	width="18"
	height="18"
	fill="none"
	stroke-width="2.5"
	role="img"
	aria-label="{label}, {percent(p)} done"
	data-progress={p}
	data-done={p >= 1}
	class="shrink-0"
>
	<circle cx="9" cy="9" r="7" stroke="var(--mp-border)" />
	<!-- Omitted at zero: some browsers still paint a dot for an empty dash. -->
	{#if p > 0}
		<circle
			cx="9"
			cy="9"
			r="7"
			stroke="var(--mp-accent-secondary)"
			pathLength="100"
			stroke-dasharray="{p * 100} 100"
			transform="rotate(-90 9 9)"
		/>
	{/if}
	{#if p >= 1}
		<path
			d="M6 9.2l2 2 4-4.2"
			stroke="var(--mp-accent-secondary)"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	{/if}
</svg>
