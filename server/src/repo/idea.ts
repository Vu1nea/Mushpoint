import type { SqlDriver } from '../db/driver';
import { AppError } from '../error';
import type { Goal, GoalInput, Idea, IdeaInput, Tag } from '../types';
import * as category from './category';
import { nowIso, optionalText, requiredText } from './helpers';
import * as goal from './goal';

const COLUMNS = 'i.id, i.title, i.note, i.promoted_goal_id, i.category_id, i.created_at, i.updated_at';

interface IdeaRow {
	id: number;
	title: string;
	note: string | null;
	promoted_goal_id: number | null;
	category_id: number | null;
	created_at: string;
	updated_at: string;
}

interface TagRow {
	id: number;
	name: string;
}

function mapTag(row: TagRow): Tag {
	return { id: row.id, name: row.name };
}

async function tagsForIdea(driver: SqlDriver, ideaId: number): Promise<Tag[]> {
	const rows = await driver.select<TagRow>(
		`SELECT t.id, t.name FROM idea_tags t
         JOIN idea_tag_links l ON l.tag_id = t.id
         WHERE l.idea_id = ?1
         ORDER BY t.name`,
		[ideaId]
	);
	return rows.map(mapTag);
}

async function map(driver: SqlDriver, row: IdeaRow): Promise<Idea> {
	return {
		id: row.id,
		title: row.title,
		note: row.note,
		promotedGoalId: row.promoted_goal_id,
		categoryId: row.category_id,
		tags: await tagsForIdea(driver, row.id),
		createdAt: row.created_at,
		updatedAt: row.updated_at
	};
}

/** Get-or-create by case-insensitive name — there is no separate tag
 * management screen, so "CS" and "cs" must resolve to the same row. */
async function resolveTagId(driver: SqlDriver, name: string): Promise<number> {
	const existing = await driver.select<{ id: number }>(
		'SELECT id FROM idea_tags WHERE lower(name) = lower(?1)',
		[name]
	);
	if (existing.length > 0) return existing[0].id;

	const result = await driver.execute('INSERT INTO idea_tags (name, created_at) VALUES (?1, ?2) RETURNING id', [
		name,
		nowIso()
	]);
	return result.lastInsertId;
}

/** Replaces an idea's tag links wholesale rather than diffing — simpler, and
 * the tag list is short enough that this is never a performance concern. */
async function setTags(driver: SqlDriver, ideaId: number, tagNames: string[]): Promise<void> {
	if (!Array.isArray(tagNames) || !tagNames.every((t) => typeof t === 'string')) {
		throw AppError.validation('tagNames must be a list of text');
	}
	await driver.execute('DELETE FROM idea_tag_links WHERE idea_id = ?1', [ideaId]);
	for (const raw of tagNames) {
		const name = raw.trim();
		if (!name) continue;
		const tagId = await resolveTagId(driver, name);
		await driver.execute('INSERT INTO idea_tag_links (idea_id, tag_id) VALUES (?1, ?2) ON CONFLICT DO NOTHING', [
			ideaId,
			tagId
		]);
	}
}

/** The inbox: unpromoted ideas by default, optionally narrowed to one tag.
 * `includePromoted` exists for a future browse view — nothing flips it yet. */
export async function list(
	driver: SqlDriver,
	{ tag, includePromoted = false }: { tag?: string; includePromoted?: boolean } = {}
): Promise<Idea[]> {
	const conditions: string[] = [];
	const params: unknown[] = [];

	if (!includePromoted) conditions.push('i.promoted_goal_id IS NULL');
	if (tag) {
		params.push(tag);
		conditions.push(
			`i.id IN (
                SELECT l.idea_id FROM idea_tag_links l
                JOIN idea_tags t ON t.id = l.tag_id
                WHERE lower(t.name) = lower(?${params.length})
            )`
		);
	}

	const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
	const rows = await driver.select<IdeaRow>(
		`SELECT ${COLUMNS} FROM ideas i ${where} ORDER BY i.created_at DESC, i.id DESC`,
		params
	);

	const ideas: Idea[] = [];
	for (const row of rows) ideas.push(await map(driver, row));
	return ideas;
}

