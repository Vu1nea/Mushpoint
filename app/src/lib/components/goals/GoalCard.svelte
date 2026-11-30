<script lang="ts">
	import Pill from 'mushpoint-design/svelte/Pill.svelte';
	import RowMenu from 'mushpoint-design/svelte/RowMenu.svelte';
	import { GOAL_STATUS_LABELS, TIMEFRAME_LABELS, type Category, type GoalSummary } from '$lib/api';
	import GoalPlant from '$lib/components/goals/GoalPlant.svelte';
	import { DUE_CLASSES } from '$lib/components/ui';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { dueLabel, dueTone, percent } from '$lib/format';
	import { statusTone } from '$lib/statusTone';
	import { badgeStyle, categoryColor } from '$lib/theme/category';

	interface Props {
		goal: GoalSummary;
		category?: Category;
		onEdit: () => void;
		onDelete: () => void;
	}

	let { goal, category, onEdit, onDelete }: Props = $props();

	const color = $derived(category ? categoryColor(category.colorToken) : null);
</script>

<!-- The title link is stretched over the card; anything else clickable sits above it (z-10). -->
<li
	class="group relative flex min-w-0 flex-col rounded-card border border-subtle bg-surface p-4 transition-[translate,border-color] hover:-translate-y-0.75 hover:border-accent/50 motion-reduce:transform-none motion-reduce:transition-none motion-reduce:hover:translate-none"
>
	<div class="absolute top-2 right-2 z-10">
		<RowMenu
			label="Actions for {goal.title}"
			items={[
				{ label: 'Edit', icon: 'edit', onSelect: onEdit },
				{ label: 'Delete', icon: 'trash', danger: true, onSelect: onDelete }
			]}
		/>
	</div>

	<div class="mx-auto mt-6 aspect-14/11 w-32.5">
		<GoalPlant progress={goal.progress} />
	</div>

	<div class="mt-3 flex min-w-0 items-center gap-1.5">
		{#if goal.fromIdea}
			<span class="relative z-10 flex shrink-0">
				<Icon name="idea" size={12} label="Promoted from an idea" />
			</span>
		{/if}
		<a
			href="/goals/{goal.id}"
			class="min-w-0 truncate font-semibold after:absolute after:inset-0 after:rounded-card focus-visible:outline-2 focus-visible:outline-accent"
			>{goal.title}</a
		>
		{#if goal.status !== 'active'}
			<span class="shrink-0">
				<Pill tone={statusTone(goal.status)}>{GOAL_STATUS_LABELS[goal.status]}</Pill>
			</span>
		{/if}
	</div>

	<p class="mt-1 flex items-baseline gap-1.5">
		<span class="font-display text-3xl tabular-nums">{percent(goal.progress)}</span>
		<span class="text-sm text-muted">complete</span>
	</p>

	<div class="mt-3.5 flex flex-wrap items-center justify-between gap-2">
		<span
			class="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium text-content"
			style={badgeStyle(color)}
		>
			{#if color}
				<span class="size-1.5 shrink-0 rounded-full" style:background={color} aria-hidden="true"
				></span>
			{/if}
			<span class="truncate">{category?.name ?? 'Uncategorized'}</span>
		</span>
		<span
			class="ml-auto inline-flex items-center gap-1 text-xs {DUE_CLASSES[dueTone(goal.dueDate)]}"
		>
			{#if goal.dueDate}
				<span class="flex" data-due-icon><Icon name="calendar" size={13} /></span>
				{dueLabel(goal.dueDate)}
			{:else}
				{TIMEFRAME_LABELS[goal.timeframe]}
			{/if}
		</span>
	</div>
</li>
