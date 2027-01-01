import { describe, expect, it } from 'vitest';
import { FINDS, carbonAnswer, carbonWorking, checkCarbon } from './carbonDating';

const [bowl, charcoal, , , , tusk] = FINDS;
if (!bowl || !charcoal || !tusk) throw new Error('carbon dating test finds are missing');

describe('carbon dating', () => {
  it('dates a sample at half the living activity as one half-life old', () => {
    expect(carbonAnswer(charcoal)).toMatchObject({ fraction: 0.5, halfLives: 1, ageYears: 5730, isMeasurable: true });
  });

  it('dates a sample with a non-whole number of half-lives by the logarithm', () => {
    expect(carbonAnswer(bowl).ageYears).toBeCloseTo(2269, 0);
  });

  it('points at the fraction, then the half-lives, then the age', () => {
    const right = { fraction: '0.76', halfLives: '0.396', age: '2270' };

    expect([
      checkCarbon(bowl, { ...right, fraction: '0.24' }).text,
      checkCarbon(bowl, { ...right, halfLives: '1.3' }).text,
      checkCarbon(bowl, { ...right, age: '5730' }).text,
      checkCarbon(bowl, right).tone,
    ]).toEqual([
      'Check the fraction left: divide the sample activity by the living activity.',
      'Check the half-lives: how many times must you halve 1 to get the fraction left? Use n = log2(1 / fraction).',
      'Check the age: multiply the number of half-lives by 5730 years.',
      'ok',
    ]);
  });

  it('warns that a sample too old to measure cannot be dated', () => {
    expect([carbonAnswer(tusk).isMeasurable, carbonWorking(tusk).at(-1)?.text]).toEqual([false, expect.stringContaining('too small to measure')]);
    expect(carbonWorking(charcoal)).toHaveLength(3);
  });
});
