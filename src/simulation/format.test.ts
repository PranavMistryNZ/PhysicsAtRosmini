import { describe, expect, it } from 'vitest';
import { eng, fmt, nice, superscript } from './format';

describe('superscript', () => {
  it('turns digits and a minus sign into superscripts', () => {
    expect(superscript(-12)).toBe('⁻¹²');
  });
});

describe('nice', () => {
  it.each([
    [0.9, 1],
    [1.3, 2],
    [2.2, 2.5],
    [3, 5],
    [7, 10],
    [130, 200],
  ])('rounds %s up to %s', (value, expected) => {
    expect(nice(value)).toBeCloseTo(expected);
  });

  it('gives 1 for zero, negative and not-a-number', () => {
    expect([nice(0), nice(-4), nice(Number.NaN)]).toEqual([1, 1, 1]);
  });
});

describe('fmt', () => {
  it.each([
    [0, '0'],
    [3.14159, '3.14'],
    [12.3456, '12.3'],
    [20000, '2.00×10⁴'],
    [0.0001234, '1.23×10⁻⁴'],
    [Number.POSITIVE_INFINITY, '—'],
    [Number.NaN, '—'],
  ])('formats %s as %s', (value, expected) => {
    expect(fmt(value)).toBe(expected);
  });
});

describe('eng', () => {
  it.each([
    [4700, 'Ω', '4.7 kΩ'],
    [0.0022, 'A', '2.2 mA'],
    [999.96, 'm', '1 km'],
    [0, 'V', '0 V'],
    [3e-12, 'F', '3 pF'],
  ])('writes %s %s as %s', (value, unit, expected) => {
    expect(eng(value, unit)).toBe(expected);
  });
});
