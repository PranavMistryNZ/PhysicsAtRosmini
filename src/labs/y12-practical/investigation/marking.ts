import { parseQuantity } from '../../../simulation/texNumber';
import { transformById, type Fit } from '../plotter';
import { fitRun, rangeIssue } from './collect';
import type { Choice, Experiment, InvestigationState, Run, WritingId } from './types';

export const CLOSE_PERCENT = 5;
const STRAIGHT_R2 = 0.99;
const MIN_EXCELLENCE_ROWS = 2;

const SUPERSCRIPT_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const SUPERSCRIPT_POWER = /×\s*10\s*([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/;

/** Reads a typed number such as 1.8, 1.8e-3, 1.8 x 10^-3 or 1.8×10⁻³. Undefined when it is not a number. */
export const parseNumber = (text: string): number | undefined => {
  const withExponent = text.replace(SUPERSCRIPT_POWER, (_match, power: string) => `e${[...power].map((char) => (char === '⁻' ? '-' : SUPERSCRIPT_DIGITS.indexOf(char))).join('')}`);
  const value = parseQuantity(withExponent);

  return Number.isFinite(value) ? value : undefined;
};

/** How far the found value is from the accepted one, as a percentage of the accepted value. */
export const percentDifference = (found: number, accepted: number) => (Math.abs(found - accepted) / Math.abs(accepted)) * 100;

export const isGradientClose = (entered: number, fit: Fit) => percentDifference(entered, fit.m) <= CLOSE_PERCENT;

export type MarkLevel = 'A' | 'M' | 'E';
export type MarkRow = { readonly id: string; readonly level: MarkLevel; readonly text: string };

export const MARK_ROWS: readonly MarkRow[] = [
  { id: 'iv', level: 'A', text: 'The independent variable has at least 5 values over a sensible range, with its unit.' },
  { id: 'rangeLimits', level: 'E', text: 'The limits of the range are justified.' },
  { id: 'dv', level: 'A', text: 'The dependent variable is identified.' },
  { id: 'controls', level: 'M', text: 'The variables that must be kept the same are controlled.' },
  { id: 'controlInDepth', level: 'E', text: 'One control is justified in depth.' },
  { id: 'techniques', level: 'M', text: 'Techniques to improve accuracy are used.' },
  { id: 'techniquesJustified', level: 'E', text: 'The accuracy techniques are justified.' },
  { id: 'rawGraph', level: 'A', text: 'A raw graph is drawn showing a curve.' },
  { id: 'relationship', level: 'A', text: 'The type of relationship is identified.' },
  { id: 'transformation', level: 'M', text: 'A transformation that straightens the data is chosen.' },
  { id: 'straightLine', level: 'M', text: 'A straight-line graph is drawn.' },
  { id: 'gradient', level: 'M', text: 'The gradient is found, with its unit.' },
  { id: 'equation', level: 'M', text: 'The equation is used to work from the gradient to the unknown quantity.' },
  { id: 'gradientCompared', level: 'E', text: 'The result is compared with the accepted value, with a statement about its accuracy.' },
  { id: 'unexpected', level: 'E', text: 'An unexpected outcome is discussed.' },
];

const isPickedExactly = (choices: readonly Choice[], picked: readonly string[]) => choices.every(({ id, isRight }) => picked.includes(id) === isRight);

/** A row built on writing counts only when the student wrote something and marked it against the model answer. */
const isWritingMarked = ({ writing, selfMarked }: InvestigationState, id: WritingId) => selfMarked.includes(id) && Boolean(writing[id]?.trim());

/** Which rows of the mark sheet the work earns. */
export const marksEarned = (state: InvestigationState, experiment: Experiment, run: Run): ReadonlySet<string> => {
  const fit = state.transform && fitRun(run, experiment, state.transform, state.excluded);
  const gradient = state.gradient === undefined ? undefined : parseNumber(state.gradient);
  const constant = state.constant === undefined ? undefined : parseNumber(state.constant);

  const gradientUnit = state.transform && transformById(state.transform).gradientUnit(experiment.dv.unit, experiment.iv.unit);
  const isGradientFound = fit && gradient !== undefined && isGradientClose(gradient, fit) && state.gradientUnit?.trim() === gradientUnit;
  const isConstantWorked = gradient !== undefined && constant !== undefined && percentDifference(constant, experiment.fromGradient(gradient)) <= CLOSE_PERCENT;

  const earned: Readonly<Record<string, boolean>> = {
    iv: state.iv === experiment.iv.name && rangeIssue(experiment, state.ivValues) === undefined,
    rangeLimits: isWritingMarked(state, 'rangeLimits'),
    dv: state.dv === experiment.dv.name,
    controls: isPickedExactly(experiment.controls, state.controls),
    controlInDepth: isWritingMarked(state, 'controlInDepth'),
    techniques: isPickedExactly(experiment.techniques, state.techniques),
    techniquesJustified: isWritingMarked(state, 'techniques'),
    rawGraph: state.collected && state.shape !== undefined,
    relationship: state.shape === experiment.transform,
    transformation: state.transform === experiment.transform,
    straightLine: (fit?.r2 ?? 0) >= STRAIGHT_R2,
    gradient: Boolean(isGradientFound),
    equation: isConstantWorked,
    gradientCompared: constant !== undefined && isWritingMarked(state, 'comparison'),
    unexpected: isWritingMarked(state, 'unexpected'),
  };

  return new Set(MARK_ROWS.filter(({ id }) => earned[id]).map(({ id }) => id));
};

export const grade = (earned: ReadonlySet<string>): 'N' | 'A' | 'M' | 'E' => {
  const hasAll = (level: MarkLevel) => MARK_ROWS.filter((row) => row.level === level).every(({ id }) => earned.has(id));
  const excellenceRows = MARK_ROWS.filter((row) => row.level === 'E' && earned.has(row.id)).length;

  if (!hasAll('A')) return 'N';
  if (!hasAll('M')) return 'A';

  return excellenceRows >= MIN_EXCELLENCE_ROWS ? 'E' : 'M';
};
