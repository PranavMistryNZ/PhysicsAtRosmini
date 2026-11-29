import katex from 'katex';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { checkAnswer } from './checkAnswer';
import { evaluate, parseExpression } from './expression';
import { equationTex } from './expressionTex';
import { rearrangeFormulas, variablesOf, type RearrangeFormula } from './formulas';

/** A correct answer for every variable that is not the formula's own target, for the extra challenge. */
const EXTRA_ANSWERS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  lens: { f: '1/(1/d_i + 1/d_o)', d_i: '1/(1/f - 1/d_o)' },
  mag: { h_o: 'h_i d_o/d_i', d_i: 'h_i d_o/h_o', h_i: 'd_i h_o/d_o' },
  newton: { s_i: 'f^2/s_o', f: 'sqrt(s_i s_o)' },
  nratio: { n_1: 'n_2 v_2/v_1', n_2: 'n_1 v_1/v_2', v_1: 'n_2 v_2/n_1' },
  lratio: { n_1: 'n_2 λ_2/λ_1', λ_1: 'n_2 λ_2/n_1', λ_2: 'n_1 λ_1/n_2' },
  wave: { λ: 'v/f', v: 'f λ' },
  freq: { f: '1/T' },
  vel1: { t: 'd/v', v: 'd/t' },
  snell: { n_1: 'n_2 sin(θ_2)/sin(θ_1)', n_2: 'n_1 sin(θ_1)/sin(θ_2)', θ_1: 'asin(n_2 sin(θ_2)/n_1)' },
  efield: { d: 'V/E', E: 'V/d' },
  eforce: { q: 'F/E', F: 'E q' },
  epe: { E: 'ΔE/(q d)', d: 'ΔE/(E q)', ΔE: 'E q d' },
  current: { t: 'q/I', I: 'q/t' },
  voltage: { ΔE: 'V q', V: 'ΔE/q' },
  ohm: { I: 'V/R', V: 'I R' },
  pow1: { V: 'P/I', P: 'I V' },
  pow2: { t: 'ΔE/P', P: 'ΔE/t' },
  bil: { B: 'F/(I L)', L: 'F/(B I)', F: 'B I L' },
  bqv: { q: 'F/(B v)', v: 'F/(B q)', F: 'B q v' },
  bvl: { B: 'V/(v L)', L: 'V/(B v)', V: 'B v L' },
  rser: { R_2: 'R_T - R_1', R_T: 'R_1 + R_2' },
  rpar: { R_2: '1/(1/R_T - 1/R_1)', R_T: '1/(1/R_1 + 1/R_2)' },
  vel: { Δt: 'Δd/v', v: 'Δd/Δt' },
  acc: { Δv: 'a Δt', a: 'Δv/Δt' },
  vfin: { v_i: 'v_f - a t', a: '(v_f - v_i)/t', v_f: 'v_i + a t' },
  dist: { v: '(d - (1/2) a t^2)/t', t: '(sqrt(v^2 + 2a d) - v)/a', d: 'v t + (1/2) a t^2' },
  davg: { v_i: '2d/t - v_f', t: '2d/(v_i + v_f)', d: '(v_i + v_f) t/2' },
  vsq: { a: '(v_f^2 - v_i^2)/(2d)', d: '(v_f^2 - v_i^2)/(2a)', v_f: 'sqrt(v_i^2 + 2a d)' },
  acirc: { r: 'v^2/a_c', a_c: 'v^2/r' },
  fma: { m: 'F/a', F: 'm a' },
  fcirc: { m: 'F r/v^2', r: 'm v^2/F', F: 'm v^2/r' },
  spring: { x: '-F/k', F: '-k x' },
  mom: { v: 'p/m', p: 'm v' },
  imp: { Δt: 'Δp/F', Δp: 'F Δt' },
  espring: { k: '2E/x^2', E: '(1/2) k x^2' },
  ek: { m: '2E/v^2', E: '(1/2) m v^2' },
  ep: { m: 'ΔE_p/(g Δh)', g: 'ΔE_p/(m Δh)', ΔE_p: 'm g Δh' },
  work: { F: 'W/d', W: 'F d' },
  power: { t: 'W/P', P: 'W/t' },
};

/** A fixed stream of numbers in [0, 1), so a run is the same every time. */
const seedRandom = () => {
  let state = 12345;
  vi.spyOn(Math, 'random').mockImplementation(() => {
    state = (state * 1664525 + 1013904223) % 4294967296;

    return state / 4294967296;
  });
};

const SAMPLES_PER_FORMULA = 25;

const relativeError = (a: number, b: number) => Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b), Number.MIN_VALUE);

const ids = rearrangeFormulas.map(({ id }) => id);

beforeEach(seedRandom);

describe('rearrangeFormulas', () => {
  it('lists the 39 formulas of the sheet with a unique id each', () => {
    expect(rearrangeFormulas).toHaveLength(39);
    expect(new Set(ids).size).toBe(39);
  });

  it('puts the standards in sheet order: waves, electricity, mechanics', () => {
    const order = [...new Set(rearrangeFormulas.map(({ standard }) => standard))];

    expect(order).toEqual(['91170', '91173', '91171']);
  });

  it('has an extra challenge answer for every variable of every formula', () => {
    expect(Object.keys(EXTRA_ANSWERS)).toEqual(ids);

    for (const formula of rearrangeFormulas) {
      const others = variablesOf(formula).filter((variable) => variable !== formula.target);

      expect(Object.keys(EXTRA_ANSWERS[formula.id] ?? {}).toSorted(), formula.id).toEqual(others.toSorted());
    }
  });
});

describe.each(rearrangeFormulas)('formula $id', (formula: RearrangeFormula) => {
  const variables = variablesOf(formula);

  it('has an equation whose two sides agree at the generated values', () => {
    const [left = '', right = ''] = formula.equation.split('=');
    const leftSide = parseExpression(left, variables);
    const rightSide = parseExpression(right, variables);

    for (let sample = 0; sample < SAMPLES_PER_FORMULA; sample++) {
      const values = formula.generateValues();

      expect(relativeError(evaluate(leftSide, values), evaluate(rightSide, values)), JSON.stringify(values)).toBeLessThan(1e-9);
    }
  });

  it('accepts its answer for its target', () => {
    expect(checkAnswer(formula, formula.target, formula.answer).kind).toBe('correct');
  });

  it('accepts a correct answer for every other variable as an extra challenge', () => {
    for (const [variable, answer] of Object.entries(EXTRA_ANSWERS[formula.id] ?? {})) {
      expect(checkAnswer(formula, variable, answer), `${formula.id}: ${variable} = ${answer}`).toMatchObject({ kind: 'correct' });
    }
  });

  it('rejects each of its traps with the trap own message', () => {
    for (const { expression, message } of formula.traps ?? []) {
      expect(checkAnswer(formula, formula.target, expression), expression).toEqual({ kind: 'incorrect', message });
    }
  });

  it('typesets its equation as TeX that KaTeX renders', () => {
    const tex = equationTex(formula.equation, variables);

    expect(() => katex.renderToString(tex, { throwOnError: true })).not.toThrow();
  });

  it('typesets its answer and every trap as TeX that KaTeX renders', () => {
    for (const text of [formula.answer, ...(formula.traps ?? []).map(({ expression }) => expression)]) {
      expect(() => katex.renderToString(equationTex(text, variables), { throwOnError: true }), text).not.toThrow();
    }
  });
});
