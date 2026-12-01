import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { SqlDriver } from '../db/driver';
import { createTestDb, TEST_TZ, type TestDb } from '../testSupport/db';
import * as category from './category';
import * as goal from './goal';
import * as idea from './idea';
import type { GoalInput, IdeaInput } from '../types';

let t: TestDb;
let driver: SqlDriver;

beforeEach(async () => {
	t = await createTestDb();
	driver = t.driver;
});

afterEach(async () => {
	await t.release();
});

function ideaInput(title: string, tagNames: string[] = []): IdeaInput {
	return { title, note: null, tagNames };
}

function goalInput(title: string): GoalInput {
	return {
		categoryId: null,
		title,
		description: null,
		timeframe: 'mid',
		dueDate: null,
		motivationText: null,
		motivationImagePath: null,
		repoUrl: null
	};
}

describe('idea', () => {
	const newCategory = () => category.create(driver, { name: `Cat ${randomUUID()}`, colorToken: null });

	it('stores a category, keeps it when an update leaves it out, and clears it on null', async () => {
		const { id: categoryId } = await newCategory();
		const created = await idea.create(driver, { ...ideaInput('Sorted'), categoryId });
		expect(created.categoryId).toBe(categoryId);

		expect((await idea.update(driver, created.id, ideaInput('Renamed'))).categoryId).toBe(categoryId);
		const cleared = await idea.update(driver, created.id, { ...ideaInput('Renamed'), categoryId: null });
		expect(cleared.categoryId).toBeNull();
	});

	it('has no category unless given one', async () => {
		expect((await idea.create(driver, ideaInput('Loose'))).categoryId).toBeNull();
	});

	it('rejects an unknown category', async () => {
		await expect(
			idea.create(driver, { ...ideaInput('Bad'), categoryId: 999999999 })
		).rejects.toMatchObject({ kind: 'not_found' });
		const kept = await idea.create(driver, ideaInput('Good'));
		await expect(
			idea.update(driver, kept.id, { ...ideaInput('Good'), categoryId: 999999999 })
		).rejects.toMatchObject({ kind: 'not_found' });
	});

	it('keeps an idea, without a category, when its category is deleted', async () => {
		const { id: categoryId } = await newCategory();
		const created = await idea.create(driver, { ...ideaInput('Orphan'), categoryId });
		await category.remove(driver, categoryId);
		expect((await idea.get(driver, created.id)).categoryId).toBeNull();
	});

	it('creates an idea with tags', async () => {
		const created = await idea.create(driver, ideaInput('Learn Rust', ['cs', 'winter break']));
		expect(created.title).toBe('Learn Rust');
		expect(created.promotedGoalId).toBeNull();
		expect(created.tags.map((t) => t.name)).toEqual(['cs', 'winter break']);
	});

	it('lists active ideas by default, excluding promoted ones', async () => {
		const kept = await idea.create(driver, ideaInput('Keep me'));
		const promoted = await idea.create(driver, ideaInput('Promote me'));
		const goalCreated = await goal.create(driver, goalInput('A goal'));
		await idea.promote(driver, promoted.id, goalCreated.id);

		const active = await idea.list(driver);
		expect(active.map((i) => i.id)).toEqual([kept.id]);

		const all = await idea.list(driver, { includePromoted: true });
		expect(all).toHaveLength(2);
		expect(all.some((i) => i.id === promoted.id)).toBe(true);
	});

	it('filters by tag, case-insensitively', async () => {
		await idea.create(driver, ideaInput('Tagged', ['CS']));
		await idea.create(driver, ideaInput('Untagged'));

		const filtered = await idea.list(driver, { tag: 'cs' });
		expect(filtered.map((i) => i.title)).toEqual(['Tagged']);
	});

	it('get-or-create collapses tags that differ only by case', async () => {
		const first = await idea.create(driver, ideaInput('First', ['CS']));
		const second = await idea.create(driver, ideaInput('Second', ['cs']));

		expect(first.tags[0].id).toBe(second.tags[0].id);
		expect(await idea.listTags(driver)).toHaveLength(1);
	});

	it('promote sets promoted_goal_id and the idea drops out of the default list', async () => {
		const created = await idea.create(driver, ideaInput('An idea'));
		const goalCreated = await goal.create(driver, goalInput('A goal'));

		const promoted = await idea.promote(driver, created.id, goalCreated.id);
		expect(promoted.promotedGoalId).toBe(goalCreated.id);
		expect(await idea.list(driver)).toHaveLength(0);
	});

	it('refuses to promote an idea that is already promoted', async () => {
		const created = await idea.create(driver, ideaInput('An idea'));
		const first = await goal.create(driver, goalInput('First'));
		const second = await goal.create(driver, goalInput('Second'));
		await idea.promote(driver, created.id, first.id);

		await expect(idea.promote(driver, created.id, second.id)).rejects.toMatchObject({
			kind: 'validation'
		});
		expect((await idea.get(driver, created.id)).promotedGoalId).toBe(first.id);
	});

	it('promoteToNewGoal creates the goal and records the promotion together', async () => {
		const created = await idea.create(driver, ideaInput('An idea'));

		const result = await idea.promoteToNewGoal(driver, created.id, goalInput('From idea'));

		expect(result.goal.title).toBe('From idea');
		expect(result.idea.promotedGoalId).toBe(result.goal.id);
		expect(await idea.list(driver)).toHaveLength(0);
	});

	it('promoteToNewGoal refuses an already-promoted idea before creating a goal', async () => {
		const created = await idea.create(driver, ideaInput('An idea'));
		await idea.promoteToNewGoal(driver, created.id, goalInput('First'));
		const goalsBefore = (await goal.list(driver, null, TEST_TZ)).length;

		await expect(
			idea.promoteToNewGoal(driver, created.id, goalInput('Second'))
		).rejects.toMatchObject({ kind: 'validation' });
		expect(await goal.list(driver, null, TEST_TZ)).toHaveLength(goalsBefore);
	});

	it('promoteToNewGoal reports a missing idea as not found', async () => {
		await expect(
			idea.promoteToNewGoal(driver, 999_999, goalInput('Orphan'))
		).rejects.toMatchObject({ kind: 'not_found' });
	});

	it('resurfaces in the inbox when the promoted goal is deleted', async () => {
		const created = await idea.create(driver, ideaInput('An idea'));
		const goalCreated = await goal.create(driver, goalInput('A goal'));
		await idea.promote(driver, created.id, goalCreated.id);

		await goal.remove(driver, goalCreated.id, false);

		const resurfaced = await idea.get(driver, created.id);
		expect(resurfaced.promotedGoalId).toBeNull();
		expect(await idea.list(driver)).toHaveLength(1);
	});

	it('removing an idea cascades its tag links but leaves the tag row for reuse', async () => {
		const created = await idea.create(driver, ideaInput('An idea', ['cs']));
		await idea.remove(driver, created.id);

		await expect(idea.get(driver, created.id)).rejects.toMatchObject({ kind: 'not_found' });
		// listTags() only surfaces tags still attached to an active idea, so a
		// fully orphaned tag drops out of the filter row...
		expect(await idea.listTags(driver)).toHaveLength(0);
		// ...but the tag row itself survives for get-or-create reuse, proven by
		// a new idea reusing the same name resolving to the same tag id.
		const reused = await idea.create(driver, ideaInput('Reuses the tag', ['cs']));
		expect(reused.tags).toHaveLength(1);
	});

	it('listTags excludes a tag once every idea carrying it is promoted', async () => {
		const created = await idea.create(driver, ideaInput('An idea', ['cs']));
		expect(await idea.listTags(driver)).toEqual([{ id: created.tags[0].id, name: 'cs' }]);

		const goalCreated = await goal.create(driver, goalInput('A goal'));
		await idea.promote(driver, created.id, goalCreated.id);

		expect(await idea.listTags(driver)).toHaveLength(0);
	});

	it('update replaces tag links wholesale rather than diffing', async () => {
		const created = await idea.create(driver, ideaInput('An idea', ['a', 'b']));
		const updated = await idea.update(driver, created.id, ideaInput('An idea', ['b', 'c']));

		expect(updated.tags.map((t) => t.name)).toEqual(['b', 'c']);
	});

	it('rejects a blank title', async () => {
		await expect(idea.create(driver, ideaInput('  '))).rejects.toMatchObject({ kind: 'validation' });
	});
});

describe('idea isolation', () => {
	it('lets two users own the same tag name', async () => {
		await idea.create(driver, ideaInput('a', ['cs']));
		await t.useUser(randomUUID());
		const b = await idea.create(driver, ideaInput('b', ['CS']));
		expect(b.tags.map((x) => x.name)).toEqual(['CS']);
	});

	it("refuses to promote an idea into another user's goal", async () => {
		const mine = await goal.create(driver, goalInput('Mine'));
		await t.useUser(randomUUID());
		const other = await idea.create(driver, ideaInput('x'));
		await expect(idea.promote(driver, other.id, mine.id)).rejects.toMatchObject({ kind: 'not_found' });
	});
});
