<script lang="ts">
	import { slide } from 'svelte/transition';

	import {
		createTask,
		deleteSubgoal,
		RECURRENCE_OPTIONS,
		setSubgoalComplete,
		type Recurrence,
		type SubgoalDetail,
		type TaskSummary
	} from '$lib/api';
	import { dueLabel, dueTone } from '$lib/format';
	import { subgoalMark, taskCount } from '$lib/goalRows';
	import { motion } from '$lib/motion';
	import { optimistic } from '$lib/optimistic';
	import Checkbox from 'mushpoint-design/svelte/Checkbox.svelte';
	import ConfirmDialog from '../ui/ConfirmDialog.svelte';
	import Icon from '../ui/Icon.svelte';
	import Select from 'mushpoint-design/svelte/Select.svelte';
	import TaskRow from '../tasks/TaskRow.svelte';
	import { button } from '../ui';
	import InlineAdd from './InlineAdd.svelte';
	import SubgoalRing from './SubgoalRing.svelte';

	/** Either a subgoal, or the goal's direct tasks shown as one more row. */
	type Row =
		| { subgoal: SubgoalDetail; onEdit: () => void; other?: never }
		| { other: { goalId: number; tasks: TaskSummary[] }; subgoal?: never; onEdit?: never };

	type Props = Row & {
		onMutated: () => Promise<void> | void;
		onError: (error: unknown) => void;
		initiallyOpen?: boolean;
	};

	let { subgoal, other, onMutated, onError, onEdit, initiallyOpen = false }: Props = $props();

	// svelte-ignore state_referenced_locally
	let expanded = $state(initiallyOpen);
	let busy = $state(false);
	let newTaskRecurrence = $state('');
	let confirmingDelete = $state(false);

	const title = $derived(subgoal ? subgoal.title : 'Other tasks');
	const tasks = $derived(subgoal ? subgoal.tasks : other!.tasks);
	const count = $derived(taskCount(tasks));
	const done = $derived(subgoal ? subgoal.progress >= 1 : false);

	async function run(action: () => Promise<unknown>) {
		busy = true;
		try {
			await action();
			await onMutated();
		} catch (error) {
			onError(error);
		} finally {
			busy = false;
		}
	}

	/** The tick as the user just set it, shown until fresh data arrives. */
	let pendingComplete = $state<boolean | null>(null);

	function toggleComplete(id: number, checked: boolean) {
		return optimistic({
			key: `subgoal:${id}`,
			apply: () => (pendingComplete = checked),
			revert: () => (pendingComplete = null),
			call: () => setSubgoalComplete(id, checked),
			refresh: async () => {
				await onMutated();
			},
			onError,
			settle: () => (pendingComplete = null)
		});
	}

	async function removeSubgoal(id: number) {
		confirmingDelete = false;
		await run(() => deleteSubgoal(id));
	}

	async function addTask(taskTitle: string) {
		const recurrence = (newTaskRecurrence || null) as Recurrence | null;
		newTaskRecurrence = '';
		const parent = subgoal
			? { goalId: null, subgoalId: subgoal.id }
			: { goalId: other!.goalId, subgoalId: null };
		await run(() => createTask({ title: taskTitle, dueDate: null, ...parent, recurrence }));
	}

	const rowAction = `${button.bare} mp-hit opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100`;
</script>

<li class="list-none">
	<div class="group flex min-h-11 items-center gap-2.5 py-2 sm:gap-3.5">
		<span class="flex w-4.5 shrink-0 justify-center">
			{#if subgoal}
				{#if subgoalMark(subgoal) === 'ring'}
					<SubgoalRing progress={subgoal.progress} label={subgoal.title} />
				{:else}
					<!-- No task counts toward progress (habits are excluded), so the
					     subgoal's own checkbox is its progress. -->
					<Checkbox
						checked={pendingComplete ?? subgoal.isComplete}
						label="Mark {subgoal.title} complete"
						onchange={(checked) => toggleComplete(subgoal.id, checked)}
					/>
				{/if}
			{/if}
		</span>

		<button
			type="button"
			class="flex min-w-0 flex-1 items-center gap-2.5 text-left sm:gap-3.5"
			aria-expanded={expanded}
			onclick={() => (expanded = !expanded)}
		>
			<Icon
				name="chevron-right"
				size={14}
				weight={2.4}
				class="shrink-0 text-muted transition-transform duration-200 {expanded ? 'rotate-90' : ''}"
			/>
			<span
				class="min-w-0 flex-1 truncate text-sm font-semibold {done
					? 'text-muted line-through'
					: ''}"
			>
				{title}
			</span>
			<span class="w-10 shrink-0 text-right text-xs text-muted tabular-nums">
				{count.done}/{count.total}
			</span>
			<span
				class="shrink-0 text-right text-xs whitespace-nowrap sm:w-32 {dueTone(
					subgoal?.dueDate ?? null
				) === 'overdue'
					? 'text-warn'
					: 'text-muted'}"
			>
				{subgoal?.dueDate ? dueLabel(subgoal.dueDate) : ''}
			</span>
		</button>

		<!-- Kept (empty) on the other-tasks row so the columns line up. -->
		<span class="flex w-14 shrink-0 justify-end gap-1.5">
			{#if subgoal}
				<button type="button" class={rowAction} onclick={onEdit}>
					<Icon name="edit" size={14} label="Edit {subgoal.title}" />
				</button>
				<button
					type="button"
					class={rowAction}
					disabled={busy}
					onclick={() => (confirmingDelete = true)}
				>
					<Icon name="trash" size={14} label="Delete {subgoal.title}" />
				</button>
			{/if}
		</span>
	</div>

	{#if subgoal}
		<ConfirmDialog
			open={confirmingDelete}
			title="Delete “{subgoal.title}”?"
			body="Its tasks stay, moved to the goal directly. This cannot be undone."
			{busy}
			onConfirm={() => removeSubgoal(subgoal.id)}
			onCancel={() => (confirmingDelete = false)}
		/>
	{/if}

	{#if expanded}
		<div
			class="flex flex-col items-start gap-2 pb-3 pl-7 sm:pl-8"
			transition:slide={{ duration: motion(180) }}
		>
			{#if tasks.length > 0}
				<ul class="flex w-full flex-col">
					{#each tasks as task (task.id)}
						<TaskRow {task} {onMutated} {onError} />
					{/each}
				</ul>
			{/if}

			<InlineAdd
				label="+ Add task"
				inputLabel="New task in {title}"
				onAdd={addTask}
				onCancel={() => (newTaskRecurrence = '')}
			>
				{#snippet extra()}
					<Select
						class="w-37.5 shrink-0"
						ariaLabel="New task in {title} repeats"
						bind:value={newTaskRecurrence}
						options={RECURRENCE_OPTIONS}
					/>
				{/snippet}
			</InlineAdd>
		</div>
	{/if}
</li>
