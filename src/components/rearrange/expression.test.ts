import { describe, expect, it } from 'vitest';
import { ExpressionError } from './ExpressionError';
import { evaluate, parseExpression, usesVariable } from './expression';

const VARIABLES = ['v_f', 'v_i', 'a', 'd', 't', 'Δt', 'ΔE_p', 'θ_1', 'λ_2', 'n_1'];
const VALUES = { v_f: 7, v_i: 3, a: 2, d: 5, t: 4, Δt: 0.5, ΔE_p: 11, θ_1: 30, λ_2: 6, n_1: 1.5 };

const valueOf = (text: string) => evaluate(parseExpression(text, VARIABLES), VALUES);

const messageFor = (text: string) => {
  try {
    parseExpression(text, VARIABLES);
  } catch (error) {
    if (error instanceof ExpressionError) return error.message;
    throw error;
  }

  throw new Error(`"${text}" was read without an error`);
};

describe('parseExpression', () => {
  it.each([
    ['2ad', 20],
    ['2 a d', 20],
    ['a t^2', 32],
    ['2(d - a)', 6],
    ['(d + a)(d - a)', 21],
    ['v_f t/2', 14],
    ['1/2 a t', 4],
  ])('reads implied multiplication in %s', (text, expected) => {
    expect(valueOf(text)).toBe(expected);
  });

  it.each([
    ['d - a - t', -1],
    ['d - a + t', 7],
    ['2 + 3*4', 14],
    ['d/a/t', 0.625],
    ['2^3^2', 512],
    ['a^2 d', 20],
    ['d + a t^2', 37],
  ])('follows precedence and associativity in %s', (text, expected) => {
    expect(valueOf(text)).toBe(expected);
  });

  it.each([
    ['-a', -2],
    ['--a', 2],
    ['+a', 2],
    ['-a^2', -4],
    ['a^-1', 0.5],
    ['d - -a', 7],
  ])('reads the sign in %s', (text, expected) => {
    expect(valueOf(text)).toBe(expected);
  });

  it.each([
    ['vf', 7],
    ['v_f', 7],
    ['vi + vf', 10],
    ['Dt', 0.5],
    ['Δt', 0.5],
    ['delta t', 0.5],
    ['DEp', 11],
    ['ΔEp', 11],
    ['DE_p', 11],
    ['theta_1', 30],
    ['θ1', 30],
    ['lambda_2', 6],
  ])('accepts the spelling %s for a variable', (text, expected) => {
    expect(valueOf(text)).toBe(expected);
  });

  it.each([
    ['×', '2×a', 4],
    ['·', '2·a', 4],
    ['÷', 'd÷a', 2.5],
    ['−', 'd−a', 3],
    ['en dash', 'd–a', 3],
    ['²', 'a²', 4],
    ['√', '√d', Math.sqrt(5)],
    ['π', 'π', Math.PI],
    ['pi', '2pi', 2 * Math.PI],
  ])('reads the symbol %s', (_symbol, text, expected) => {
    expect(valueOf(text)).toBeCloseTo(expected, 12);
  });

  it.each([
    ['sin(θ_1)', 0.5],
    ['sin θ_1', 0.5],
    ['cos(60)', 0.5],
    ['tan(45)', 1],
    ['asin(0.5)', 30],
    ['arcsin(0.5)', 30],
    ['sin⁻¹(0.5)', 30],
    ['sqrt(d - 1)', 2],
    ['sqrt(16)', 4],
  ])('works in degrees for %s', (text, expected) => {
    expect(valueOf(text)).toBeCloseTo(expected, 12);
  });

  it('reads decimals', () => {
    expect(valueOf('.5 d + 0.25 + 2.')).toBeCloseTo(4.75, 12);
  });

  it.each([
    ['1.2.3', '"1.2.3" is not a number.'],
    ['.', '"." is not a number.'],
    ['2..5', '"2..5" is not a number.'],
    ['', 'Type an expression first.'],
    ['   ', 'Type an expression first.'],
    ['3 x', `I don't recognise "x". Use the keypad for symbols.`],
    ['v_z', `I don't recognise "v". Use the keypad for symbols.`],
    ['(a + d', "A bracket isn't closed."],
    ['sin(a', "A bracket isn't closed."],
    ['a)', "There's an extra closing bracket."],
    ['a d )', "There's an extra closing bracket."],
    ['a +', 'Your expression stops too early.'],
    ['a +* d', '"*" is in the wrong place.'],
    ['*a', '"*" is in the wrong place.'],
    ['()', '")" is in the wrong place.'],
    ['a ^', 'Your expression stops too early.'],
    ['a = d', `I don't recognise "=". Use the keypad for symbols.`],
  ])('explains %j to the student', (text, message) => {
    expect(messageFor(text)).toBe(message);
  });

  it('explains an unknown subscript with the characters around the underscore', () => {
    expect(messageFor('_zz')).toBe(`I don't recognise "_zz". Use the keypad for symbols.`);
  });
});

describe('evaluate', () => {
  it('gives infinity when dividing by zero and NaN for the root of a negative', () => {
    expect(valueOf('a/0')).toBe(Infinity);
    expect(valueOf('sqrt(-d)')).toBeNaN();
  });
});

describe('usesVariable', () => {
  const uses = (text: string, variable: string) => usesVariable(parseExpression(text, VARIABLES), variable);

  it('finds a variable anywhere in the expression', () => {
    expect(uses('sqrt(2 (d - a t))^2/-v_f', 'a')).toBe(true);
    expect(uses('sin(θ_1)', 'θ_1')).toBe(true);
    expect(uses('d + 1', 'a')).toBe(false);
    expect(uses('2π', 'a')).toBe(false);
  });
});
