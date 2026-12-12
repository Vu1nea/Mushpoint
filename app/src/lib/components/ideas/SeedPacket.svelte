<script lang="ts">
	interface Props {
		/** The stripe, which carries the category's color. Tan when there is none. */
		color?: string;
	}

	let { color = '#c9b48c' }: Props = $props();
</script>

<!-- Decorative: the card prints the title and category, so the packet is hidden from assistive tech. -->
<svg viewBox="0 0 96 116" aria-hidden="true" data-packet class="h-full w-full overflow-visible">
	<g class="packet">
		<path
			d="M20 14l4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5v90q0 4-4 4H24q-4 0-4-4z"
			fill="#f3e6c8"
		/>
		<path d="M20 21h56" stroke={color} stroke-width="8" />
		<text
			x="48.75"
			y="41"
			text-anchor="middle"
			font-family="Georgia, serif"
			font-size="10"
			font-weight="700"
			letter-spacing="1.5"
			fill="#5c3d2c">SEEDS</text
		>
		<circle cx="48" cy="68" r="20" fill="#fff8ea" />
		<path d="M48 78v-12" fill="none" stroke="#8fa98a" stroke-width="3" stroke-linecap="round" />
		<path d="M48 68q-5-10-13-6q3 9 13 6z" fill="#8fa98a" />
		<path d="M48 68q5-10 13-6q-3 9-13 6z" fill="#a9bfa0" />
		<path d="M28 97h40" stroke="#c9b48c" stroke-width="2" stroke-dasharray="3 4" />
	</g>
	<g class="spill" fill="#c08a6a">
		<ellipse cx="83" cy="99" rx="3" ry="4.5" transform="rotate(35 83 99)" />
		<ellipse cx="91" cy="106" rx="3" ry="4.5" transform="rotate(-30 91 106)" />
		<ellipse cx="80" cy="110" rx="3" ry="4.5" transform="rotate(70 80 110)" />
	</g>
</svg>

<style>
	.packet {
		transform-box: view-box;
		transform-origin: 48px 100px;
	}
	/* Seeds stay in the packet until a pointer hovers the card. */
	.spill {
		opacity: 0;
	}
	@media (hover: hover) {
		:global(.group:hover) .spill {
			opacity: 1;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.spill {
			translate: -6px -8px;
			transition:
				opacity 0.35s 0.15s,
				translate 0.35s 0.15s;
		}
		:global(.group:hover) .spill {
			translate: 0 0;
		}
		:global(.group:hover) .packet {
			animation: tip 0.65s ease-in-out;
		}
	}
	@keyframes tip {
		35% {
			transform: rotate(9deg);
		}
		70% {
			transform: rotate(-4deg);
		}
	}
</style>
