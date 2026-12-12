<script lang="ts">
	import GoalPlant from '$lib/components/goals/GoalPlant.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { button } from '$lib/components/ui';
	import type { GoalFilter } from '../../../routes/goals/+page';

	interface Props {
		filter: GoalFilter;
		/** True when the tab has goals but search or filters hide all of them. */
		narrowed: boolean;
		onCreate: () => void;
		onClear: () => void;
	}

	let { filter, narrowed, onCreate, onClear }: Props = $props();

	/** Finished and shelved goals aren't made here, so only these tabs invite a new one. */
	const canCreate = $derived(filter === 'active' || filter === 'all');
</script>

<div class="flex flex-col items-center gap-2 px-4 py-12 text-center">
	<div class="h-28 w-36">
		<GoalPlant progress={0} />
	</div>
	{#if narrowed}
		<p class="font-semibold text-content">No goals match your search or filters</p>
		<button type="button" class="{button.ghost} mt-2 border border-subtle" onclick={onClear}>
			Clear search and filters
		</button>
	{:else}
		<p class="font-semibold text-content">
			No {filter === 'all' ? '' : `${filter} `}goals here yet
		</p>
		{#if canCreate}
			<p class="text-sm text-muted">Create one to start tracking progress.</p>
			<button type="button" class="{button.primary} mt-2" onclick={onCreate}>
				<Icon name="plus" size={15} weight={2.4} />
				New Goal
			</button>
		{/if}
	{/if}
</div>
