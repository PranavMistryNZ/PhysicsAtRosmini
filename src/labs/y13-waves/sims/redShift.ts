/** Wavelengths of four absorption lines in the star's rest frame (nm). */
export const REST_LINES_NM = [434, 486, 589, 656] as const;

/** The line the readout follows (nm). */
export const READOUT_LINE_NM = 656;

export const LIGHT_SPEED = 3.0e8;

/** Fastest speed the slider offers, as a fraction of the speed of light; the low-speed link below needs this to stay small. */
export const MAX_FRACTION = 0.3;

export type ShiftKind = 'red' | 'blue' | 'none';

/** Fraction of the speed of light; positive when the source moves away. Low-speed approximation. */
export const observedWavelength = (restNm: number, fraction: number) => restNm * (1 + fraction);

export const shiftKindOf = (fraction: number): ShiftKind => {
  if (fraction === 0) return 'none';

  return fraction > 0 ? 'red' : 'blue';
};

/** Frequency of light of the given wavelength, from c = f lambda. */
export const frequencyOf = (wavelengthNm: number) => LIGHT_SPEED / (wavelengthNm * 1e-9);

/** Speed as a fraction of c from a line seen at a different wavelength; positive means moving away. */
export const fractionFromShift = (restNm: number, observedNm: number) => (observedNm - restNm) / restNm;
