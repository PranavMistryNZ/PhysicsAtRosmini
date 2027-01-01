import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';

export type Resonator = 'string' | 'open' | 'closed';

export const WAVE_SPEED = 340;

/** Harmonic number n for the slider step: a closed pipe skips the even harmonics. */
export const harmonicNumber = (kind: Resonator, step: number) => (kind === 'closed' ? 2 * step - 1 : step);

/** Displacement envelope at u = 0 (left end) .. 1 (right end); the closed end of a pipe is on the left. */
export const envelopeAt = (kind: Resonator, harmonic: number, u: number) => {
  if (kind === 'closed') return Math.sin((harmonic * Math.PI * u) / 2);

  return kind === 'open' ? Math.cos(harmonic * Math.PI * u) : Math.sin(harmonic * Math.PI * u);
};

const SHOWN_HARMONICS = 7;

/** Every harmonic number the resonator can hold, up to the one shown last: a closed pipe has only the odd ones. */
export const allowedHarmonics = (kind: Resonator) => Array.from({ length: kind === 'closed' ? (SHOWN_HARMONICS + 1) / 2 : SHOWN_HARMONICS }, (_, step) => harmonicNumber(kind, step + 1));

/** The two travelling waves, as shares of the standing wave's peak, that add up to the standing wave at u and time angle `phase`. */
export const travellingWaves = (kind: Resonator, harmonic: number, u: number, phase: number) => {
  const angle = kind === 'closed' ? (harmonic * Math.PI * u) / 2 : harmonic * Math.PI * u;
  const wave = kind === 'open' ? Math.cos : Math.sin;

  return { incident: 0.5 * wave(angle - phase), reflected: 0.5 * wave(angle + phase) };
};

/** First harmonic of a pipe closed at one end and of one open at both ends, for the same length and wave speed. */
export const fundamentalsOf = (length: number, speed: number) => ({ closed: frequencyOf('closed', length, speed, 1), open: frequencyOf('open', length, speed, 1) });

export const wavelengthOf = (kind: Resonator, length: number, harmonic: number) => ((kind === 'closed' ? 4 : 2) * length) / harmonic;

export const frequencyOf = (kind: Resonator, length: number, speed: number, harmonic: number) => (harmonic * speed) / ((kind === 'closed' ? 4 : 2) * length);

const ORDINAL_WORDS = ['Zero', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];

export const ordinalShort = (n: number) => {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;

  return `${n}${{ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th'}`;
};

export const harmonicName = (kind: Resonator, harmonic: number) => {
  if (harmonic === 1) return 'Fundamental · 1st harmonic';
  const overtone = kind === 'closed' ? (harmonic - 1) / 2 : harmonic - 1;

  return `${ORDINAL_WORDS[overtone] ?? `${overtone}th`} overtone · ${ordinalShort(harmonic)} harmonic`;
};

export type Positions = { readonly nodes: readonly number[]; readonly antinodes: readonly number[] };

const spaced = (count: number, offset: number, divisions: number) => Array.from({ length: count }, (_, j) => (j + offset) / divisions);

/** Fractions of the length at which every node and antinode sits, for the slider step n. */
export const positionsOf = (kind: Resonator, step: number): Positions => {
  if (kind === 'string') return { nodes: spaced(step + 1, 0, step), antinodes: spaced(step, 0.5, step) };
  if (kind === 'open') return { nodes: spaced(step, 0.5, step), antinodes: spaced(step + 1, 0, step) };

  const divisions = 2 * step - 1;

  return { nodes: Array.from({ length: step }, (_, j) => (2 * j) / divisions), antinodes: Array.from({ length: step }, (_, j) => (2 * j + 1) / divisions) };
};

export const EXPLANATIONS: Readonly<Record<Resonator, string>> = {
  closed: 'The closed end is a displacement node; the open end is a displacement antinode. Only odd-numbered harmonics occur. Every N and A position is labelled on the diagram.',
  open: 'Both open ends are displacement antinodes. All integer harmonics are permitted. Every N and A position is labelled on the diagram.',
  string: 'Both fixed ends are displacement nodes. All integer harmonics are permitted. Every N and A position is labelled on the diagram.',
};