export async function get(driver: SqlDriver, id: number): Promise<Idea> {
	const rows = await driver.select<IdeaRow>(`SELECT ${COLUMNS} FROM ideas i WHERE i.id = ?1`, [id]);
	const row = rows[0];
	if (!row) throw AppError.notFound('idea', id);
	return map(driver, row);
}

/** Foreign keys ignore row-level security, so ownership is checked here:
 * another user's category reads as missing. */
async function ensureCategory(driver: SqlDriver, categoryId: number | null | undefined) {
	if (categoryId !== null && categoryId !== undefined) await category.get(driver, categoryId);
}

export async function create(driver: SqlDriver, input: IdeaInput): Promise<Idea> {
	const title = requiredText('idea title', input.title);
	await ensureCategory(driver, input.categoryId);
	const timestamp = nowIso();

	const result = await driver.execute(
		'INSERT INTO ideas (title, note, category_id, promoted_goal_id, created_at, updated_at) VALUES (?1, ?2, ?3, NULL, ?4, ?4) RETURNING id',
		[title, optionalText(input.note), input.categoryId ?? null, timestamp]
	);

	await setTags(driver, result.lastInsertId, input.tagNames);
	return get(driver, result.lastInsertId);
}

export async function update(driver: SqlDriver, id: number, input: IdeaInput): Promise<Idea> {
	const title = requiredText('idea title', input.title);

	const result = await driver.execute(
		'UPDATE ideas SET title = ?1, note = ?2, updated_at = ?3 WHERE id = ?4',
		[title, optionalText(input.note), nowIso(), id]
	);
	if (result.rowsAffected === 0) throw AppError.notFound('idea', id);

	if (input.categoryId !== undefined) {
		await ensureCategory(driver, input.categoryId);
		await driver.execute('UPDATE ideas SET category_id = ?1 WHERE id = ?2', [input.categoryId, id]);
	}
	await setTags(driver, id, input.tagNames);
	return get(driver, id);
}

/** Tag links cascade-drop via FK; the tags themselves survive for reuse. */
export async function remove(driver: SqlDriver, id: number): Promise<void> {
	const result = await driver.execute('DELETE FROM ideas WHERE id = ?1', [id]);
	if (result.rowsAffected === 0) throw AppError.notFound('idea', id);
}

/** Links an inbox idea to a goal. Only an unpromoted idea can be promoted: the
 * `IS NULL` guard makes a second (or concurrent) promotion fail instead of
 * silently re-pointing the idea at another goal. */
export async function promote(driver: SqlDriver, id: number, goalId: number): Promise<Idea> {
	await goal.ensureExists(driver, goalId);
	const result = await driver.execute(
		'UPDATE ideas SET promoted_goal_id = ?1, updated_at = ?2 WHERE id = ?3 AND promoted_goal_id IS NULL',
		[goalId, nowIso(), id]
	);
	if (result.rowsAffected === 0) {
		await get(driver, id); // throws not_found when the idea is missing
		throw AppError.validation(`idea ${id} is already promoted`);
	}
	return get(driver, id);
}

/** Creates the goal and records the promotion in the caller's one transaction,
 * so a failed promotion never leaves a stray goal behind for a retry to
 * duplicate. The idea is checked first so a refused promotion creates nothing. */
export async function promoteToNewGoal(
	driver: SqlDriver,
	id: number,
	input: GoalInput
): Promise<{ idea: Idea; goal: Goal }> {
	const existing = await get(driver, id);
	if (existing.promotedGoalId !== null) {
		throw AppError.validation(`idea ${id} is already promoted`);
	}
	const created = await goal.create(driver, input);
	return { idea: await promote(driver, id, created.id), goal: created };
}

/** Only tags still attached to an active (unpromoted) idea — a promoted or
 * deleted idea's tag would otherwise leave a permanent, dead chip in the
 * filter row with no way to remove it. */
export async function listTags(driver: SqlDriver): Promise<Tag[]> {
	const rows = await driver.select<TagRow>(
		`SELECT DISTINCT t.id, t.name FROM idea_tags t
         JOIN idea_tag_links l ON l.tag_id = t.id
         JOIN ideas i ON i.id = l.idea_id
         WHERE i.promoted_goal_id IS NULL
         ORDER BY t.name`
	);
	return rows.map(mapTag);
}
