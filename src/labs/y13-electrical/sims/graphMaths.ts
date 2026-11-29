export type FluxPreset = 'trap' | 'tri' | 'step' | 'sine' | 'custom';

export const FLUX_PRESETS = {
  trap: [0, 0, 3, 3, 3, 1.5, 0],
  tri: [0, 4, 3, 2, 1, 0, 0],
  step: [0, 2, 2, 0, -2, -2, 0],
  custom: [0, 1, 3, 3, 0, -2, 0],
} as const;

export const GRAPH_SECONDS = 6;
const SINE_PERIOD = 4;
const SINE_PEAK_MWB = 3;
const MWB = 1e-3;
const LAST_SEGMENT = 5;

/** Flux in mWb: the dragged points joined by straight lines, or the rotating-coil cosine. */
export const fluxAt = (t: number, preset: FluxPreset, values: readonly number[]) => {
  if (preset === 'sine') return SINE_PEAK_MWB * Math.cos((2 * Math.PI * t) / SINE_PERIOD);

  const i = Math.min(LAST_SEGMENT, Math.floor(t));
  const u = t - i;

  return (values[i] ?? 0) * (1 - u) + (values[i + 1] ?? 0) * u;
};

/** Induced emf in volts: -N times the gradient of the flux graph. */
export const emfAt = (t: number, turns: number, preset: FluxPreset, values: readonly number[]) => {
  if (preset === 'sine') return turns * SINE_PEAK_MWB * MWB * ((2 * Math.PI) / SINE_PERIOD) * Math.sin((2 * Math.PI * t) / SINE_PERIOD);

  const i = Math.min(LAST_SEGMENT, Math.floor(t));

  return -turns * ((values[i + 1] ?? 0) - (values[i] ?? 0)) * MWB;
};

/** Peak emf of the rotating coil, N times the peak flux times omega. */
export const sinePeakEmf = (turns: number) => (turns * SINE_PEAK_MWB * MWB * 2 * Math.PI) / SINE_PERIOD;
