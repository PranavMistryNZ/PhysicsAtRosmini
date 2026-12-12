import type { Point } from '../../../simulation/drawing';
import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { ELEMENTARY_CHARGE, LIGHT_SPEED, NANOMETRES_PER_METRE, PLANCK } from './constants';

export type Metal = { readonly name: string; readonly workFunction: number; readonly color: string };

/** Emitter metals with the work function in eV, lowest first. */
export const METALS: readonly Metal[] = [
  { name: 'Caesium', workFunction: 2.1, color: '#d9c36f' },
  { name: 'Sodium', workFunction: 2.28, color: '#e6e9ef' },
  { name: 'Potassium', workFunction: 2.3, color: '#cdd3df' },
  { name: 'Calcium', workFunction: 2.9, color: '#b9c2c4' },
  { name: 'Magnesium', workFunction: 3.7, color: '#aeb9c9' },
  { name: 'Aluminium', workFunction: 4.1, color: '#c5ccd6' },
  { name: 'Zinc', workFunction: 4.3, color: '#9db3c4' },
  { name: 'Copper', workFunction: 4.7, color: '#d9895b' },
  { name: 'Platinum', workFunction: 5.6, color: '#e3e0d6' },
];

export const DEFAULT_METAL = METALS[1]!;

/** Frequency is set in units of 10^14 Hz. */
export const FREQUENCY_UNIT = 1e14;
export const FREQUENCY_MIN = 0.5;
/** The frequency axis of the exam graphs, wide enough to pass the platinum threshold. */
export const FREQUENCY_MAX = 16;
export const FREQUENCY_STEP = 0.05;

export const VOLTAGE_STEP = 0.02;
export const VOLTAGE_MAX = 3;
/** Caesium at the top frequency needs 4.54 V to stop its electrons. */
export const VOLTAGE_MIN = -4.6;

/** Top of the graph, in eV, above the largest kinetic energy the controls can reach. */
export const GRAPH_ENERGY_MAX = 5;

export const photonEnergy = (frequency: number) => (PLANCK * frequency) / ELEMENTARY_CHARGE;

export const wavelengthNm = (frequency: number) => (LIGHT_SPEED / frequency) * NANOMETRES_PER_METRE;

/** Largest kinetic energy of an emitted electron in eV. Zero or less means nothing is emitted. */
export const maxKineticEnergy = (frequency: number, workFunction: number) => photonEnergy(frequency) - workFunction;

export const VISIBLE_MIN_NM = 380;
export const VISIBLE_MAX_NM = 750;

export const frequencyOfWavelengthNm = (nm: number) => LIGHT_SPEED / (nm / NANOMETRES_PER_METRE);

export const thresholdFrequency = (workFunction: number) => (workFunction * ELEMENTARY_CHARGE) / PLANCK;

export const thresholdWavelengthNm = (workFunction: number) => wavelengthNm(thresholdFrequency(workFunction));

