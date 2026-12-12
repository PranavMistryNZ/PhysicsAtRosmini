/** Resonance in a pipe driven by a loudspeaker. */
export const PIPE_SOUND_SPEED = 343;
export const PIPE_MAX_FREQUENCY = 2000;
export const PIPE_MIN_FREQUENCY = 50;
const PIPE_QUALITY = 28;

export type PipeMode = { readonly n: number; readonly frequency: number };

/** Natural frequencies up to just past the top of the graph; a closed pipe has only the odd harmonics. */
export const pipeModes = (length: number, isClosed: boolean): readonly PipeMode[] => {
  const modes: PipeMode[] = [];

  for (let n = 1; ; n += isClosed ? 2 : 1) {
    const frequency = (n * PIPE_SOUND_SPEED) / ((isClosed ? 4 : 2) * length);
    if (frequency > PIPE_MAX_FREQUENCY + 200) return modes;
    modes.push({ n, frequency });
  }
};

/** Response of one natural frequency at a driving frequency, 1 at the peak. */
export const pipeResponse = (driving: number, natural: number) => {
  const x = (driving * natural) / PIPE_QUALITY;

  return x / Math.sqrt((natural * natural - driving * driving) ** 2 + x * x);
};

export const strongestMode = (modes: readonly PipeMode[], driving: number) => {
  let best = modes[0];
  let bestResponse = 0;

  for (const mode of modes) {
    const response = pipeResponse(driving, mode.frequency);
    if (response > bestResponse) [best, bestResponse] = [mode, response];
  }

  return { mode: best, response: bestResponse };
};

export const isNearMode = (driving: number, mode: PipeMode) => Math.abs(driving - mode.frequency) <= Math.max(4, mode.frequency / PIPE_QUALITY);

/** Natural frequencies the Previous and Next buttons visit, in whole hertz. */
export const jumpTargets = (modes: readonly PipeMode[]) => modes.filter((mode) => mode.frequency <= PIPE_MAX_FREQUENCY && mode.frequency >= PIPE_MIN_FREQUENCY).map((mode) => Math.round(mode.frequency));

export const nextResonance = (targets: readonly number[], driving: number, direction: 1 | -1) =>
  direction > 0 ? targets.find((target) => target > driving + 1) : [...targets].reverse().find((target) => target < driving - 1);

const ORDINAL_SUFFIX: Readonly<Record<number, string>> = { 1: 'st', 2: 'nd', 3: 'rd' };

export const ordinal = (n: number) => `${n}${ORDINAL_SUFFIX[n] ?? 'th'}`;

const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉';

export const subscript = (n: number) => String(n).replace(/\d/g, (digit) => SUBSCRIPT_DIGITS[Number(digit)] ?? digit);

/** Driven mass on a spring: amplitude against driving frequency, in units of the low-frequency amplitude. */
export const driven = (driving: number, natural: number, damping: number) => (natural * natural) / Math.sqrt((natural * natural - driving * driving) ** 2 + (2 * damping * natural * driving) ** 2);

export const drivenPhase = (driving: number, natural: number, damping: number) => Math.atan2(2 * damping * natural * driving, natural * natural - driving * driving);

export const dampingWord = (damping: number) => (damping < 0.15 ? 'light' : damping < 0.35 ? 'moderate' : 'heavy');

export const drivenMessage = (ratio: number) => {
  if (Math.abs(ratio - 1) < 0.04) return 'Resonance! The drive is in step with the natural motion, so energy goes in efficiently every cycle.';

  return ratio < 1 ? 'Below f₀: the drive and the motion are only partly in step.' : 'Above f₀: the drive is often pushing against the motion, so little energy is transferred.';
};

/** Resonance tube closed by water. */
export const TUBE_SOUND_SPEED = 343;
export const TUBE_END_CORRECTION = 0.012;
const TUBE_PEAK_WIDTH = 0.006;

export const tubeLoudness = (fork: number, lengthCm: number) => {
  const length = lengthCm / 100;
  const quarter = TUBE_SOUND_SPEED / fork / 4;
  const odd = Math.max(1, 2 * Math.round(((length + TUBE_END_CORRECTION) / quarter - 1) / 2) + 1);
  const offset = length + TUBE_END_CORRECTION - odd * quarter;

  return { loudness: 1 / (1 + (offset / TUBE_PEAK_WIDTH) ** 2), wavelength: TUBE_SOUND_SPEED / fork };
};

export const TUBE_MAX_RECORDS = 4;

/** Speed from the first two recorded lengths, or undefined until two are recorded. */
export const tubeSpeed = (fork: number, recordedCm: readonly number[]) => {
  const [first, second] = [...recordedCm].sort((a, b) => a - b);
  if (first === undefined || second === undefined) return undefined;

  const wavelength = (2 * (second - first)) / 100;

  return { wavelength, speed: fork * wavelength };
};

export const TUBE_SPEED_TOLERANCE = 15;
