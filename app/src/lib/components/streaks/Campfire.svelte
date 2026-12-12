<!-- Decorative: the message beside it says there are no habits. -->
<svg viewBox="0 0 140 100" aria-hidden="true" data-art="campfire" class="h-full w-full">
	<path
		class="spark"
		d="M70 18C79 30 83 36 80 44C78 50 74 53 70 53C65 53 60 49 60 43C60 37 66 35 67 29C68 25 69 22 70 18Z"
		fill="var(--mp-accent)"
	/>

	<g stroke="#7a5242" stroke-width="10" stroke-linecap="round">
		<path d="M44 64L96 84" />
		<path d="M96 64L44 84" />
	</g>

	<g class="fill-muted">
		<ellipse cx="34" cy="86" rx="8" ry="5" />
		<ellipse cx="56" cy="92" rx="9" ry="5" />
		<ellipse cx="82" cy="92" rx="9" ry="5" />
		<ellipse cx="106" cy="86" rx="8" ry="5" />
	</g>
</svg>

<style>
	.spark {
		transform-box: view-box;
		transform-origin: 70px 53px;
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:global(.group:hover) .spark {
			animation: flicker 0.65s ease-in-out;
		}
	}
	@keyframes flicker {
		25% {
			transform: scale(0.9, 1.18);
		}
		50% {
			transform: scale(1.08, 0.9);
		}
		75% {
			transform: scale(0.96, 1.08);
		}
	}
</style>
