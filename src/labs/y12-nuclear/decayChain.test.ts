import { describe, expect, it } from 'vitest';
import { DEFAULT_CHAIN, checkCount, chainNuclei, finalNucleus, newChain, newCount } from './decayChain';

describe('decay chains', () => {
  it('follows alpha, beta, beta, alpha from uranium-238 to thorium-230', () => {
    expect(chainNuclei(DEFAULT_CHAIN)).toEqual([
      { mass: 234, protons: 90 },
      { mass: 234, protons: 91 },
      { mass: 234, protons: 92 },
      { mass: 230, protons: 90 },
    ]);
  });

  it('finds the final nucleus from the numbers of alphas and betas whatever their order', () => {
    expect(finalNucleus({ start: { mass: 226, protons: 88 }, alphas: 3, betas: 2 })).toEqual({ mass: 214, protons: 84 });
  });

  it('points at A before Z before the symbol when a final nucleus is wrong', () => {
    const question = { start: { mass: 226, protons: 88 }, alphas: 3, betas: 2 };

    expect([
      checkCount(question, { mass: '218', protons: '84', symbol: 'Po' }).text,
      checkCount(question, { mass: '214', protons: '86', symbol: 'Po' }).text,
      checkCount(question, { mass: '214', protons: '84', symbol: 'Pb' }).text,
    ]).toEqual([
      'Check A: only alpha decay changes A, by 4 for each of the 3 alphas. Beta decay leaves A alone.',
      'Check Z: each of the 3 alphas lowers Z by 2 and each of the 2 betas raises Z by 1.',
      'A and Z are right. The element with Z = 84 has the symbol P…: check the periodic table.',
    ]);
  });

  it('accepts the right final nucleus and shows the working', () => {
    const question = { start: { mass: 226, protons: 88 }, alphas: 3, betas: 2 };

    expect(checkCount(question, { mass: '214', protons: '84', symbol: ' po ' })).toEqual({
      tone: 'ok',
      text: 'Correct: Po-214. A: 226 - 4 x 3 = 214. Z: 88 - 2 x 3 + 2 = 84.',
    });
  });

  it('makes random questions of the right size from the random source', () => {
    expect(newChain(() => 0)).toEqual({ start: { mass: 238, protons: 92 }, steps: ['alpha', 'alpha', 'alpha', 'alpha'] });
    expect(newCount(() => 0.99)).toMatchObject({ alphas: 4, betas: 3 });
  });
});
