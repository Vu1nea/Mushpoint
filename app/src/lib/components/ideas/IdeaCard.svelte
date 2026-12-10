<script lang="ts">
	import Pill from 'mushpoint-design/svelte/Pill.svelte';
	import RowMenu from 'mushpoint-design/svelte/RowMenu.svelte';
	import type { Category, Idea } from '$lib/api';
	import SeedPacket from '$lib/components/ideas/SeedPacket.svelte';
	import { tagSummary } from '$lib/ideaList';
	import { badgeStyle, categoryColor } from '$lib/theme/category';

	interface Props {
		idea: Idea;
		category?: Category;
		onEdit: () => void;
		onDelete: () => void;
		onPlant: () => void;
	}

	let { idea, category, onEdit, onDelete, onPlant }: Props = $props();

	const color = $derived(category ? categoryColor(category.colorToken) : undefined);
	const summary = $derived(tagSummary(idea.tags, 3));
</script>

<li
	class="group relative flex min-w-0 flex-col items-center rounded-card border border-subtle bg-surface p-4 text-center"
>
	<div class="mt-2 h-29 w-24">
		<SeedPacket {color} />
	</div>

	<h2 class="mt-3 max-w-full truncate font-semibold">{idea.title}</h2>

	{#if idea.note}
		<p class="mt-1 line-clamp-2 max-w-full text-xs wrap-anywhere text-muted">{idea.note}</p>
	{/if}

	{#if category || idea.tags.length > 0}
		<div class="mt-2.5 flex max-w-full flex-wrap items-center justify-center gap-1">
			{#if category}
				<span
					class="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium text-content"
					style={badgeStyle(color ?? null)}
				>
					<span class="size-1.5 shrink-0 rounded-full" style:background={color} aria-hidden="true"
					></span>
					<span class="truncate">{category.name}</span>
				</span>
			{/if}
			{#each summary.shown as tag (tag.id)}
				<span class="flex max-w-full min-w-0 truncate">
					<Pill tone="neutral">{tag.name}</Pill>
				</span>
			{/each}
			{#if summary.more > 0}
				<span class="text-xs text-muted">+{summary.more}</span>
			{/if}
		</div>
	{/if}

	<!-- Pushed to the bottom, so the buttons line up across a row of cards. -->
	<div class="mt-auto w-full pt-3">
		<button
			type="button"
			class="plant w-full rounded-control px-3 py-2 text-sm font-semibold text-accent-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
			aria-label="Plant it: {idea.title}"
			onclick={onPlant}>Plant it</button
		>
	</div>

	<div class="absolute top-2 right-2 z-10">
		<RowMenu
			label="Actions for {idea.title}"
			items={[
				{ label: 'Edit', icon: 'edit', onSelect: onEdit },
				{ label: 'Delete', icon: 'trash', danger: true, onSelect: onDelete }
			]}
		/>
	</div>
</li>

<style>
	/* Quiet until reached for: no outline, a tint that fades in, a small lift. */
	.plant {
		transition:
			background-color var(--mp-duration-base) var(--mp-ease-out),
			translate var(--mp-duration-base) var(--mp-ease-bounce),
			scale var(--mp-duration-fast) var(--mp-ease-out);
	}
	.plant:focus-visible {
		background-color: color-mix(in srgb, var(--mp-accent-ink) 12%, transparent);
	}
	@media (hover: hover) {
		.plant:hover {
			background-color: color-mix(in srgb, var(--mp-accent-ink) 12%, transparent);
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.plant:hover {
			translate: 0 -1px;
		}
		.plant:active {
			scale: 0.97;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.plant {
			transition: none;
		}
	}
</style>