/** Exam working for the current metal and light frequency, from the same functions the readout uses. Stops at the comparison when no electrons are emitted. */
export const photoelectricWorking = (frequency: number, workFunction: number): readonly WorkingStep[] => {
  const photonJoules = PLANCK * frequency;
  const photon = photonEnergy(frequency);
  const workFunctionJoules = workFunction * ELEMENTARY_CHARGE;
  const threshold = thresholdFrequency(workFunction);
  const kinetic = maxKineticEnergy(frequency, workFunction);
  const photonJoulesTex = texNumber(photonJoules, 3);
  const photonTex = texNumber(photon, 3);
  const workFunctionTex = texNumber(workFunction);
  const chargeTex = texNumber(ELEMENTARY_CHARGE);

  const photonStep = {
    title: 'Photon energy',
    text: `$E = hf = ${texNumber(PLANCK)} \\times ${texNumber(frequency)} = ${photonJoulesTex}\\,\\mathrm{J}$. Divide by $e$ to convert: $\\frac{${photonJoulesTex}}{${chargeTex}} = ${photonTex}\\,\\mathrm{eV}$.`,
  };
  const thresholdStep = {
    title: 'Work function and threshold',
    text: `$\\phi = ${workFunctionTex}\\,\\mathrm{eV} = ${texNumber(workFunctionJoules, 3)}\\,\\mathrm{J}$, so $f_{0} = \\frac{\\phi}{h} = ${texNumber(threshold, 3)}\\,\\mathrm{Hz}$ (that is $\\lambda_{0} = ${texNumber(thresholdWavelengthNm(workFunction), 3)}\\,\\mathrm{nm}$).`,
  };
  const compareTitle = 'Compare hf with the work function';

  if (kinetic <= 0) {
    const belowText = `$hf = ${photonTex}\\,\\mathrm{eV}$ is less than $\\phi = ${workFunctionTex}\\,\\mathrm{eV}$ (so $f < f_{0}$). One photon gives all its energy to one electron, and it is too little to escape, so **no electrons are emitted**, whatever the brightness. Stop here: there is no $E_{k(\\text{max})}$ or stopping voltage to find.`;

    return [photonStep, thresholdStep, { title: compareTitle, text: belowText }];
  }

  const kineticTex = texNumber(kinetic, 3);

  return [
    photonStep,
    thresholdStep,
    { title: compareTitle, text: `$hf = ${photonTex}\\,\\mathrm{eV}$ is greater than $\\phi = ${workFunctionTex}\\,\\mathrm{eV}$ (so $f > f_{0}$), so electrons are emitted.` },
    {
      title: 'Maximum kinetic energy',
      text: `$E_{k(\\text{max})} = hf - \\phi = ${photonTex} - ${workFunctionTex} = ${kineticTex}\\,\\mathrm{eV}$, and $${kineticTex} \\times ${chargeTex} = ${texNumber(kinetic * ELEMENTARY_CHARGE, 3)}\\,\\mathrm{J}$.`,
    },
    {
      title: 'Stopping voltage',
      text: `$eV_{s} = E_{k(\\text{max})}$, so $V_{s} = \\frac{E_{k(\\text{max})}}{e} = ${kineticTex}\\,\\mathrm{V}$ (the same number as the energy in eV).`,
    },
    {
      title: 'Sense check',
      text: 'Brightness changes the number of photons, so the number of electrons and the current. It does not change $E_{k(\\text{max})}$ or $V_{s}$. Trap: $E_{k(\\text{max})}$ is the largest value, not what every electron has.',
    },
  ];
};

/** The collector voltage that stops every electron, rounded up to a step of the voltage slider. */
export const stoppingVoltage = (kinetic: number) => -Math.ceil(kinetic / VOLTAGE_STEP) * VOLTAGE_STEP;

export const ZERO_VOLTAGE_FRACTION = 0.7;
export const SATURATION_VOLTAGE = 1.0;
export const MAX_SATURATION_CURRENT = 2.0;
const CURVE_SAMPLES = 96;

/** Photocurrent in microamps. Rises from zero at the stopping voltage, through ZERO_VOLTAGE_FRACTION at 0 V, to saturation at SATURATION_VOLTAGE. */
export const photocurrent = (kinetic: number, intensityPercent: number, voltage: number) => {
  if (kinetic <= 0 || intensityPercent <= 0) return 0;

  let collected: number;
  if (voltage >= SATURATION_VOLTAGE) {
    collected = 1;
  } else if (voltage >= 0) {
    collected = ZERO_VOLTAGE_FRACTION + (1 - ZERO_VOLTAGE_FRACTION) * (voltage / SATURATION_VOLTAGE);
  } else {
    collected = ZERO_VOLTAGE_FRACTION * Math.max(0, 1 - -voltage / kinetic);
  }

  return ((MAX_SATURATION_CURRENT * intensityPercent) / 100) * collected;
};

