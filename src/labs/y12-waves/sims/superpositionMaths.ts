export const WAVE_SHIFT_PRESETS = [0, 90, 180, 360] as const;

const IN_PHASE_MARGIN_DEG = 10;
const FULL_TURN_DEG = 360;
const QUARTER_LABELS = new Map<number, string>([
  [0, '0'],
  [90, '¼'],
  [180, '½'],
  [270, '¾'],
  [360, '1'],
]);

/** Amplitude of two equal waves, in units of one wave's amplitude, with wave 2 shifted by the given degrees. */
export const resultantAmplitude = (shiftDeg: number) => 2 * Math.abs(Math.cos((shiftDeg * Math.PI) / FULL_TURN_DEG));

/** The shift as a path difference, in wavelengths. */
export const shiftInWavelengths = (shiftDeg: number) => shiftDeg / FULL_TURN_DEG;

export const wavelengthLabel = (shiftDeg: number) => QUARTER_LABELS.get(shiftDeg);

export type Verdict = { readonly severity: 'success' | 'error' | 'info'; readonly text: string };

export const superpositionVerdict = (shiftDeg: number): Verdict => {
  const turn = shiftDeg % FULL_TURN_DEG;

  if (turn <= IN_PHASE_MARGIN_DEG || turn >= FULL_TURN_DEG - IN_PHASE_MARGIN_DEG) {
    const lead = shiftDeg === FULL_TURN_DEG ? '360° is one whole cycle, so the waves are back in phase. ' : 'In phase. ';

    return { severity: 'success', text: `${lead}Crest meets crest and trough meets trough: constructive interference. The amplitude doubles.` };
  }
  if (Math.abs(turn - 180) <= IN_PHASE_MARGIN_DEG) return { severity: 'error', text: 'Antiphase (180°). Crest meets trough: destructive interference. The waves cancel out.' };

  return { severity: 'info', text: 'Partly out of step: the resultant is between 0 and 2A.' };
};

/** Heights of wave 1, wave 2 and their sum, as multiples of one amplitude, at a position and time in cycles. */
export const superposedHeights = (cycles: number, seconds: number, shiftDeg: number, frequency = 0.4) => {
  const phase = 2 * Math.PI * (cycles - frequency * seconds);
  const first = Math.sin(phase);
  const second = Math.sin(phase - (shiftDeg * Math.PI) / 180);

  return { first, second, sum: first + second };
};
