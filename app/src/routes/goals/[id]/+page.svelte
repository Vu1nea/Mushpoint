<script lang="ts">
	import { tick } from 'svelte';

	import { browser } from '$app/environment';
	import { goto, invalidateAll } from '$app/navigation';
	import {
		createSubgoal,
		createTask,
		deleteGoal,
		deleteTask,
		RECURRENCE_OPTIONS,
		updateGoal,
		type Recurrence,
		type Subgoal,
		type TaskSummary
	} from '$lib/api';
	import ConfirmDialog from '$lib/components/ui/ConfirmDialog.svelte';
	import ErrorBanner from 'mushpoint-design/svelte/ErrorBanner.svelte';
	import Checkbox from 'mushpoint-design/svelte/Checkbox.svelte';
	import DatePicker from 'mushpoint-design/svelte/DatePicker.svelte';
	import GanttChart from '$lib/components/tasks/GanttChart.svelte';
	import GoalDrawer from '$lib/components/goals/GoalDrawer.svelte';
	import GoalSidebar from '$lib/components/goals/GoalSidebar.svelte';
	import GoalStatusControl from '$lib/components/goals/GoalStatusControl.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import KanbanBoard from '$lib/components/tasks/KanbanBoard.svelte';
	import PageHeader from '$lib/components/shell/PageHeader.svelte';
	import Select from 'mushpoint-design/svelte/Select.svelte';
	import InlineAdd from '$lib/components/goals/InlineAdd.svelte';
	import SubgoalRow from '$lib/components/goals/SubgoalRow.svelte';
	import SubgoalDrawer from '$lib/components/goals/SubgoalDrawer.svelte';
	import TaskDrawer from '$lib/components/tasks/TaskDrawer.svelte';
	import { tabId, tabPanelId } from '$lib/components/ui/tabIds';
	import Tabs from '$lib/components/ui/Tabs.svelte';
	import { button } from '$lib/components/ui';
	import { safeHref } from '$lib/format';
	import { toGoalInput } from '$lib/goalInput';
	import { goalStats } from '$lib/goalStats';

	type GoalView = 'list' | 'kanban' | 'timeline';
	const GOAL_VIEWS: { value: GoalView; label: string }[] = [
		{ value: 'list', label: 'List' },
		{ value: 'kanban', label: 'Kanban' },
		{ value: 'timeline', label: 'Timeline' }
	];

	let { data } = $props();

	let actionError = $state<unknown>(null);
	let busy = $state(false);
	let editing = $state(false);
	let confirmingDelete = $state(false);
	let deleteOrphanedTasks = $state(false);
	let view = $state<GoalView>('list');
	let editingSubgoal = $state<Subgoal | null>(null);
	let editingTask = $state<TaskSummary | null>(null);
	let deletingTask = $state<TaskSummary | null>(null);
	let drawerOpen = $state(false);

	let newSubgoalDue = $state('');
	let newTaskRecurrence = $state('');
	/** Keeps the goal-level add open after its first task creates the "Other tasks" row. */
	let addingTask = $state(false);
	let addLinks = $state<HTMLDivElement>();

	const boardTasks = $derived(
		data.goal ? [...data.goal.directTasks, ...data.goal.subgoals.flatMap((s) => s.tasks)] : []
	);
	/** Archived goals read dimmed. Only static summary blocks get the filter: it makes a
	 * containing block for fixed descendants, so never wrap the task views or popups. */
	const dim = $derived(
		`transition-[opacity,filter] duration-[var(--mp-duration-slow)] ${
			data.goal?.status === 'archived' ? 'opacity-75 grayscale-[0.4]' : ''
		}`
	);
	const stats = $derived(
		data.goal
			? goalStats(data.goal, data.goal.subgoals, boardTasks)
			: goalStats({ progress: 0 }, [], [])
	);
	/** Tasks that would otherwise silently become standalone once their subgoal is gone. */
	const subgoalTaskCount = $derived(
		data.goal?.subgoals.reduce((total, subgoal) => total + subgoal.tasks.length, 0) ?? 0
	);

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

	async function addSubgoal(title: string) {
		if (!data.goal) return;

		const dueDate = newSubgoalDue || null;
		newSubgoalDue = '';
		await run(() => createSubgoal({ goalId: data.goal!.id, title, dueDate }));
	}

	async function addDirectTask(title: string) {
		if (!data.goal) return;

		const recurrence = (newTaskRecurrence || null) as Recurrence | null;
		newTaskRecurrence = '';
		await run(() =>
			createTask({
				title,
				dueDate: null,
				goalId: data.goal!.id,
				subgoalId: null,
				recurrence
			})
		);
	}

	async function setAddingTask(open: boolean) {
		addingTask = open;
		if (open || !data.goal?.directTasks.length) return;
		// This link is gone once "Other tasks" exists, so focus moves to the one still here.
		await tick();
		addLinks?.querySelector('button')?.focus();
	}

	async function saveMotivation(motivationText: string) {
		const goal = data.goal;
		if (!goal) return;
		const input = { ...toGoalInput(goal), motivationText: motivationText || null };
		await run(() => updateGoal(goal.id, input));
	}

	async function removeGoal() {
		if (!data.goal) return;
		busy = true;
		try {
			await deleteGoal(data.goal.id, deleteOrphanedTasks);
			await goto('/goals');
		} catch (error) {
			actionError = error;
			busy = false;
			confirmingDelete = false;
		}
	}

	async function removeTask() {
		const task = deletingTask;
		if (!task) return;
		deletingTask = null;
		await run(() => deleteTask(task.id));
	}

	// Per-goal display preference only — not domain data, so it never touches
	// the backend. Re-reads on every goal id change, since this page is reused
	// across client-side navigation between goals.
	$effect(() => {
		const id = data.goal?.id;
		if (!browser || id === undefined) return;
		const stored = localStorage.getItem(`mp-goal-view-${id}`);
		view = stored === 'kanban' || stored === 'timeline' ? stored : 'list';
	});

	function setView(next: GoalView) {
		view = next;
		if (browser && data.goal) localStorage.setItem(`mp-goal-view-${data.goal.id}`, next);
	}

	function editTask(task: TaskSummary) {
		editingTask = task;
		drawerOpen = true;
	}
