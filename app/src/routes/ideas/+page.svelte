<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import {
		createIdea,
		deleteIdea,
		promoteIdea,
		type GoalInput,
		type Idea,
		type IdeaInput
	} from '$lib/api';
	import ConfirmDialog from '$lib/components/ui/ConfirmDialog.svelte';
	import ErrorBanner from 'mushpoint-design/svelte/ErrorBanner.svelte';
	import CaptureIdea from '$lib/components/ideas/CaptureIdea.svelte';
	import GoalDrawer from '$lib/components/goals/GoalDrawer.svelte';
	import IdeaCard from '$lib/components/ideas/IdeaCard.svelte';
	import IdeaDrawer from '$lib/components/ideas/IdeaDrawer.svelte';
	import IdeasEmptyState from '$lib/components/ideas/IdeasEmptyState.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import PageHeader from '$lib/components/shell/PageHeader.svelte';
	import { chip, field } from '$lib/components/ui';
	import { filterIdeas } from '$lib/ideaList';

	let { data } = $props();

	let busy = $state(false);
	let actionError = $state<unknown>(null);

	let drawerOpen = $state(false);
	let editingIdea = $state<Idea | null>(null);
	let deletingIdea = $state<Idea | null>(null);

	let promoteDrawerOpen = $state(false);
	let promotingIdea = $state<Idea | null>(null);

	let query = $state('');
	/** The tag filter is server-side (`?tag=`), so only the query narrows here. */
	const rows = $derived(filterIdeas(data.ideas, { query, tag: null }));
	const categories = $derived(new Map(data.categories.map((category) => [category.id, category])));

	async function run(action: () => Promise<unknown>) {
		busy = true;
		actionError = null;
		try {
			await action();
			await invalidateAll();
		} catch (error) {
			actionError = error;
		} finally {
			busy = false;
		}
	}

	async function addIdea(input: IdeaInput) {
		actionError = null;
		try {
			await createIdea(input);
			// A search or tag filter could hide the new idea.
			await clearFilters();
			return true;
		} catch (error) {
			actionError = error;
			return false;
		}
	}

	async function clearFilters() {
		query = '';
		if (data.activeTag) {
			await goto('/ideas', { keepFocus: true, noScroll: true, invalidateAll: true });
		} else {
			await invalidateAll();
		}
	}

	function edit(idea: Idea) {
		editingIdea = idea;
		drawerOpen = true;
	}

	async function removeIdea() {
		if (busy) return;
		const idea = deletingIdea;
		if (!idea) return;
		deletingIdea = null;
		await run(() => deleteIdea(idea.id));
	}

	function promote(idea: Idea) {
		promotingIdea = idea;
		promoteDrawerOpen = true;
	}

	function closePromoteDrawer() {
		promoteDrawerOpen = false;
		promotingIdea = null;
	}

	/** The server creates the goal and records the promotion together, so a
	 * failure leaves the drawer open with nothing created and a retry is safe. */
	async function createPromotedGoal(input: GoalInput) {
		if (!promotingIdea) throw new Error('no idea is being promoted');
		return (await promoteIdea(promotingIdea.id, input)).goal;
	}
</script>

<svelte:head><title>Ideas · Mushpoint</title></svelte:head>

<!-- One centered column, so capture, search and packets share their edges on wide screens. -->
<div class="mx-auto w-full max-w-5xl">
	<PageHeader title="Ideas" />

	{#if data.error}
		<div class="page-gutter pb-4"><ErrorBanner error={data.error} /></div>
	{/if}
	{#if actionError}
		<div class="page-gutter pb-4">
			<ErrorBanner error={actionError} onDismiss={() => (actionError = null)} />
		</div>
	{/if}

	<div class="page-gutter pt-3 pb-6">
		<CaptureIdea categories={data.categories} onAdd={addIdea} />
	</div>

	<!-- Finding sits apart from capturing: ruled off, with search under the line. -->
	<div class="mb-4 page-gutter">
		<div class="flex flex-wrap items-center gap-2 border-b border-subtle pb-3">
			{#if data.tags.length > 0}
				<nav class="flex flex-wrap items-center gap-1" aria-label="Filter ideas by tag">
					<a
						href="/ideas"
						aria-current={!data.activeTag ? 'page' : undefined}
						class={chip(!data.activeTag)}
					>
						All
					</a>
					{#each data.tags as tag (tag.id)}
						<a
							href="/ideas?tag={encodeURIComponent(tag.name)}"
							aria-current={data.activeTag === tag.name ? 'page' : undefined}
							class={chip(data.activeTag === tag.name)}
						>
							{tag.name}
						</a>
					{/each}
				</nav>
			{/if}
		</div>
		<div class="relative mt-3 w-full sm:ml-auto sm:w-56">
			<span class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
				<Icon name="search" size={14} />
			</span>
			<input
				type="search"
				class="{field.input} pl-9"
				placeholder="Search ideas"
				aria-label="Search ideas"
				bind:value={query}
			/>
		</div>
	</div>

	{#if !data.error}
		<div class="page-gutter pb-8">
			{#if rows.length > 0}
				<ul class="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4" aria-label="Ideas">
					{#each rows as idea (idea.id)}
						<IdeaCard
							{idea}
							category={idea.categoryId === null ? undefined : categories.get(idea.categoryId)}
							onEdit={() => edit(idea)}
							onDelete={() => (deletingIdea = idea)}
							onPlant={() => promote(idea)}
						/>
					{/each}
				</ul>
			{:else if data.ideas.length > 0}
				<IdeasEmptyState message="No ideas match." onClear={clearFilters} />
			{:else if data.activeTag}
				<IdeasEmptyState message="No ideas tagged “{data.activeTag}” yet." />
			{:else}
				<IdeasEmptyState message="No ideas yet." hint="Capture one above." />
			{/if}
		</div>
	{/if}
</div>

<IdeaDrawer
	open={drawerOpen}
	idea={editingIdea}
	categories={data.categories}
	onClose={() => (drawerOpen = false)}
	onSaved={invalidateAll}
/>

<GoalDrawer
	open={promoteDrawerOpen}
	categories={data.categories}
	prefill={promotingIdea
		? {
				title: promotingIdea.title,
				description: promotingIdea.note,
				categoryId: promotingIdea.categoryId
			}
		: null}
	onClose={closePromoteDrawer}
	create={createPromotedGoal}
	onSaved={() => invalidateAll()}
/>

<ConfirmDialog
	open={deletingIdea !== null}
	title="Delete “{deletingIdea?.title ?? ''}”?"
	body="This cannot be undone."
	{busy}
	onConfirm={removeIdea}
	onCancel={() => (deletingIdea = null)}
/>
