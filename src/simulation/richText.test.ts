import { describe, expect, it } from 'vitest';
import { tokenize } from './richText';

describe('tokenize', () => {
  it.for<[string, string]>([
    ['10⁷', '7'],
    ['10⁸', '8'],
    ['10¹⁴', '14'],
    ['10⁻³⁴', '−34'],
  ])('raises every digit of a powers-of-ten exponent, not only 0 to 3 (%s)', ([text, exponent]) => {
    expect(tokenize(text).find((token) => token.position === 'sup')?.text).toBe(exponent);
  });

  it('raises a braced power of letters, as in e^{iθ}, in the maths font', () => {
    expect(tokenize('e^{iθ} = 1')).toEqual([
      { text: 'e', font: 'math' },
      { text: 'iθ', font: 'math', position: 'sup' },
      { text: ' ', font: 'main' },
      { text: '=', font: 'main' },
      { text: ' ', font: 'main' },
      { text: '1', font: 'main' },
    ]);
  });
});
