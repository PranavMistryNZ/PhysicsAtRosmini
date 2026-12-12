/** A plucked string against a reference tone: v = sqrt(T / mu) and f1 = v / 2L. */
export const OPEN_LENGTH = 0.65;
export const MAX_FRET = 0.15;
export const LINEAR_DENSITY = 0.0005;
export const STRING_REFERENCE = 330;
const IN_TUNE_WITHIN = 0.05;

export const waveSpeed = (tension: number, linearDensity: number) => Math.sqrt(tension / linearDensity);

export const fundamental = (speed: number, length: number) => speed / (2 * length);

export const lengthForFrequency = (speed: number, frequency: number) => speed / (2 * frequency);

export const tensionForFrequency = (frequency: number, length: number, linearDensity: number) => linearDensity * (2 * length * frequency) ** 2;

export type TuningAdvice = 'sharp' | 'flat' | 'in tune';

export const tuningAdvice = (frequency: number, reference: number): TuningAdvice => {
  if (Math.abs(frequency - reference) < IN_TUNE_WITHIN) return 'in tune';

  return frequency > reference ? 'sharp' : 'flat';
};
