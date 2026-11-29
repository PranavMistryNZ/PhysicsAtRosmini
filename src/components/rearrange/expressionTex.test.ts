import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { equationTex, variableTex } from './expressionTex';

const VARIABLES = ['v_f', 'v_i', 'a', 'd', 't', 'Δt', 'ΔE_p', 'θ_1', 'R_T', 'F', 'm', 'f', 'λ', 'k', 'x'];

describe('variableTex', () => {
  it.each([
    ['a', 'a'],
    ['v_f', 'v_{f}'],
    ['R_T', 'R_{T}'],
    ['a_c', 'a_{c}'],
    ['ΔE_p', '\\Delta E_{p}'],
    ['Δt', '\\Delta t'],
    ['θ_1', '\\theta_{1}'],
    ['λ', '\\lambda'],
    ['x_net', 'x_{\\mathrm{net}}'],
  ])('typesets %s', (variable, tex) => {
    expect(variableTex(variable)).toBe(tex);
  });
});

describe('equationTex', () => {
  it.each([
    ['v_f = v_i + a t', 'v_{f} = v_{i} + a t'],
    ['a = 2d/t^2', 'a = \\frac{2 d}{{t}^{2}}'],
    ['t = (v_f - v_i)/a', 't = \\frac{v_{f} - v_{i}}{a}'],
    ['d = v_i t + (1/2) a t^2', 'd = v_{i} t + \\frac{1}{2} a {t}^{2}'],
    ['F = sqrt(2k/m)', 'F = \\sqrt{\\frac{2 k}{m}}'],
    ['θ_1 = asin(a/d)', '\\theta_{1} = \\sin^{-1}\\left(\\frac{a}{d}\\right)'],
    ['a*sin(θ_1)', 'a\\,\\sin \\theta_{1}'],
    ['2(d - a)', '2 \\left(d - a\\right)'],
    ['(d - a) 2', '\\left(d - a\\right) \\times 2'],
    ['-(a + d)', '-\\left(a + d\\right)'],
    ['(a + d)^2', '{\\left(a + d\\right)}^{2}'],
    ['2π', '2 \\times \\pi'],
    ['k x', 'k x'],
    ['1.50 d', '1.5 d'],
    ['v_f*-t', 'v_{f} \\left(-t\\right)'],
    ['a/d*-t', '\\frac{a}{d} \\left(-t\\right)'],
    ['a*-d*t', 'a \\left(-d\\right) t'],
    ['a/-d', '\\frac{a}{-d}'],
  ])('typesets %j', (text, tex) => {
    expect(equationTex(text, VARIABLES)).toBe(tex);
  });

  it('gives TeX that KaTeX renders for typed text with every symbol and bracket', () => {
    const tex = equationTex('Δt = -sqrt(2(ΔEp - m)^2/(k x))/cos(θ_1) + sin⁻¹(a)/π', VARIABLES);

    expect(() => katex.renderToString(tex, { throwOnError: true })).not.toThrow();
  });

  it('lets an unreadable side reach the caller as the parser error', () => {
    expect(() => equationTex('a = ', VARIABLES)).toThrow('Type an expression first.');
  });
});
