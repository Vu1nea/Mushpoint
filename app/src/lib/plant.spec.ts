import { describe, expect, it } from 'vitest';
import { plantStage } from './plant';

describe('plantStage', () => {
	it.each([
		[0, 'seed'],
		[0.004, 'seed'],
		[0.005, 'sprout'],
		[0.33, 'sprout'],
		[0.335, 'leaves'],
		[0.66, 'leaves'],
		[0.67, 'bud'],
		[0.994, 'bud'],
		[0.996, 'bloom'],
		[1, 'bloom'],
		[-0.5, 'seed'],
		[1.5, 'bloom']
	] as const)('%s is %s', (progress, stage) => {
		expect(plantStage(progress)).toBe(stage);
	});
});
