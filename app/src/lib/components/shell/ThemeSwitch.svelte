<script lang="ts">
	import { THEME_LABELS, theme } from '$lib/theme/theme.svelte';
	import Icon from '../ui/Icon.svelte';

	interface Props {
		/** Only the switch, for the collapsed sidebar. */
		compact?: boolean;
		/** Size, spacing and background of the row; the caller matches its neighbours. */
		class?: string;
		iconSize?: number;
	}

	let { compact = false, class: className = '', iconSize = 16 }: Props = $props();

	const dark = $derived(theme.current === 'nocturne');
	const otherTheme = $derived(dark ? 'coquette' : 'nocturne');
	/** Names the mode a click switches to. */
	const label = $derived(dark ? 'Light Mode' : 'Dark Mode');

	async function flipTheme() {
		try {
			await theme.set(otherTheme);
		} catch (error) {
			console.error('could not save the theme', error);
		}
	}
</script>

<button
	type="button"
	class="flex w-full items-center rounded-control font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent {compact
		? 'justify-center'
		: ''} {className}"
	role="switch"
	aria-checked={!dark}
	aria-label="{label}: switch to the {THEME_LABELS[otherTheme]} theme"
	onclick={flipTheme}
>
	{#if !compact}
		<Icon name={dark ? 'sun' : 'moon'} size={iconSize} />
		<span class="flex-1 text-left">{label}</span>
	{/if}
	<span class="relative h-5.5 w-10 shrink-0 rounded-full border border-subtle bg-background">
		<span
			class="absolute top-px size-4.5 rounded-full bg-accent transition-[left] duration-200"
			style="left:{dark ? '1px' : '19px'}"
		></span>
	</span>
</button>
