import { describe, expect, it } from 'vitest';
import { kineticEnergyProblem, thresholdProblem, workFunctionProblem } from './guidedProblems';

const seeded = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
};

const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);

describe('photoelectric guided problems', () => {
  it('always give electrons positive kinetic energy and a matching stopping voltage', () => {
    for (const seed of SEEDS) {
      const steps = kineticEnergyProblem(seeded(seed)).steps;
      expect(steps[2]?.answer).toBeGreaterThan(0);
      expect(steps[3]?.answer).toBe(steps[2]?.answer);
    }
  });

  it('convert joules to electronvolts with the data sheet charge', () => {
    const [joules, electronvolts] = kineticEnergyProblem(seeded(7)).steps;
    expect(electronvolts?.answer).toBeCloseTo((joules?.answer ?? 0) / 1.6e-19, 1);
  });

  it('give a positive work function and a threshold below the light frequency', () => {
    for (const seed of SEEDS) {
      const steps = workFunctionProblem(seeded(seed)).steps;
      expect(steps[2]?.answer).toBeGreaterThan(0);
      expect((steps[3]?.answer ?? 0) * 6.63e-34).toBeLessThan(steps[0]?.answer ?? 0);
    }
  });

  it('find the textbook threshold wavelength for sodium', () => {
    // Sodium is the second metal, so a random value in its slot picks it.
    const steps = thresholdProblem(() => 0.15).steps;
    expect(steps[2]?.answer).toBeCloseTo(545, -1);
  });

  it('write every number in the working as valid maths', () => {
    for (const make of [kineticEnergyProblem, workFunctionProblem, thresholdProblem]) {
      for (const step of make(seeded(3)).steps) expect(step.working.split('$').length % 2).toBe(1);
    }
  });
});
