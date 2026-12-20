import { describe, expect, it } from 'vitest';
import { GRID_COLUMNS, PREDICT_SCENARIOS, ropeAt, scenarioFacts } from './pulsePredictMaths';

/** Columns where the rope is not flat, with their heights. */
const raised = (heights: readonly number[]) => heights.flatMap((height, column) => (height === 0 ? [] : [[column, height]]));

describe('pulse prediction', () => {
  it.each(PREDICT_SCENARIOS)('%s starts with its pulses on the rope', (scenario) => {
    const expected = scenarioFacts(scenario).pulses.flatMap(({ left, width, height }) => Array.from({ length: width }, (_, index) => [left + index, height]));

    expect(raised(ropeAt(scenario, 0))).toEqual(expected);
  });

  it('adds the heights of two pulses where they overlap', () => {
    expect(raised(ropeAt('meet', 4))).toEqual([[10, 1], [11, 1]]);
  });

  it('inverts the reflection and narrows the transmitted pulse going into a heavier rope', () => {
    expect(raised(ropeAt('heavier', 5))).toEqual([[10, -1], [11, -1], [12, 2]]);
  });

  it('keeps the reflection upright and widens the transmitted pulse going into a lighter rope', () => {
    expect(raised(ropeAt('lighter', 6))).toEqual([[10, 1], [11, 1], [12, 4], [13, 4], [14, 4], [15, 4]]);
  });

  it('inverts a pulse of the same height at a fixed end', () => {
    expect(raised(ropeAt('fixed', 6))).toEqual([[12, -3], [13, -3]]);
  });

  it('lets pulses leave the grid without error', () => {
    for (const [scenario] of PREDICT_SCENARIOS) {
      const rope = ropeAt(scenario, 60);

      expect(rope).toHaveLength(GRID_COLUMNS);
      expect(raised(rope)).toEqual([]);
    }
  });
});
