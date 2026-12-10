<script lang="ts">
	import { tick } from 'svelte';
	import {
		createGoal,
		TIMEFRAME_LABELS,
		TIMEFRAMES,
		updateGoal,
		type Category,
		type Goal,
		type GoalInput,
		type Timeframe
	} from '$lib/api';
	import FormModal from '../ui/FormModal.svelte';
	import Icon from '../ui/Icon.svelte';
	import Select from 'mushpoint-design/svelte/Select.svelte';
	import DatePicker from 'mushpoint-design/svelte/DatePicker.svelte';
	import { field, segment } from '../ui';

	interface Props {
		open: boolean;
		categories: Category[];
		/** Null creates a goal; a goal edits it in place. */
		goal?: Goal | null;
		/** Seeds a blank (create) drawer's initial title/description — used by
		 * the ideas Promote flow. Ignored once `goal` is set, since editing
		 * always starts from the record itself. */
		prefill?: { title: string; description: string | null; categoryId?: number | null } | null;
		onClose: () => void;
		/** Replaces `createGoal` for a new goal — the ideas Promote flow creates
		 * the goal and promotes the idea in one call. */
		create?: (input: GoalInput) => Promise<Goal>;
		/** Called with the created/updated goal after a successful save, before the drawer closes. */
		onSaved: (goal: Goal) => Promise<void> | void;
	}

	let {
		open,
		categories,
		goal = null,
		prefill = null,
		create = createGoal,
		onClose,
		onSaved
	}: Props = $props();

	let submitting = $state(false);
	let error = $state<unknown>(null);
	let titleMissing = $state(false);
	let urlInvalid = $state(false);
	let shake = $state(false);

	function isValidUrl(value: string): boolean {
		try {
			const parsed = new URL(value);
			return parsed.protocol === 'http:' || parsed.protocol === 'https:';
		} catch {
			return false;
		}
	}

	let form = $state({
		title: '',
		categoryId: '',
		timeframe: 'short' as Timeframe,
		motivationText: '',
		description: '',
		dueDate: '',
		repoUrl: ''
	});

	// Each opening starts from the record being edited, from the Promote
	// flow's prefill, or from a blank goal.
	$effect(() => {
		if (!open) return;
		error = null;
		titleMissing = false;
		urlInvalid = false;
		form = {
			title: goal?.title ?? prefill?.title ?? '',
			categoryId: String((goal ? goal.categoryId : prefill?.categoryId) ?? ''),
			timeframe: goal?.timeframe ?? 'short',
			motivationText: goal?.motivationText ?? '',
			description: goal?.description ?? prefill?.description ?? '',
			dueDate: goal?.dueDate ?? '',
			repoUrl: goal?.repoUrl ?? ''
		};
	});

	async function submit() {
		if (!form.title.trim()) {
			titleMissing = true;
			// After render, so the field is read with its error message.
			tick().then(() => document.getElementById('goal-title')?.focus());
			shake = true;
			return;
		}

		const repoUrl = form.repoUrl.trim();
		if (repoUrl && !isValidUrl(repoUrl)) {
			urlInvalid = true;
			// After render, so the field is read with its error message.
			tick().then(() => document.getElementById('goal-repo')?.focus());
			shake = true;
			return;
		}

		submitting = true;
		error = null;
		const input: GoalInput = {
			categoryId: form.categoryId ? Number(form.categoryId) : null,
			title: form.title.trim(),
			description: form.description.trim() || null,
			timeframe: form.timeframe,
			dueDate: form.dueDate || null,
			motivationText: form.motivationText.trim() || null,
			motivationImagePath: goal?.motivationImagePath ?? null,
			repoUrl: form.repoUrl.trim() || null
		};

		try {
			const saved = goal ? await updateGoal(goal.id, input) : await create(input);
			await onSaved(saved);
			onClose();
		} catch (failure) {
			error = failure;
		} finally {
			submitting = false;
		}
	}
</script>

<FormModal
	{open}
	title={goal ? 'Edit Goal' : 'New Goal'}
	submitLabel={goal ? 'Save' : 'Create'}
	{submitting}
	{error}
	{onClose}
	onSubmit={submit}
>
	<div>
		<label class={field.label} for="goal-title">Title</label>
		<input
			id="goal-title"
			class="{field.input} {titleMissing ? 'border-warn' : ''} {shake ? 'mp-shake' : ''}"
			bind:value={form.title}
			oninput={() => (titleMissing = false)}
			onanimationend={() => (shake = false)}
			placeholder="Give it a name…"
			aria-invalid={titleMissing}
			aria-describedby={titleMissing ? 'goal-title-error' : undefined}
		/>
		{#if titleMissing}
			<p id="goal-title-error" class="mt-1.5 flex items-center gap-1.5 text-xs text-warn">
				<Icon name="warning" size={13} weight={2} /> Title is required
			</p>
		{/if}
	</div>

	<div>
		<label class={field.label} for="goal-category">Category</label>
		<Select
			id="goal-category"
			bind:value={form.categoryId}
			options={[
				{ value: '', label: 'Uncategorized' },
				...categories.map((category) => ({ value: String(category.id), label: category.name }))
			]}
		/>
	</div>

	<fieldset>
		<legend class={field.label}>Timeframe</legend>
		<div class="flex gap-2">
			{#each TIMEFRAMES as option (option)}
				<button
					type="button"
					class={segment(form.timeframe === option)}
					aria-pressed={form.timeframe === option}
					onclick={() => (form.timeframe = option)}
				>
					{TIMEFRAME_LABELS[option]}
				</button>
			{/each}
		</div>
	</fieldset>

	<div>
		<label class={field.label} for="goal-motivation">Motivation</label>
		<textarea
			id="goal-motivation"
			class="{field.input} resize-y"
			rows="3"
			bind:value={form.motivationText}
			placeholder="Why this goal matters…"
		></textarea>
	</div>

	<div>
		<label class={field.label} for="goal-description">Description (optional)</label>
		<textarea
			id="goal-description"
			class="{field.input} resize-y"
			rows="2"
			bind:value={form.description}
			placeholder="What finishing looks like…"
		></textarea>
	</div>

	<div>
		<label class={field.label} for="goal-repo">Repository URL (optional)</label>
		<input
			id="goal-repo"
			type="text"
			class="{field.input} {urlInvalid ? 'border-warn' : ''} {shake ? 'mp-shake' : ''}"
			bind:value={form.repoUrl}
			oninput={() => (urlInvalid = false)}
			onanimationend={() => (shake = false)}
			placeholder="https://github.com/you/project"
			aria-invalid={urlInvalid}
			aria-describedby={urlInvalid ? 'goal-repo-error' : undefined}
		/>
		{#if urlInvalid}
			<p id="goal-repo-error" class="mt-1.5 flex items-center gap-1.5 text-xs text-warn">
				<Icon name="warning" size={13} weight={2} /> Enter a valid URL
			</p>
		{/if}
	</div>

	<div>
		<label class={field.label} for="goal-due">Due date (optional)</label>
		<DatePicker id="goal-due" bind:value={form.dueDate} />
	</div>
</FormModal>
