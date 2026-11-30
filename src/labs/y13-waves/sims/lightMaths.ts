const SPEED_OF_LIGHT = 299792458;
const HZ_PER_THZ = 1e12;
const METRES_PER_NM = 1e-9;

export const frequencyTHz = (nm: number) => SPEED_OF_LIGHT / (nm * METRES_PER_NM) / HZ_PER_THZ;

/** Upper wavelength limit in nm of each colour name. */
const COLOUR_LIMITS: readonly (readonly [limit: number, name: string])[] = [
  [450, 'violet'],
  [495, 'blue'],
  [570, 'green'],
  [590, 'yellow'],
  [620, 'orange'],
  [700, 'red'],
];

export const colourName = (nm: number) => COLOUR_LIMITS.find(([limit]) => (limit === 700 ? nm <= limit : nm < limit))?.[1] ?? 'infrared (not visible)';

/** Amplitude of the sum of two equal waves of amplitude 1 that differ in phase, in units of A. */
export const resultantAmplitude = (degrees: number) => 2 * Math.abs(Math.cos((degrees * Math.PI) / 360));

export type PhaseSummary = { readonly title: string; readonly text: string };

export const phaseSummary = (degrees: number): PhaseSummary => {
  if (degrees === 0) return { title: 'Constructive interference', text: 'At 0°, the waves are in phase. Their crests and troughs line up, so the white resultant wave has amplitude 2A, twice the amplitude of either individual wave.' };
  if (degrees === 180) return { title: 'Destructive interference', text: 'At 180°, the waves are in antiphase. A crest of one wave lines up with a trough of the other, so the white resultant is zero everywhere for equal amplitudes.' };

  return {
    title: 'Partial interference',
    text: `At ${degrees}°, the waves are partly out of phase. They still superpose to form the white resultant wave, but its amplitude is reduced. For equal-amplitude waves, the resultant amplitude is ${resultantAmplitude(degrees).toFixed(2)}A.`,
  };
};
