export type TxParams = {
  readonly isAc: boolean;
  readonly primaryVolts: number;
  readonly primaryTurns: number;
  readonly secondaryTurns: number;
  readonly loadOhms: number;
  /** Fraction of the input power that reaches the load, 0.7 to 1. */
  readonly efficiency: number;
};

export type TxOutputs = {
  readonly secondaryVolts: number;
  readonly secondaryAmps: number;
  /** Absent on DC, where the primary current is set only by the coil's own resistance. */
  readonly primaryAmps: number | undefined;
  readonly powerOut: number;
  readonly powerIn: number;
};

export const MAINS_HERTZ = 50;
export const FLUX_CYCLES_PER_SECOND = 0.8;
export const DC_FLUX_SECONDS = 0.35;
export const DC_PULSE_SECONDS = 0.12;

export const TX_PRESETS = {
  stepUp: { primaryTurns: 100, secondaryTurns: 4000, loadOhms: 1000 },
  stepDown: { primaryTurns: 2000, secondaryTurns: 40, loadOhms: 10 },
  isolating: { primaryTurns: 1000, secondaryTurns: 1000, loadOhms: 100 },
} as const;
export type TxPreset = keyof typeof TX_PRESETS;
export const PRESET_SUPPLY_VOLTS = 230;

export const secondaryVoltsFor = ({ primaryVolts, primaryTurns, secondaryTurns }: TxParams) => (primaryVolts * secondaryTurns) / primaryTurns;

export const transformerOutputs = (params: TxParams): TxOutputs => {
  if (!params.isAc) return { secondaryVolts: 0, secondaryAmps: 0, primaryAmps: undefined, powerOut: 0, powerIn: 0 };

  const secondaryVolts = secondaryVoltsFor(params);
  const secondaryAmps = secondaryVolts / params.loadOhms;
  const powerOut = secondaryVolts * secondaryAmps;
  const powerIn = powerOut / params.efficiency;

  return { secondaryVolts, secondaryAmps, primaryAmps: powerIn / params.primaryVolts, powerOut, powerIn };
};

/** Peak core flux, from V_p = N_p dPhi/dt at mains frequency. */
export const peakFlux = ({ primaryVolts, primaryTurns }: TxParams) => (Math.SQRT2 * primaryVolts) / (2 * Math.PI * MAINS_HERTZ * primaryTurns);

/** Flux as a fraction of its peak, a quarter cycle behind the voltage on AC, and growing after switch-on on DC. */
export const fluxFraction = (isAc: boolean, phase: number, isDcOn: boolean, dcSeconds: number) => {
  if (isAc) return -Math.cos(phase);

  return isDcOn ? 1 - Math.exp(-dcSeconds / DC_FLUX_SECONDS) : 0;
};

export type TxType = 'Step-up' | 'Step-down' | '1 : 1 (isolating)';

export const transformerType = ({ primaryTurns, secondaryTurns }: TxParams): TxType => {
  if (secondaryTurns > primaryTurns) return 'Step-up';

  return secondaryTurns < primaryTurns ? 'Step-down' : '1 : 1 (isolating)';
};

const MIN_TURNS_DRAWN = 3;
const MAX_TURNS_DRAWN = 14;

/** How many turns of the coil to draw for a number of real turns. */
export const turnsDrawn = (turns: number) => Math.max(MIN_TURNS_DRAWN, Math.min(MAX_TURNS_DRAWN, Math.round(3 + Math.log2(turns / 25) * 2.1)));

/** The traces of a DC switch-on: the primary steps up, the secondary spikes and dies, the flux grows. Before the switch-on the time is negative. */
export const dcTrace = (params: TxParams, secondsSinceOn: number) => {
  if (secondsSinceOn < 0) return { primary: 0, secondary: 0, flux: 0 };

  return {
    primary: params.primaryVolts,
    secondary: secondaryVoltsFor(params) * Math.exp(-secondsSinceOn / DC_PULSE_SECONDS),
    flux: 0.9 * (1 - Math.exp(-secondsSinceOn / DC_PULSE_SECONDS)),
  };
};
