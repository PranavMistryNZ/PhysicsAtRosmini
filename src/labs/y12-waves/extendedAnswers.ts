export type ExtendedAnswerId = 'spk' | 'lgt';

export type ExtendedAnswerData = {
  /** Marking points, which may hold $...$ maths. */
  readonly points: readonly string[];
  readonly model: string;
};

export const EXTENDED_ANSWERS: Readonly<Record<ExtendedAnswerId, ExtendedAnswerData>> = {
  spk: {
    points: [
      'The speakers are coherent (same signal generator, same frequency, in phase)',
      '$\\lambda = \\frac{v}{f} = \\frac{340}{425} = 0.80\\,\\mathrm{m}$',
      'Path difference = 5.6 − 5.2 = 0.40 m = ½λ',
      'So the waves arrive in antiphase: compression meets rarefaction',
      'They superpose destructively and (almost) cancel',
      'Small amplitude, so the sound at Q is quiet',
    ],
    model:
      'The speakers are connected to the same signal generator, so they are coherent: same frequency and in phase. The wavelength is $\\lambda = \\frac{340}{425} = 0.80\\,\\mathrm{m}$. The path difference to Q is 5.6 − 5.2 = 0.40 m, which is half a wavelength. So the sound waves arrive at Q in antiphase: a compression from one speaker arrives with a rarefaction from the other. They superpose destructively and cancel, so the resultant amplitude is small and the sound at Q is quiet.',
  },
  lgt: {
    points: [
      'The slits are coherent sources because one laser lights both',
      'The light diffracts at each slit, so the waves overlap',
      '795 ÷ 530 = 1.5, so the path difference at X is 1½λ',
      'At X the waves arrive in antiphase, crest meets trough, destructive: dark',
      'At the centre the distances are equal: path difference 0',
      'At the centre the waves arrive in phase, constructive: bright',
    ],
    model:
      'One laser lights both slits, so the slits are coherent sources: same frequency and in phase. Each slit diffracts the light, so the two waves spread out and overlap on the screen. At X the path difference is $\\frac{795}{530} = 1.5$ wavelengths, so the waves arrive in antiphase: a crest from one slit meets a trough from the other. They superpose destructively and cancel, so X is dark. The centre is the same distance from both slits, so the path difference is zero. The waves arrive in phase, superpose constructively and give a large amplitude, so the centre is bright.',
  },
};

/** The line under the marking points. */
export const markScoreText = (ticked: number, total: number) => `${ticked} of ${total} marking points ticked${ticked === total ? ' · a complete Excellence answer' : ''}`;
