export type PlantStage = 'seed' | 'sprout' | 'leaves' | 'bud' | 'bloom';

/** Maps a 0-1 goal progress ratio to the plant stage shown on its card. */
export function plantStage(progress: number): PlantStage {
	const percent = Math.round(progress * 100);
	if (percent <= 0) return 'seed';
	if (percent < 34) return 'sprout';
	if (percent < 67) return 'leaves';
	if (percent < 100) return 'bud';
	return 'bloom';
}
