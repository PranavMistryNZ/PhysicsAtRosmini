import { describe, expect, it } from 'vitest';
import { CalcError, evaluate, formatResult } from './evaluate';

describe('evaluate', () => {
  it('applies operator precedence: powers before product before sum', () => {
    expect(evaluate(['1', '+', '2', '×', '3', '^(' , '2', ')'], 'deg', 0)).toBe(19);
    expect(evaluate(['2', '^(' , '3', ')', '^(' , '2', ')'], 'deg', 0)).toBe(512);
    expect(evaluate(['2', '×', '3', '²'], 'deg', 0)).toBe(18);
  });

  it('handles implicit multiplication between adjacent values', () => {
    expect(evaluate(['2', 'π'], 'deg', 0)).toBeCloseTo(2 * Math.PI);
    expect(evaluate(['3', '(', '4', ')'], 'deg', 0)).toBe(12);
    expect(evaluate(['2', 'sin(', '3', '0', ')'], 'deg', 0)).toBeCloseTo(1);
    expect(evaluate(['(', '2', '+', '1', ')', '(', '4', ')'], 'deg', 0)).toBe(12);
    expect(evaluate(['2', 'e'], 'deg', 0)).toBeCloseTo(2 * Math.E);
  });

  it('treats scientific notation E as a single number in 1÷2ᴇ5', () => {
    expect(evaluate(['1', '÷', '2', 'ᴇ', '5'], 'deg', 0)).toBeCloseTo(5e-6);
    expect(evaluate(['3', '.', '2', 'ᴇ', '−', '5'], 'deg', 0)).toBeCloseTo(3.2e-5);
  });

  it('distinguishes deg and rad for trig and snaps values near zero', () => {
    expect(evaluate(['sin(', '3', '0', ')'], 'deg', 0)).toBeCloseTo(0.5);
    expect(evaluate(['sin(', '3', '0', ')'], 'rad', 0)).toBeCloseTo(Math.sin(30));
    expect(evaluate(['sin(', '1', '8', '0', ')'], 'deg', 0)).toBe(0);
    expect(evaluate(['cos(', '9', '0', ')'], 'deg', 0)).toBe(0);
  });

  it('returns degrees for inverse trig in deg mode and radians in rad mode', () => {
    expect(evaluate(['sin⁻¹(', '0', '.', '5', ')'], 'deg', 0)).toBeCloseTo(30);
    expect(evaluate(['cos⁻¹(', '0', ')'], 'deg', 0)).toBeCloseTo(90);
    expect(evaluate(['tan⁻¹(', '1', ')'], 'deg', 0)).toBeCloseTo(45);
    expect(evaluate(['sin⁻¹(', '1', ')'], 'rad', 0)).toBeCloseTo(Math.PI / 2);
  });

  it('auto-closes missing closing brackets at the end', () => {
    expect(evaluate(['sin(', '3', '0'], 'deg', 0)).toBeCloseTo(0.5);
    expect(evaluate(['2', '×', '(', '3', '+', '4'], 'deg', 0)).toBe(14);
    expect(evaluate(['2', '^(' , '3'], 'deg', 0)).toBe(8);
  });

  it('treats negative sign as lower precedence than power and distinct from subtract', () => {
    expect(evaluate(['−', '3', '²'], 'deg', 0)).toBe(-9);
    expect(evaluate(['(', '−', '3', ')', '²'], 'deg', 0)).toBe(9);
    expect(evaluate(['5', '-', '3'], 'deg', 0)).toBe(2);
    expect(evaluate(['5', '-', '−', '3'], 'deg', 0)).toBe(8);
    expect(() => evaluate(['5', '−', '3'], 'deg', 0)).toThrow(new CalcError('Syntax ERROR'));
  });

  it('substitutes Ans with the previous answer', () => {
    expect(evaluate(['Ans', '+', '2'], 'deg', 5)).toBe(7);
    expect(evaluate(['2', 'Ans'], 'deg', 5)).toBe(10);
  });

  it.each([
    ['divide by zero', ['1', '÷', '0']],
    ['sqrt of negative', ['√(', '−', '1', ')']],
    ['log of zero', ['log(', '0', ')']],
    ['ln of negative', ['ln(', '−', '2', ')']],
    ['asin out of domain', ['sin⁻¹(', '2', ')']],
    ['acos out of domain', ['cos⁻¹(', '−', '2', ')']],
    ['tan of 90 deg', ['tan(', '9', '0', ')']],
    ['overflow to infinity', ['1', '0', '^(' , '5', '0', '0', ')']],
  ])('throws Math ERROR for %s', (_name, tokens) => {
    expect(() => evaluate(tokens, 'deg', 0)).toThrowError(new CalcError('Math ERROR'));
  });

  it.each([
    ['empty input', []],
    ['trailing operator', ['1', '+']],
    ['stray closing bracket', ['2', ')']],
    ['empty bracket', ['(', ')']],
    ['E not following a number', ['π', 'ᴇ', '5']],
    ['E missing exponent digits', ['2', 'ᴇ']],
    ['double decimal point', ['1', '.', '2', '.', '3']],
  ])('throws Syntax ERROR for %s', (_name, tokens) => {
    expect(() => evaluate(tokens, 'deg', 0)).toThrowError(new CalcError('Syntax ERROR'));
  });
});

describe('formatResult', () => {
  it('trims trailing zeros and rounds to 10 significant figures', () => {
    expect(formatResult(0)).toBe('0');
    expect(formatResult(-0)).toBe('0');
    expect(formatResult(1 / 3)).toBe('0.3333333333');
    expect(formatResult(2.5)).toBe('2.5');
    expect(formatResult(0.01)).toBe('0.01');
    expect(formatResult(9999999999)).toBe('9999999999');
  });

  it('uses scientific notation below 0.01 and at or above 1e10', () => {
    expect(formatResult(0.009999)).toBe('9.999×10^-3');
    expect(formatResult(0.000032)).toBe('3.2×10^-5');
    expect(formatResult(-0.000032)).toBe('-3.2×10^-5');
    expect(formatResult(1e10)).toBe('1×10^10');
    expect(formatResult(1.23e12)).toBe('1.23×10^12');
    expect(formatResult(0.0099999999999)).toBe('0.01');
  });
});