</script>

<svelte:head><title>{data.goal?.title ?? 'Goal'} · Mushpoint</title></svelte:head>

{#if data.error}
	<div class="page-gutter pt-5 md:pt-7"><ErrorBanner error={data.error} /></div>
{:else if data.goal}
	{@const goal = data.goal}
	{@const sidebar = {
		stats,
		progress: goal.progress,
		dueDate: goal.dueDate,
		motivation: goal.motivationText,
		description: goal.description,
		onSaveMotivation: saveMotivation
	}}

	<div class="page-gutter pt-5 md:pt-7">
		<a
			href="/goals"
			class="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-content"
		>
			<Icon name="chevron-right" size={13} weight={2.4} class="rotate-180" /> Goals
		</a>
	</div>

	<!-- Never dimmed as a whole: the status control's dialogs and the task views' popups
	     are fixed-position, and a filter on an ancestor would trap them. -->
	<div class="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start lg:gap-4">
		<div class="min-w-0 lg:col-start-2 lg:row-start-1">
			<PageHeader
				title={goal.title}
				subtitle={goal.fromIdea ? 'Promoted from an idea' : undefined}
				flush
			>
				{#snippet actions()}
					{#if safeHref(goal.repoUrl)}
						<a
							href={safeHref(goal.repoUrl)}
							target="_blank"
							rel="noopener noreferrer"
							class="{button.icon} mp-hit"
						>
							<Icon name="github" size={14} label="Open repository" />
						</a>
					{/if}
					<GoalStatusControl
						goalId={goal.id}
						title={goal.title}
						status={goal.status}
						progress={goal.progress}
						onEdit={() => (editing = true)}
						onDelete={() => (confirmingDelete = true)}
						onMutated={invalidateAll}
						onError={(error) => (actionError = error)}
					/>
				{/snippet}
			</PageHeader>

			{#if actionError}
				<div class="page-gutter pb-4">
					<ErrorBanner error={actionError} onDismiss={() => (actionError = null)} />
				</div>
			{/if}

			<div class="page-gutter pb-8">
				<!-- Keyed, so a half-typed reason never carries over to another goal. -->
				{#key goal.id}
					<GoalSidebar {...sidebar} compact class="mb-5 lg:hidden {dim}" />
				{/key}

				<Tabs
					id="goal-view"
					label="Goal view"
					tabs={GOAL_VIEWS}
					value={view}
					onChange={setView}
					class="mb-6"
				/>

				<div
					role="tabpanel"
					id={tabPanelId('goal-view', view)}
					aria-labelledby={tabId('goal-view', view)}
				>
					{#if view === 'list'}
						{#if goal.subgoals.length > 0 || goal.directTasks.length > 0}
							<ul class="divide-y divide-subtle" aria-label="Subgoals">
								{#each goal.subgoals as subgoal (subgoal.id)}
									<SubgoalRow
										{subgoal}
										onMutated={invalidateAll}
										onError={(error) => (actionError = error)}
										onEdit={() => (editingSubgoal = subgoal)}
									/>
								{/each}
								{#if goal.directTasks.length > 0}
									<!-- Keyed so it starts open again for each goal. -->
									{#key goal.id}
										<SubgoalRow
											other={{ goalId: goal.id, tasks: goal.directTasks }}
											initiallyOpen
											onMutated={invalidateAll}
											onError={(error) => (actionError = error)}
										/>
									{/key}
								{/if}
							</ul>
						{:else}
							<p class="pb-2 text-sm text-muted">
								Break the goal into subgoals, or add tasks straight to it.
							</p>
						{/if}

						<div bind:this={addLinks} class="mt-3 flex flex-wrap items-center gap-x-5">
							<InlineAdd
								label="+ Add subgoal"
								inputLabel="New subgoal"
								onAdd={addSubgoal}
								onCancel={() => (newSubgoalDue = '')}
							>
								{#snippet extra()}
									<DatePicker
										bind:value={newSubgoalDue}
										ariaLabel="New subgoal due date"
										class="w-37.5 shrink-0"
									/>
								{/snippet}
							</InlineAdd>
							{#if goal.directTasks.length === 0 || addingTask}
								<InlineAdd
									bind:open={() => addingTask, setAddingTask}
									label="+ Add task to goal"
									inputLabel="New direct task"
									onAdd={addDirectTask}
									onCancel={() => (newTaskRecurrence = '')}
								>
									{#snippet extra()}
										<Select
											class="w-37.5 shrink-0"
											ariaLabel="New direct task repeats"
											bind:value={newTaskRecurrence}
											options={RECURRENCE_OPTIONS}
										/>
									{/snippet}
								</InlineAdd>
							{/if}
						</div>
					{:else if view === 'timeline'}
						<GanttChart {goal} />
					{:else}
						<KanbanBoard
							goalId={goal.id}
							tasks={boardTasks}
							subgoals={goal.subgoals}
							parentChipMode="subgoal-only"
							onMutated={invalidateAll}
							onError={(error) => (actionError = error)}
							onEditTask={editTask}
							onDeleteTask={(task) => (deletingTask = task)}
						/>
					{/if}
				</div>
			</div>
		</div>

		<!-- After the work in DOM order; the grid places it on the left. -->
		{#key goal.id}
			<GoalSidebar
				{...sidebar}
				class="hidden pb-6 pl-8 lg:sticky lg:top-6 lg:col-start-1 lg:row-start-1 lg:block lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto {dim}"
			/>
		{/key}
	</div>

	<GoalDrawer
		open={editing}
		categories={data.categories}
		{goal}
		onClose={() => (editing = false)}
		onSaved={invalidateAll}
	/>

	<SubgoalDrawer
		subgoal={editingSubgoal}
		onClose={() => (editingSubgoal = null)}
		onSaved={invalidateAll}
	/>

	<TaskDrawer
		open={drawerOpen}
		goals={data.goals}
		subgoals={data.subgoals}
		task={editingTask}
		onClose={() => (drawerOpen = false)}
		onSaved={invalidateAll}
	/>

	<ConfirmDialog
		open={confirmingDelete}
		title="Delete “{goal.title}”?"
		body="This also removes {goal.subgoals
			.length} subgoal(s). Tasks linked directly to the goal stay, unlinked. This cannot be undone."
		{busy}
		onConfirm={removeGoal}
		onCancel={() => {
			confirmingDelete = false;
			deleteOrphanedTasks = false;
		}}
	>
		{#if subgoalTaskCount > 0}
			<Checkbox
				checked={deleteOrphanedTasks}
				label="Also delete {subgoalTaskCount} {subgoalTaskCount === 1
					? 'task'
					: 'tasks'} from its subgoals, instead of leaving them standalone"
				showLabel
				disabled={busy}
				onchange={(checked) => (deleteOrphanedTasks = checked)}
			/>
		{/if}
	</ConfirmDialog>

	<ConfirmDialog
		open={deletingTask !== null}
		title="Delete “{deletingTask?.title ?? ''}”?"
		body="The task is removed from the board. This cannot be undone."
		{busy}
		onConfirm={removeTask}
		onCancel={() => (deletingTask = null)}
	/>
{/if}
