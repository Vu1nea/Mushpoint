<script lang="ts">
	import { dueLabel, dueTone } from '$lib/format';
	import type { GoalStats } from '$lib/goalStats';
	import Icon from '../ui/Icon.svelte';
	import { button } from '../ui';
	import GoalPlant from './GoalPlant.svelte';

	interface Props {
		stats: GoalStats;
		/** The goal's 0-1 ratio, for the plant. */
		progress: number;
		dueDate: string | null;
		motivation: string | null | undefined;
		description: string | null | undefined;
		onEdit: () => void;
		/** One-row strip for phones and the full-width views. */
		compact?: boolean;
		class?: string;
	}

	let {
		stats,
		progress,
		dueDate,
		motivation,
		description,
		onEdit,
		compact = false,
		class: className = ''
	}: Props = $props();

	/** Long texts fold to a few lines so the sidebar never outgrows the screen. */
	const LONG_MOTIVATION = 220;
	const LONG_DESCRIPTION = 160;

	const whyId = $props.id();
	let whyOpen = $state(false);
	let motivationOpen = $state(false);
	let descriptionOpen = $state(false);

	const longMotivation = $derived((motivation?.length ?? 0) > LONG_MOTIVATION);
	const longDescription = $derived((description?.length ?? 0) > LONG_DESCRIPTION);
	const overdue = $derived(dueTone(dueDate) === 'overdue');
	/** `dueLabel` mid-sentence: "due Dec 14", "3 days overdue". */
	const dueInline = $derived(dueLabel(dueDate).replace(/^Due/, 'due'));
</script>

{#snippet foldToggle(open: boolean, toggle: () => void)}
	<button
		type="button"
		class="mt-2 text-xs font-semibold text-accent-ink hover:underline"
		aria-expanded={open}
		onclick={toggle}
	>
		{open ? 'Show less' : 'Show more'}
	</button>
{/snippet}

{#snippet why()}
	{#if motivation}
		<div
			class="group relative mt-2 rounded-control bg-accent/15 px-5 pt-6 pb-5 shadow-[0_10px_24px_-12px_rgb(0_0_0/0.6)]"
		>
			<!-- A strip of tape holds the note up; it is what makes this read as a note. -->
			<span
				class="pointer-events-none absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 rounded-[3px] bg-accent/40"
				aria-hidden="true"
			></span>
			<p
				class="font-display text-lg leading-snug font-medium break-words whitespace-pre-line {longMotivation &&
				!motivationOpen
					? 'line-clamp-6'
					: ''}"
			>
				“{motivation}”
			</p>
			<button
				type="button"
				class="{button.bare} mp-hit absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
				onclick={onEdit}
			>
				<Icon name="edit" size={14} label="Edit motivation" />
			</button>
			{#if longMotivation}
				{@render foldToggle(motivationOpen, () => (motivationOpen = !motivationOpen))}
			{/if}
		</div>
	{:else}
		<button
			type="button"
			class="rounded-control border border-dashed border-accent/30 px-4 py-3 text-left text-sm text-muted transition-colors hover:border-accent/60 hover:bg-accent/5 hover:text-content"
			onclick={onEdit}
		>
			+ Add why this goal matters
		</button>
	{/if}

	{#if description}
		<div>
			<p
				class="text-sm leading-relaxed break-words whitespace-pre-line text-muted {longDescription &&
				!descriptionOpen
					? 'line-clamp-3'
					: ''}"
			>
				{description}
			</p>
			{#if longDescription}
				{@render foldToggle(descriptionOpen, () => (descriptionOpen = !descriptionOpen))}
			{/if}
		</div>
	{/if}
{/snippet}

<aside class={className} aria-label="Goal summary">
	{#if compact}
		<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
			<div class="size-10 shrink-0"><GoalPlant {progress} /></div>
			<span class="font-display text-xl font-bold tabular-nums">{stats.progressPct}%</span>
			<p class="min-w-0 text-sm text-muted tabular-nums">
				{stats.subgoalsDone}/{stats.subgoalsTotal} subgoals · {stats.tasksDone}/{stats.tasksTotal} tasks{#if dueDate}<span
						class={overdue ? 'text-warn' : ''}>{` · ${dueInline}`}</span
					>{/if}
			</p>
			{#if motivation || description}
				<button
					type="button"
					class="{button.bare} mp-hit ml-auto"
					aria-expanded={whyOpen}
					aria-controls={whyId}
					onclick={() => (whyOpen = !whyOpen)}
				>
					<span class="text-sm font-semibold text-accent-ink">Why</span>
				</button>
			{/if}
		</div>
		{#if motivation || description}
			<div id={whyId} hidden={!whyOpen}>
				<div class="flex max-w-xl flex-col gap-4 pt-3">{@render why()}</div>
			</div>
		{/if}
	{:else}
		<div class="flex flex-col gap-5">
			<div class="flex flex-col items-center">
				<div class="h-30 w-full"><GoalPlant {progress} /></div>
				<p class="mt-2 font-display text-4xl leading-none font-bold tabular-nums">
					{stats.progressPct}%
				</p>
				<p class="mt-1 text-sm text-muted">complete</p>
			</div>
			<dl class="flex flex-col gap-2 text-sm">
				<div class="flex justify-between gap-3">
					<dt class="text-muted">Subgoals</dt>
					<dd class="m-0 font-semibold tabular-nums">
						{stats.subgoalsDone}/{stats.subgoalsTotal}
					</dd>
				</div>
				<div class="flex justify-between gap-3">
					<dt class="text-muted">Tasks</dt>
					<dd class="m-0 font-semibold tabular-nums">{stats.tasksDone}/{stats.tasksTotal}</dd>
				</div>
				<div class="flex justify-between gap-3">
					<dt class="text-muted">Due</dt>
					<dd class="m-0 text-right font-semibold {overdue ? 'text-warn' : ''}">
						{dueDate ? dueLabel(dueDate) : 'None'}
					</dd>
				</div>
			</dl>
			{@render why()}
		</div>
	{/if}
</aside>