export const RESONATOR_LABEL: Readonly<Record<Resonator, string>> = { string: 'Fixed ends', open: 'Open ends', closed: 'Closed end' };

export type Puzzle = { readonly kind: Resonator; readonly harmonic: number; readonly length: number; readonly speed: number; readonly frequency: number };

export const PUZZLE_DESCRIPTION: Readonly<Record<Resonator, string>> = {
  string: 'string fixed at both ends',
  open: 'pipe open at both ends',
  closed: 'pipe closed at one end (closed end on the left)',
};

const RESONATORS: readonly Resonator[] = ['string', 'open', 'closed'];
const CLOSED_HARMONICS = [1, 3, 5, 7, 9];

export const newPuzzle = (random: () => number): Puzzle => {
  const kind = RESONATORS[Math.floor(random() * 3)] ?? 'string';
  const harmonic = kind === 'closed' ? (CLOSED_HARMONICS[Math.floor(random() * 5)] ?? 1) : 1 + Math.floor(random() * 6);
  const length = (5 + Math.floor(random() * 16)) / 10;
  const speed = kind === 'string' ? 60 + 10 * Math.floor(random() * 30) : WAVE_SPEED;

  return { kind, harmonic, length, speed, frequency: frequencyOf(kind, length, speed, harmonic) };
};

const ENDS: Readonly<Record<Resonator, string>> = {
  string: 'Both ends are fixed, so both are **nodes** (N-N).',
  open: 'Both ends are open, so both are **antinodes** (A-A).',
  closed: 'The closed end is a **node** and the open end is an **antinode** (N-A).',
};

/** Exam working for the resonator, length and harmonic on screen, from the same wavelength and frequency functions. */
export const harmonicsWorking = (kind: Resonator, length: number, speed: number, harmonic: number): readonly WorkingStep[] => {
  const isClosed = kind === 'closed';
  const denominator = isClosed ? 4 : 2;
  const wavelength = wavelengthOf(kind, length, harmonic);
  const frequency = frequencyOf(kind, length, speed, harmonic);
  const fundamental = frequencyOf(kind, length, speed, 1);
  const lengthTex = texNumber(length, 3);
  const speedTex = `${texNumber(speed, 3)}\\,\\mathrm{m\\,s^{-1}}`;
  const lengthRule = isClosed
    ? `A node and the next antinode are $\\frac{\\lambda}{4}$ apart, so $L = \\frac{n\\lambda}{4}$ with $n$ odd.`
    : `Neighbouring nodes (or antinodes) are $\\frac{\\lambda}{2}$ apart, so $L = \\frac{n\\lambda}{2}$.`;
  const closedTrap = isClosed ? ` Even $n$ cannot occur: it would put a node or an antinode at the wrong end, so $L$ must be an odd number of quarter wavelengths.` : '';

  return [
    { title: 'Boundary conditions', text: ENDS[kind] },
    { title: 'Length rule', text: `${lengthRule} Here $n = ${harmonic}$.` },
    { title: 'Wavelength', text: `$\\lambda = \\frac{${denominator}L}{n} = \\frac{${denominator} \\times ${lengthTex}}{${harmonic}} = ${texNumber(wavelength, 3)}\\,\\mathrm{m}$.` },
    { title: 'Frequency', text: `$f = \\frac{v}{\\lambda} = \\frac{${speedTex}}{${texNumber(wavelength, 3)}\\,\\mathrm{m}} = ${texNumber(frequency, 3)}\\,\\mathrm{Hz}$.` },
    { title: 'Fundamental', text: `$f_1 = \\frac{v}{${denominator}L} = ${texNumber(fundamental, 3)}\\,\\mathrm{Hz}$, and $f_n = nf_1 = ${harmonic} \\times ${texNumber(fundamental, 3)} = ${texNumber(frequency, 3)}\\,\\mathrm{Hz}$.` },
    { title: 'Sense check', text: `Higher $n$ means a shorter $\\lambda$ and a higher $f$; the product $f\\lambda$ must come back to $v$.${closedTrap}` },
  ];
};

export const FREQUENCY_TOLERANCE = 0.02;

export const isFrequencyRight = (puzzle: Puzzle, frequency: number) => Math.abs(frequency - puzzle.frequency) / puzzle.frequency < FREQUENCY_TOLERANCE;
