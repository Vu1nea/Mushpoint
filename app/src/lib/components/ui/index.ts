/**
 * Goal-tracker-specific styling that doesn't belong in the shared design
 * package. Everything else (button/chip/segment/field/sectionHeading)
 * re-exports from `mushpoint-design/utils/ui`.
 */
import type { DueTone } from '$lib/format';

export { button, chip, segment, field, sectionHeading } from 'mushpoint-design/utils/ui';

/** Due-date color by urgency — shared by every goal/subgoal/task list that shows a due label. */
export const DUE_CLASSES: Record<DueTone, string> = {
	none: 'text-muted',
	later: 'text-muted',
	soon: 'font-semibold text-accent-tertiary',
	overdue: 'font-bold text-warn'
};

/** The accent-outlined quick-add button, so a page keeps one filled button. */
export const outlineButton =
	'inline-flex items-center justify-center gap-1.5 rounded-control border border-accent-ink bg-transparent px-4.5 py-2.75 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-ink/10 disabled:border-subtle disabled:text-muted/60 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

/**
 * Wraps the package's TagInput so it matches `field.input`: same height, side
 * padding and fading focus border. Drop once the package does this itself.
 */
export const tagField = '*:min-h-11 *:px-3.25 *:transition-colors';
