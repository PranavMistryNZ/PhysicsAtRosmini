import { describe, expect, test } from 'vitest';
import { EXPERIMENTS, rawYMax, reading } from './experiments';

const SAMPLES = 100;
const WORST_ERROR_SEEDS = Array.from({ length: 200 }, (_, seed) => seed + 1);

describe('rawYMax', () => {
  test.for(EXPERIMENTS)('every reading of $name stays below the top of the raw graph', (experiment) => {
    const [low, high] = experiment.domain;
    const top = rawYMax(experiment);

    for (let step = 0; step <= SAMPLES; step++) {
      const x = low + ((high - low) * step) / SAMPLES;
      for (const seed of WORST_ERROR_SEEDS) expect(reading(experiment, x, seed)).toBeLessThan(top);
    }
  });
});
