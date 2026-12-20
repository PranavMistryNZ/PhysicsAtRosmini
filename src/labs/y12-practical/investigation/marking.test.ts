import { describe, expect, it } from 'vitest';
import { transformById } from '../plotter';
import { defaultValues, fitRun, makeRun } from './collect';
import { experimentById } from './experiments';
import { grade, isGradientClose, MARK_ROWS, marksEarned, parseNumber, percentDifference } from './marking';
import type { InvestigationState } from './types';
import { newInvestigation } from '../storage';

const trolley = experimentById('trolley');

/** A student who did everything right on the trolley run for this seed, marking two writings against the model. */
const completeWork = (seed: number) => {
  const ivValues = defaultValues(trolley);
  const run = makeRun(trolley, seed, ivValues, 3);
  const excluded = run.outlierIndex === undefined ? [] : [ivValues[run.outlierIndex]!];
  const fit = fitRun(run, trolley, 'sqrt', excluded)!;
  const gradient = String(Number(fit.m.toPrecision(3)));

  const state: InvestigationState = {
    ...newInvestigation('trolley', seed),
    iv: trolley.iv.name,
    dv: trolley.dv.name,
    controls: trolley.controls.filter((choice) => choice.isRight).map((choice) => choice.id),
    techniques: trolley.techniques.filter((choice) => choice.isRight).map((choice) => choice.id),
    collected: true,
    excluded,
    shape: 'sqrt',
    transform: 'sqrt',
    gradient,
    gradientUnit: transformById('sqrt').gradientUnit(trolley.dv.unit, trolley.iv.unit),
    constant: String(trolley.fromGradient(Number(gradient))),
    writing: { rangeLimits: 'My range limits.', comparison: 'My comparison.' },
    selfMarked: ['rangeLimits', 'comparison'],
  };

  return { state, run };
};

describe('parseNumber', () => {
  it.each([
    ['1.8', 1.8],
    ['1.8e-3', 0.0018],
    ['1.8 x 10^-3', 0.0018],
    ['1.8×10⁻³', 0.0018],
    ['2 × 10²', 200],
    ['-4', -4],
  ])('reads %s', (text, value) => {
    expect(parseNumber(text)).toBeCloseTo(value, 10);
  });

  it.each(['', 'abc', 'x10^3'])('gives undefined for %j', (text) => {
    expect(parseNumber(text)).toBeUndefined();
  });
});

describe('closeness', () => {
  it('measures the difference as a percentage of the accepted value', () => {
    expect(percentDifference(9, 10)).toBeCloseTo(10);
    expect(percentDifference(11, 10)).toBeCloseTo(10);
  });

  it('accepts a gradient within 5 percent of the fitted gradient and no more', () => {
    const fit = { m: 2, c: 0, r2: 1 };

    expect(isGradientClose(2.09, fit)).toBe(true);
    expect(isGradientClose(1.91, fit)).toBe(true);
    expect(isGradientClose(2.2, fit)).toBe(false);
  });
});

describe('grade', () => {
  const idsOf = (...levels: string[]) => MARK_ROWS.filter((row) => levels.includes(row.level)).map((row) => row.id);

  it('has fifteen rows', () => {
    expect(MARK_ROWS).toHaveLength(15);
  });

  it('is not achieved while any Achieved row is missing', () => {
    expect(grade(new Set(idsOf('A', 'M', 'E').filter((id) => id !== 'iv')))).toBe('N');
  });

  it('is Achieved with every A row but a missing Merit row', () => {
    expect(grade(new Set(idsOf('A', 'E')))).toBe('A');
  });

  it('is Merit with A and M rows and fewer than two Excellence rows', () => {
    const firstExcellence = idsOf('E').slice(0, 1);

    expect(grade(new Set([...idsOf('A', 'M'), ...firstExcellence]))).toBe('M');
  });

  it('is Excellence with A and M rows and two Excellence rows', () => {
    expect(grade(new Set([...idsOf('A', 'M'), ...idsOf('E').slice(0, 2)]))).toBe('E');
  });
});

describe('marksEarned', () => {
  it('earns Excellence for complete correct work with two self-marked writings', () => {
    const { state, run } = completeWork(3);

    expect(grade(marksEarned(state, trolley, run))).toBe('E');
  });

  it('earns nothing for a fresh investigation', () => {
    const run = makeRun(trolley, 3, defaultValues(trolley), 3);

    expect(marksEarned(newInvestigation('trolley', 3), trolley, run).size).toBe(0);
  });

  it('does not count a writing row that was never self-marked', () => {
    const { state, run } = completeWork(3);

    expect(marksEarned({ ...state, selfMarked: [] }, trolley, run).has('rangeLimits')).toBe(false);
  });

  it('does not count a self-mark on an empty writing', () => {
    const { state, run } = completeWork(3);

    expect(marksEarned({ ...state, writing: {} }, trolley, run).has('rangeLimits')).toBe(false);
  });

  it('marks the techniques row only from self-marked techniques writing', () => {
    const { state, run } = completeWork(3);
    const withTechniques = { ...state, writing: { ...state.writing, techniques: 'text', difficulties: 'text' }, selfMarked: [...state.selfMarked, 'difficulties' as const] };

    expect(marksEarned(withTechniques, trolley, run).has('techniquesJustified')).toBe(false);
    expect(marksEarned({ ...withTechniques, selfMarked: [...withTechniques.selfMarked, 'techniques'] }, trolley, run).has('techniquesJustified')).toBe(true);
  });

  it('does not earn the comparison row without the constant entered', () => {
    const { state, run } = completeWork(3);

    expect(marksEarned({ ...state, constant: undefined }, trolley, run).has('gradientCompared')).toBe(false);
  });

  it('does not earn the controls row when a wrong control is picked', () => {
    const { state, run } = completeWork(3);
    const wrong = trolley.controls.find((choice) => !choice.isRight)!;

    expect(marksEarned({ ...state, controls: [...state.controls, wrong.id] }, trolley, run).has('controls')).toBe(false);
  });

  it('does not earn the gradient row for a gradient with the wrong unit', () => {
    const { state, run } = completeWork(3);

    expect(marksEarned({ ...state, gradientUnit: 'm s' }, trolley, run).has('gradient')).toBe(false);
  });

  it('does not earn the straight-line row when the data is not straightened', () => {
    const { state, run } = completeWork(3);

    expect(marksEarned({ ...state, transform: 'x' }, trolley, run).has('straightLine')).toBe(false);
  });
});
