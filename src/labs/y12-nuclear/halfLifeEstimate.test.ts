import { describe, expect, it } from 'vitest';
import { bracketOf, checkEstimate, estimateWorking, newEstimate, remainingActivity, type EstimateQuestion } from './halfLifeEstimate';

const iodine = { name: 'Iodine-131', halfLife: 8, unit: 'days' };
const remaining: EstimateQuestion = { isotope: iodine, start: 800, time: 20, mode: 'remaining' };
const timeToFind: EstimateQuestion = { ...remaining, mode: 'time' };

describe('half-life estimator', () => {
  it('brackets 2.5 half-lives between 2 and 3 with the activity at each', () => {
    const { before, after } = bracketOf(remaining);

    expect([before, after]).toEqual([
      { halfLives: 2, time: 16, amount: 200 },
      { halfLives: 3, time: 24, amount: 100 },
    ]);
  });

  it('never asks for a whole number of half-lives', () => {
    const questions = Array.from({ length: 50 }, (_, index) => newEstimate('remaining', () => (index * 0.137) % 1));

    expect(questions.filter(({ time, isotope }) => Number.isInteger(time / isotope.halfLife))).toEqual([]);
  });

  it('keeps the bracket on the five-half-life graph for any question', () => {
    const questions = [0, 0.5, 0.999].map((random) => newEstimate('time', () => random));

    expect(questions.map((question) => bracketOf(question).after.halfLives <= 5)).toEqual([true, true, true]);
  });

  it('rejects an answer outside the two bracket values with the between-n-and-n+1 reason', () => {
    expect(checkEstimate(remaining, '250')).toEqual({
      tone: 'bad',
      text: 'The time is between 2 and 3 half-lives, so the answer must lie between 100 and 200 Bq. Yours does not.',
    });
  });

  it('says an in-range answer is not close enough when it misses the exact value', () => {
    expect(checkEstimate(remaining, '120').tone).toBe('info');
  });

  it('accepts the exact remaining activity within tolerance', () => {
    expect(checkEstimate(remaining, String(remainingActivity(remaining))).tone).toBe('ok');
  });

  it('checks the time for a given remaining activity against its bracket', () => {
    expect([checkEstimate(timeToFind, '30').tone, checkEstimate(timeToFind, '18').tone, checkEstimate(timeToFind, '20').tone]).toEqual(['bad', 'info', 'ok']);
  });

  it('asks for a number when the answer is not one', () => {
    expect(checkEstimate(remaining, 'lots').tone).toBe('bad');
  });

  it('writes the exact answer last in the working', () => {
    expect(estimateWorking(remaining).at(-1)).toContain('= 141$ Bq');
  });
});
