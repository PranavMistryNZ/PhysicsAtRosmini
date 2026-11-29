export const WAVE_SPEED = 6;
export const MIN_LENGTH_M = 0.6;
export const MAX_LENGTH_M = 2;
export const HARMONICS = [1, 2, 3, 4, 5] as const;

/** Frequency and wavelength of harmonic n on a string of the given length, fixed at both ends. */
export const harmonic = (n: number, lengthM: number) => ({ frequency: (n * WAVE_SPEED) / (2 * lengthM), wavelength: (2 * lengthM) / n });

/** Share of the largest swing at distance `x` along the string, at time `seconds`. Positive is down the screen. */
export const standingShare = (n: number, lengthM: number, x: number, seconds: number) => {
  const { frequency } = harmonic(n, lengthM);

  return Math.cos(2 * Math.PI * frequency * seconds) * Math.sin((n * Math.PI * x) / lengthM);
};

/** The two travelling waves that make the standing wave, as shares of the largest swing. Positive is up the screen. */
export const travellingShares = (n: number, lengthM: number, x: number, seconds: number) => {
  const { frequency } = harmonic(n, lengthM);
  const omegaT = 2 * Math.PI * frequency * seconds;
  const phase = (n * Math.PI * x) / lengthM;

  return { forward: 0.5 * Math.sin(omegaT - phase), backward: -0.5 * Math.sin(omegaT + phase) };
};

export const nodeCountText = (n: number) => `${n + 1} nodes, ${n} antinodes`;
