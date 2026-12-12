import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { texNumber } from '../../../simulation/texNumber';
import { TAU } from './mechCommon';

export type Harbour = {
  readonly name: string;
  /** Time from one high tide to the next, h. */
  readonly period: number;
  /** Water height at low tide and high tide, m. */
  readonly low: number;
  readonly high: number;
};

export const HARBOURS: readonly [Harbour, ...Harbour[]] = [
  { name: 'Mere Bay', period: 12.4, low: 0.4, high: 3.2 },
  { name: 'Kauri Cove', period: 12.0, low: 0.8, high: 4.6 },
  { name: 'Tern Point', period: 12.8, low: 0.2, high: 2.6 },
];

/** Half the gap between high and low tide. */
export const tideAmplitude = ({ low, high }: Harbour) => (high - low) / 2;

/** Height above low tide a given angle round the reference circle (0 at low tide) stands for. */
export const heightAboveLow = (harbour: Harbour, angle: number) => tideAmplitude(harbour) * (1 - Math.cos(angle));

/** Angle from low tide (0 to pi) at which the water is `rise` above low tide. */
export const angleForRise = (harbour: Harbour, rise: number) => Math.acos(1 - rise / tideAmplitude(harbour));

/** t = angle / (2 pi) x T, in hours. */
export const timeForAngle = (harbour: Harbour, angle: number) => (angle / TAU) * harbour.period;

export type TideQuestion = { readonly harbour: Harbour; readonly rise: number };

export const ANGLE_TOLERANCE = 0.1;

/** Right when the angle is within the tolerance of the first time the water reaches the height (rising tide). */
export const isAngleRight = (question: TideQuestion, angle: number) => Math.abs(angle - angleForRise(question.harbour, question.rise)) <= ANGLE_TOLERANCE;

const f = (value: number) => texNumber(value, 3);

export const tideWorking = ({ harbour, rise }: TideQuestion): WorkingStep[] => {
  const amplitude = tideAmplitude(harbour);
  const omega = TAU / harbour.period;
  const cosine = 1 - rise / amplitude;
  const angle = angleForRise(harbour, rise);
  const hours = timeForAngle(harbour, angle);
  const degrees = (angle * 180) / Math.PI;

  return [
    { title: 'Amplitude', text: `$A = \\dfrac{\\text{high} - \\text{low}}{2} = \\dfrac{${f(harbour.high)} - ${f(harbour.low)}}{2} = ${f(amplitude)}\\ \\text{m}$. The still-water level is $A$ above low tide.` },
    { title: 'Angular frequency', text: `$\\omega = \\dfrac{2\\pi}{T} = \\dfrac{2\\pi}{${f(harbour.period)}} = ${f(omega)}\\ \\text{rad h}^{-1}$.` },
    { title: 'Height above low tide', text: `Measured from low tide, $y = A(1 - \\cos\\omega t)$, so $\\cos\\omega t = 1 - \\dfrac{y}{A} = 1 - \\dfrac{${f(rise)}}{${f(amplitude)}} = ${f(cosine)}$.` },
    { title: 'Angle', text: `$\\omega t = \\cos^{-1}(${f(cosine)}) = ${f(angle)}\\ \\text{rad}$ (${f(degrees)}$^{\\circ}$ round the circle). Use radians mode.` },
    { title: 'Time', text: `$t = \\dfrac{\\text{angle}}{2\\pi} \\times T = \\dfrac{${f(angle)}}{2\\pi} \\times ${f(harbour.period)} = ${f(hours)}\\ \\text{h}$. Check: $\\dfrac{${f(degrees)}}{360} \\times ${f(harbour.period)} = ${f(hours)}\\ \\text{h}$.` },
    { title: 'Exam tip', text: `The same height is reached again on the way down, at $T - t = ${f(harbour.period - hours)}\\ \\text{h}$ after low tide. Read the question for first or second time.` },
  ];
};
