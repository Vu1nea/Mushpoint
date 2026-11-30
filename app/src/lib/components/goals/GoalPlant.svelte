<script lang="ts">
	import { plantStage } from '$lib/plant';

	interface Props {
		progress: number;
	}

	let { progress }: Props = $props();

	const stage = $derived(plantStage(progress));
</script>

<!-- Decorative: the card prints the percent, so the plant is hidden from assistive tech. -->
<svg viewBox="0 0 140 110" aria-hidden="true" data-stage={stage} class="h-full w-full">
	<path d="M48 82H92L86 108H54Z" fill="#b8765a" />
	<rect x="44" y="76" width="52" height="9" rx="3" fill="#b8765a" />

	<g class="plant">
		{#if stage === 'seed'}
			<path d="M70 76v-6" fill="none" stroke="#8fa98a" stroke-width="4" stroke-linecap="round" />
			<ellipse cx="70" cy="70" rx="5" ry="4" fill="#a9bfa0" />
		{:else if stage === 'sprout'}
			<path
				d="M70 78Q66 69 70 60"
				fill="none"
				stroke="#8fa98a"
				stroke-width="4"
				stroke-linecap="round"
			/>
			<path d="M70 62q-6.4 -12.8 -16 -8q3.2 11.2 16 8z" fill="#8fa98a" />
			<path d="M70 62q6.4 -12.8 16 -8q-3.2 11.2 -16 8z" fill="#a9bfa0" />
		{:else if stage === 'leaves' || stage === 'bud'}
			<path
				d="M70 78Q66 53 70 28"
				fill="none"
				stroke="#8fa98a"
				stroke-width="4"
				stroke-linecap="round"
			/>
			<path d="M69 66q-11.2 -22.4 -28 -14q5.6 19.6 28 14z" fill="#a9bfa0" />
			<path d="M69 56q12 -24 30 -15q-6 21 -30 15z" fill="#8fa98a" />
			<path d="M69 42q-8.8 -17.6 -22 -11q4.4 15.4 22 11z" fill="#8fa98a" />
			{#if stage === 'bud'}
				<ellipse cx="70" cy="24" rx="7" ry="10" fill="var(--mp-accent)" />
			{/if}
		{:else}
			<path
				d="M70 78Q66 52 70 26"
				fill="none"
				stroke="#8fa98a"
				stroke-width="4"
				stroke-linecap="round"
			/>
			<path d="M69 68q-12.8 -25.6 -32 -16q6.4 22.4 32 16z" fill="#8fa98a" />
			<path d="M69 60q13.6 -27.2 34 -17q-6.8 23.8 -34 17z" fill="#a9bfa0" />
			<path d="M69 45q-9.6 -19.2 -24 -12q4.8 16.8 24 12z" fill="#a9bfa0" />
			<path d="M69 40q8.8 -17.6 22 -11q-4.4 15.4 -22 11z" fill="#8fa98a" />
			<!-- petals r=8, fill var(--mp-accent), at (70,10) (82,19) (77,32) (63,32) (58,19) -->
			<circle cx="70" cy="10" r="8" fill="var(--mp-accent)" />
			<circle cx="82" cy="19" r="8" fill="var(--mp-accent)" />
			<circle cx="77" cy="32" r="8" fill="var(--mp-accent)" />
			<circle cx="63" cy="32" r="8" fill="var(--mp-accent)" />
			<circle cx="58" cy="19" r="8" fill="var(--mp-accent)" />
			<circle cx="70" cy="22" r="7" fill="#f0d9a8" />
		{/if}
	</g>
</svg>

<style>
	.plant {
		transform-box: view-box;
		transform-origin: 70px 80px;
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(.group:hover) .plant {
			animation: sway 0.65s ease-in-out;
		}
	}
	@keyframes sway {
		25% {
			transform: rotate(6deg);
		}
		55% {
			transform: rotate(-4deg);
		}
		80% {
			transform: rotate(2deg);
		}
	}
</style>
