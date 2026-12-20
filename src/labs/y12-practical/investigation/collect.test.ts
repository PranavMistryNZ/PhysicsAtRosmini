import { describe, expect, it } from 'vitest';
import { defaultValues, fitRun, makeRun, MAX_REPEATS, meanSI, MIN_VALUES, rangeIssue } from './collect';
import { EXPERIMENTS, experimentById } from './experiments';
import type { Run } from './types';

const trolley = experimentById('trolley');
const values = defaultValues(trolley);

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);

describe('makeRun', () => {
  it('gives the same run for the same inputs', () => {
    expect(makeRun(trolley, 5, values, 3)).toEqual(makeRun(trolley, 5, values, 3));
  });

  it('gives a different run for a different seed', () => {
    expect(makeRun(trolley, 5, values, 3)).not.toEqual(makeRun(trolley, 6, values, 3));
  });

  it.each(EXPERIMENTS.map((experiment) => [experiment.id, experiment] as const))('%s readings use the recorded places and the repeats asked for', (_id, experiment) => {
    const run = makeRun(experiment, 9, defaultValues(experiment), MAX_REPEATS);

    for (const { raw } of run.readings) {
      expect(raw).toHaveLength(MAX_REPEATS);
      expect(raw.every((value) => value === Number(value.toFixed(experiment.recorded.places)))).toBe(true);
    }
  });

  it('puts about one run in three with a systematic error and half with an outlier', () => {
    const runs = SEEDS.map((seed) => makeRun(trolley, seed, values, 1));
    const systematic = runs.filter((run) => run.hasSystematic).length;
    const outliers = runs.filter((run) => run.outlierIndex !== undefined).length;

    expect(systematic).toBeGreaterThan(SEEDS.length * 0.15);
    expect(systematic).toBeLessThan(SEEDS.length * 0.5);
    expect(outliers).toBeGreaterThan(SEEDS.length * 0.3);
    expect(outliers).toBeLessThan(SEEDS.length * 0.7);
  });

  it('puts the outlier at one IV value, off the law by at least 10 percent', () => {
    const outlierRuns = SEEDS.map((seed) => makeRun(trolley, seed, values, MAX_REPEATS)).filter((run): run is Run & { outlierIndex: number } => run.outlierIndex !== undefined && !run.hasSystematic);

    expect(outlierRuns.length).toBeGreaterThan(0);

    for (const run of outlierRuns) {
      const { iv, raw } = run.readings[run.outlierIndex]!;
      const expected = trolley.law(iv, run.constant);

      expect(Math.abs(meanSI({ iv, raw }, trolley) / expected - 1)).toBeGreaterThanOrEqual(0.1);
    }
  });
});

describe('fitRun', () => {
  it('leaves an excluded IV value out of the fit', () => {
    const run = makeRun(trolley, 5, values, 1);
    const all = fitRun(run, trolley, 'sqrt', []);
    const without = fitRun(run, trolley, 'sqrt', [values[0]!]);

    expect(without).not.toEqual(all);
  });

  it('gives no fit when fewer than two points are left', () => {
    const run = makeRun(trolley, 5, values, 1);

    expect(fitRun(run, trolley, 'sqrt', values.slice(1))).toBeUndefined();
  });
});

describe('rangeIssue', () => {
  const { validMin, validMax } = trolley.range;

  it('accepts the default values', () => {
    expect(rangeIssue(trolley, values)).toBeUndefined();
  });

  it('asks for more values when there are fewer than the minimum', () => {
    expect(rangeIssue(trolley, values.slice(0, MIN_VALUES - 1))).toContain(String(MIN_VALUES));
  });

  it('gives the reason a value below the valid limit is unreliable', () => {
    expect(rangeIssue(trolley, [validMin - 0.1, ...values.slice(1)])).toBe(trolley.range.tooLow);
  });

  it('gives the reason a value above the valid limit is unreliable', () => {
    expect(rangeIssue(trolley, [...values.slice(1), validMax + 0.1])).toBe(trolley.range.tooHigh);
  });

  it('warns that a narrow range can hide the curve', () => {
    expect(rangeIssue(trolley, [0.5, 0.55, 0.6, 0.65, 0.7])).toContain('narrow range');
  });

  it.each(EXPERIMENTS.map((experiment) => [experiment.id, experiment] as const))('%s default values are six distinct values with no issue', (_id, experiment) => {
    const defaults = defaultValues(experiment);

    expect(defaults).toHaveLength(6);
    expect(new Set(defaults).size).toBe(6);
    expect(rangeIssue(experiment, defaults)).toBeUndefined();
  });
});
