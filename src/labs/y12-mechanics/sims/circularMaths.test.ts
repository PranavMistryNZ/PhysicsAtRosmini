import { describe, expect, it } from 'vitest';
import { circularFigures, circularNote, CONTEXTS, deriveFigures, fractionOf, orbitCalculation, startFractions, turnRate, valueOf, type Context } from './circularMaths';

describe('circular motion equations', () => {
  it('gives finite figures for every setup at its start values', () => {
    for (const context of Object.keys(CONTEXTS) as Context[]) {
      const { start } = CONTEXTS[context];
      const figures = circularFigures(start.m, start.r, start.v);

      expect(Number.isFinite(figures.force)).toBe(true);
      expect(Number.isFinite(figures.period)).toBe(true);
      expect(Number.isFinite(turnRate(context, start.r, start.v))).toBe(true);
      expect(circularNote(context, start.m, start.r, start.v).text.length).toBeGreaterThan(0);
    }
  });

  it('maps slider fractions to values and back, including the log radius', () => {
    const fractions = startFractions('sat');

    expect(valueOf('sat', 'r', fractions.r)).toBeCloseTo(6.78e6, -2);
    expect(fractionOf('string', 'm', valueOf('string', 'm', 0.3))).toBeCloseTo(0.3);
  });

  it('warns when the satellite is not at orbital speed', () => {
    expect(circularNote('sat', 500, 6.78e6, 9000).warning).not.toBeNull();
    expect(circularNote('car', 1100, 20, 30).warning).not.toBeNull();
  });

  it('works the roundabout example and waits for valid entries', () => {
    const result = orbitCalculation('25', '2.0', '4.0');

    expect(result?.force).toBeCloseTo(25 * ((2 * Math.PI * 2) / 4) ** 2 / 2);
    expect(orbitCalculation('25', '', '4')).toBeNull();
  });

  it('approaches v squared over r as the angle shrinks', () => {
    const wide = deriveFigures(60, 4, 0.8);
    const narrow = deriveFigures(2, 4, 0.8);

    expect(Math.abs(narrow.average - narrow.exact)).toBeLessThan(Math.abs(wide.average - wide.exact));
  });
});
