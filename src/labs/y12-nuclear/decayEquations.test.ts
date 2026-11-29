import { describe, expect, it } from 'vitest';
import { ISOTOPES, answerVerdict, checkGuess, daughterOf, equationTeX, isotopeLabel } from './decayEquations';

const radium = { mass: 226, protons: 88, decay: 'alpha' } as const;
const strontium = { mass: 90, protons: 38, decay: 'beta' } as const;

describe('decay equation builder', () => {
  it('loses four nucleons and two protons in alpha decay', () => {
    expect(daughterOf(radium)).toMatchObject({ mass: 222, protons: 86 });
  });

  it('keeps the mass number and gains a proton in beta decay', () => {
    expect(daughterOf(strontium)).toMatchObject({ mass: 90, protons: 39 });
  });

  it('gives every listed isotope a daughter with a known symbol', () => {
    expect(ISOTOPES.map((isotope) => equationTeX(isotope, true)).filter((tex) => tex.includes('mathrm{?}'))).toEqual([]);
  });

  it('hides the daughter until it is revealed', () => {
    expect([equationTeX(radium, false), equationTeX(radium, true)]).toEqual([
      '{}^{226}_{88}\\mathrm{Ra} \\rightarrow\\, {}^{\\,?}_{\\,?}\\mathrm{?} + {}^{4}_{2}\\mathrm{He}',
      '{}^{226}_{88}\\mathrm{Ra} \\rightarrow\\, {}^{222}_{86}\\mathrm{Rn} + {}^{4}_{2}\\mathrm{He}',
    ]);
  });

  it('labels the parent with its name, mass number and decay', () => {
    expect(isotopeLabel(strontium)).toBe('Strontium-90 (beta emitter)');
  });

  it('accepts a right answer whatever the case of the symbol', () => {
    expect(checkGuess(radium, { mass: '222', protons: '86', symbol: ' rn ' })).toEqual({
      tone: 'ok',
      text: 'Correct: radon-222. Top: 226 = 222 + 4. Bottom: 88 = 86 + 2.',
    });
  });

  it('points at A first, then Z, then the symbol', () => {
    expect([
      checkGuess(strontium, { mass: '86', protons: '39', symbol: 'Y' }).text,
      checkGuess(strontium, { mass: '90', protons: '37', symbol: 'Y' }).text,
      checkGuess(strontium, { mass: '90', protons: '39', symbol: 'Zr' }).text,
    ]).toEqual([
      "Check A: in beta decay the number of nucleons doesn't change.",
      'Check Z: a neutron becomes a proton, so Z goes up by 1.',
      'A and Z are right. The element with Z = 39 has the symbol Y…: check the periodic table.',
    ]);
  });

  it('states the daughter when the answer is shown', () => {
    expect(answerVerdict(radium).text).toBe('The daughter is radon-222: A = 222, Z = 86, symbol Rn.');
  });
});