/** Samples the current-voltage curve from VOLTAGE_MIN to VOLTAGE_MAX, including exact kink voltages. */
export const currentVoltageCurve = (kinetic: number, intensityPercent: number): Point[] => {
  const step = (VOLTAGE_MAX - VOLTAGE_MIN) / CURVE_SAMPLES;
  const voltages = Array.from({ length: CURVE_SAMPLES + 1 }, (_, index) =>
    index === CURVE_SAMPLES ? VOLTAGE_MAX : VOLTAGE_MIN + index * step,
  );
  const kinks = [0, SATURATION_VOLTAGE, ...(kinetic > 0 ? [-kinetic] : [])].filter(
    (voltage) => voltage > VOLTAGE_MIN && voltage < VOLTAGE_MAX,
  );
  const sorted = [...new Set([...voltages, ...kinks])].sort((a, b) => a - b);

  return sorted.map((voltage) => [voltage, photocurrent(kinetic, intensityPercent, voltage)] as const);
};

const FREQUENCY_DRAG_PX_PER_UNIT = 12;
const INTENSITY_DRAG_PX_PER_PERCENT = 1.6;
const INTENSITY_STEP = 5;
const VOLTAGE_DRAG_PX_PER_VOLT = 26;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export const dragFrequency = (startUnits: number, deltaX: number, pxPerUnit = FREQUENCY_DRAG_PX_PER_UNIT) => {
  const clamped = clamp(startUnits + deltaX / pxPerUnit, FREQUENCY_MIN, FREQUENCY_MAX);

  return Number((Math.round(clamped / FREQUENCY_STEP) * FREQUENCY_STEP).toFixed(2));
};

export const dragIntensity = (startIntensity: number, deltaY: number, pxPerPercent = INTENSITY_DRAG_PX_PER_PERCENT) => {
  const clamped = clamp(startIntensity - deltaY / pxPerPercent, 0, 100);

  return Math.round(clamped / INTENSITY_STEP) * INTENSITY_STEP;
};

export const dragVoltage = (startVoltage: number, deltaX: number, pxPerVolt = VOLTAGE_DRAG_PX_PER_VOLT) => {
  const clamped = clamp(startVoltage + deltaX / pxPerVolt, VOLTAGE_MIN, VOLTAGE_MAX);

  return Number((Math.round(clamped / VOLTAGE_STEP) * VOLTAGE_STEP).toFixed(2));
};

export type RecordedPoint = {
  /** Hz. */
  readonly frequency: number;
  /** eV. */
  readonly kinetic: number;
  readonly workFunction: number;
  /** Nothing was emitted, so the point sits on the axis. */
  readonly isZero: boolean;
};

export type FitLine = { readonly gradient: number; readonly intercept: number; readonly thresholdFrequency: number };

const MIN_SPREAD_RATIO = 1e-6;

/** Least-squares line through kinetic energy against frequency. Absent when the points are too close in frequency. */
export const fitLine = (points: readonly Pick<RecordedPoint, 'frequency' | 'kinetic'>[]): FitLine | undefined => {
  if (points.length < 2) return undefined;

  const count = points.length;
  const sumX = points.reduce((sum, point) => sum + point.frequency, 0);
  const sumY = points.reduce((sum, point) => sum + point.kinetic, 0);
  const sumXX = points.reduce((sum, point) => sum + point.frequency ** 2, 0);
  const sumXY = points.reduce((sum, point) => sum + point.frequency * point.kinetic, 0);
  const spread = count * sumXX - sumX ** 2;
  if (spread <= MIN_SPREAD_RATIO * sumXX) return undefined;

  const gradient = (count * sumXY - sumX * sumY) / spread;
  const intercept = (sumY - gradient * sumX) / count;

  return { gradient, intercept, thresholdFrequency: -intercept / gradient };
};
