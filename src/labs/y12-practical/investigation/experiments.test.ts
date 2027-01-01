import { describe, expect, it } from 'vitest';
import { seeded } from '../../../simulation/random';
import { fitLine, transformById } from '../plotter';
import { defaultValues } from './collect';
import { EXPERIMENTS, experimentById } from './experiments';
import type { Experiment } from './types';

/** The straight-line fit of noise-free data, for the given transform of the IV. */
const noiseFreeFit = (experiment: Experiment, constant: number, transform = experiment.transform) => {
  const { apply } = transformById(transform);
  const points = defaultValues(experiment).map((iv) => ({ X: apply(iv), y: experiment.law(iv, constant) }));

  return fitLine(points, false);
};

describe('investigation experiments', () => {
  it('lists the twelve experiments in order and finds each by id', () => {
    expect(EXPERIMENTS).toHaveLength(12);

    for (const experiment of EXPERIMENTS) expect(experimentById(experiment.id)).toBe(experiment);
  });

  it.each(EXPERIMENTS.filter((experiment) => experiment.transform !== 'x').map((experiment) => [experiment.id, experiment] as const))('%s noise-free data stays curved when the IV is not transformed', (_id, experiment) => {
    expect(noiseFreeFit(experiment, experiment.constant.draw(seeded(11)), 'x')?.r2).toBeLessThan(0.9999);
  });

  describe.each(EXPERIMENTS.map((experiment) => [experiment.id, experiment] as const))('%s',(_id, experiment) => {
    const constant = experiment.constant.draw(seeded(11));

    it('gives back the constant from the gradient of noise-free data', () => {
      const fit = noiseFreeFit(experiment, constant);

      expect(fit && experiment.fromGradient(fit.m)).toBeCloseTo(constant, 8);
    });

    it('straightens noise-free data with its own transform', () => {
      expect(noiseFreeFit(experiment, constant)?.r2).toBeGreaterThan(0.9999);
    });

    it('keeps the valid limits inside the range the student may choose', () => {
      const { min, max, validMin, validMax } = experiment.range;

      expect(min).toBeLessThan(validMin);
      expect(validMin).toBeLessThan(validMax);
      expect(validMax).toBeLessThan(max);
    });

    it('offers right and wrong controls and techniques, each with a reason', () => {
      for (const choices of [experiment.controls, experiment.techniques]) {
        expect(choices.some((choice) => choice.isRight)).toBe(true);
        expect(choices.some((choice) => !choice.isRight)).toBe(true);
        expect(new Set(choices.map((choice) => choice.id)).size).toBe(choices.length);
        expect(choices.every((choice) => choice.why.length > 0)).toBe(true);
      }
    });
  });
});
