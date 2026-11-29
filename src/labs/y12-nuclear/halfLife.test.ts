import { describe, expect, it } from 'vitest';
import { countAlive, decayChance, decayStep, halfLifeWorking } from './halfLife';

describe('half-life lab', () => {
  it('gives each nucleus a one in two chance of decaying over one half-life', () => {
    expect(decayChance(5, 5)).toBeCloseTo(0.5, 10);
  });

  it('decays about half of a large sample in one half-life', () => {
    const alive = Array.from({ length: 20000 }, () => true);
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    decayStep(alive, 4, 4, random);

    expect(countAlive(alive) / alive.length).toBeCloseTo(0.5, 1);
  });

  it('never brings back a decayed nucleus', () => {
    const alive = [false, false, false];

    decayStep(alive, 4, 1, () => 1);

    expect(countAlive(alive)).toBe(0);
  });
});

describe('half-life calculator', () => {
  it('shows the halving chain and the fraction for a whole number of half-lives', () => {
    expect(halfLifeWorking('400', '8', '24')).toEqual([
      'Number of half-lives: $n = \\frac{t}{t_{1/2}} = \\frac{24}{8} = 3$',
      'Left: $N = N_{0}\\left(\\tfrac{1}{2}\\right)^{n} = 400 \\times \\left(\\tfrac{1}{2}\\right)^{3} = 50$',
      'Step by step: 400 → 200 → 100 → 50',
      'Fraction left: 1/8 · decayed: $350$',
    ]);
  });

  it('gives the decimal share and no chain for a part half-life', () => {
    expect(halfLifeWorking('100', '10', '5').at(-1)).toBe('Fraction left: 0.707 · decayed: $29.3$');
  });

  it('asks for numbers when an input is missing or not positive', () => {
    expect([halfLifeWorking('', '8', '24'), halfLifeWorking('400', '0', '24')]).toEqual([
      ['Enter a starting amount, a half-life and a time.'],
      ['Enter a starting amount, a half-life and a time.'],
    ]);
  });
});
