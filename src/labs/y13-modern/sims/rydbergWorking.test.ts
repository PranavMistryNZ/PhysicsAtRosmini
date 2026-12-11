import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { IONISED, LEVELS } from './hydrogen';
import { rydbergWorking } from './rydbergWorking';

const MATHS = /\$([^$]+)\$/g;

describe('rydbergWorking', () => {
  it('works the 6 to 2 Balmer line through to its wavelength, energy and frequency', () => {
    expect(rydbergWorking({ from: 6, to: 2 })).toEqual({
      title: '$n = 6 \\to 2$, photon emitted',
      lines: [
        '$\\dfrac{1}{\\lambda} = R\\left(\\dfrac{1}{2^{2}} - \\dfrac{1}{6^{2}}\\right)$',
        '$\\hphantom{\\dfrac{1}{\\lambda}} = 1.097 \\times 10^{7}(0.2500 - 0.0278)$',
        '$\\hphantom{\\dfrac{1}{\\lambda}} = 2.44 \\times 10^{6}\\,\\mathrm{m^{-1}}$',
        '$\\lambda = \\dfrac{1}{2.44 \\times 10^{6}} = 4.10 \\times 10^{-7}\\,\\mathrm{m}$ (410 nm)',
        '$E = \\dfrac{hc}{\\lambda} = 4.85 \\times 10^{-19}\\,\\mathrm{J}$ (3.03 eV)',
        '$f = \\dfrac{c}{\\lambda} = 7.31 \\times 10^{14}\\,\\mathrm{Hz}$',
      ],
    });
  });

  it('puts the lower level first and uses zero for ionisation, whichever way the jump goes', () => {
    const { title, lines } = rydbergWorking({ from: 1, to: IONISED });

    expect(title).toBe('$n = 1 \\to \\infty$, photon absorbed');
    expect(lines[0]).toContain('\\dfrac{1}{1^{2}} - \\dfrac{1}{\\infty^{2}}');
    expect(lines[1]).toContain('(1.0000 - 0)');
  });

  it('writes maths KaTeX can typeset for every jump', () => {
    const jumps = LEVELS.flatMap((from) => LEVELS.filter((to) => to !== from).map((to) => ({ from, to })));
    const maths = jumps.flatMap((jump) => {
      const { title, lines } = rydbergWorking(jump);
      return [title, ...lines].flatMap((text) => [...text.matchAll(MATHS)].map((match) => match[1] ?? ''));
    });

    maths.forEach((tex) => expect(() => katex.renderToString(tex, { throwOnError: true })).not.toThrow());
  });
});
