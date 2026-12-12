<!-- Decorative: the message beside it says the list is empty. -->
<svg viewBox="0 0 140 90" aria-hidden="true" data-art="paper-plane" class="h-full w-full">
	<path
		d="M8 76C30 86 66 80 80 60"
		fill="none"
		class="stroke-muted"
		stroke-width="2.5"
		stroke-linecap="round"
		stroke-dasharray="0.1 8"
	/>

	<g class="plane stroke-muted" stroke-width="1.25" stroke-linejoin="round">
		<path d="M130 12L62 32L88 46Z" fill="#f6ead2" />
		<path d="M130 12L88 46L108 68Z" fill="#ecdcbb" />
		<path d="M130 12L88 46L90 66Z" fill="var(--mp-accent)" />
	</g>
</svg>

<style>
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:global(.group:hover) .plane {
			animation: bob 0.65s ease-in-out;
		}
	}
	@keyframes bob {
		30% {
			transform: translate(3px, -6px);
		}
		65% {
			transform: translate(-1px, 2px);
		}
	}
</style>
