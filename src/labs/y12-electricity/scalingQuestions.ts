import { shuffle } from '../../components/content/examPractice';
import type { QuizQuestion } from '../../components/content/Quiz';
import type { Random } from '../../simulation/random';
import { ALPHA_MASS_KG } from './chargePlacement';
import { GRAVITY } from './millikan';
import { ELECTRON_CHARGE_C, ELECTRON_MASS_KG, PROTON_MASS_KG } from './plates';

export const SCALING_QUIZ_SIZE = 6;

type Setup = { readonly volts: number; readonly gapM: number; readonly chargeC: number; readonly massKg: number };
type Quantity = 'field' | 'force' | 'speed' | 'balanceVolts';

/** What the plates, the charge and the formulas give, so every right answer is worked out and not typed in. */
const QUANTITIES: Readonly<Record<Quantity, { readonly name: string; readonly of: (setup: Setup) => number }>> = {
  field: { name: 'field strength E between the plates', of: ({ volts, gapM }) => volts / gapM },
  force: { name: 'force F on the charge', of: ({ volts, gapM, chargeC }) => (chargeC * volts) / gapM },
  speed: { name: 'final speed v after crossing the gap from rest', of: ({ volts, chargeC, massKg }) => Math.sqrt((2 * chargeC * volts) / massKg) },
  balanceVolts: { name: 'voltage needed to keep the drop balanced', of: ({ gapM, chargeC, massKg }) => (massKg * GRAVITY * gapM) / chargeC },
};

/** Any start works: only the ratio between the new and old values is used. */
const BASE: Setup = { volts: 500, gapM: 0.02, chargeC: ELECTRON_CHARGE_C, massKg: PROTON_MASS_KG };

type Ask = {
  readonly quantity: Quantity;
  /** Factors a student gets from a real slip, most common first. */
  readonly slips: readonly number[];
  readonly why: string;
};

type Change = {
  readonly id: string;
  readonly situation: string;
  readonly apply: (setup: Setup) => Setup;
  readonly asks: readonly Ask[];
};

const SQRT2 = Math.SQRT2;
const SQRT3 = Math.sqrt(3);

const CHANGES: readonly Change[] = [
  {
    id: 'double-volts',
    situation: 'The voltage across two parallel plates is doubled. The separation stays the same.',
    apply: (setup) => ({ ...setup, volts: 2 * setup.volts }),
    asks: [
      { quantity: 'field', slips: [1, SQRT2, 4], why: '$E = \\frac{V}{d}$ and $d$ is fixed, so doubling $V$ doubles $E$.' },
      { quantity: 'force', slips: [1, 4, SQRT2], why: '$F = Eq = \\frac{V}{d}q$, so doubling $V$ doubles $F$.' },
      { quantity: 'speed', slips: [2, 4, 1], why: '$\\tfrac{1}{2}mv^{2} = qV$ so $v \\propto \\sqrt{V}$. Doubling $V$ multiplies $v$ by $\\sqrt{2}$, not 2.' },
    ],
  },
  {
    id: 'triple-volts',
    situation: 'The voltage across two parallel plates is tripled. The separation stays the same.',
    apply: (setup) => ({ ...setup, volts: 3 * setup.volts }),
    asks: [
      { quantity: 'field', slips: [SQRT3, 9, 1], why: '$E = \\frac{V}{d}$ and $d$ is fixed, so tripling $V$ triples $E$.' },
      { quantity: 'force', slips: [SQRT3, 9, 1], why: '$F = Eq = \\frac{V}{d}q$, so tripling $V$ triples $F$.' },
      { quantity: 'speed', slips: [3, 9, 1], why: '$\\tfrac{1}{2}mv^{2} = qV$ so $v \\propto \\sqrt{V}$. Tripling $V$ multiplies $v$ by $\\sqrt{3}$, not 3.' },
    ],
  },
  {
    id: 'halve-volts',
    situation: 'The voltage across two parallel plates is halved. The separation stays the same.',
    apply: (setup) => ({ ...setup, volts: setup.volts / 2 }),
    asks: [
      { quantity: 'field', slips: [1, 1 / SQRT2, 1 / 4], why: '$E = \\frac{V}{d}$ and $d$ is fixed, so halving $V$ halves $E$.' },
      { quantity: 'force', slips: [1, 1 / SQRT2, 1 / 4], why: '$F = Eq = \\frac{V}{d}q$, so halving $V$ halves $F$.' },
      { quantity: 'speed', slips: [1 / 2, 1 / 4, 1], why: '$\\tfrac{1}{2}mv^{2} = qV$ so $v \\propto \\sqrt{V}$. Halving $V$ multiplies $v$ by $\\frac{1}{\\sqrt{2}}$, not $\\frac{1}{2}$.' },
    ],
  },
  {
    id: 'double-gap',
    situation: 'The separation of two parallel plates is doubled. The voltage stays the same.',
    apply: (setup) => ({ ...setup, gapM: 2 * setup.gapM }),
    asks: [
      { quantity: 'field', slips: [1, 2, 1 / 4], why: '$E = \\frac{V}{d}$ and $V$ is fixed, so doubling $d$ halves $E$.' },
      { quantity: 'force', slips: [1, 2, 1 / 4], why: '$F = Eq = \\frac{V}{d}q$, so doubling $d$ halves $F$.' },
      { quantity: 'speed', slips: [1 / 2, 1 / SQRT2, 2], why: '$F$ halves but the charge is pushed twice as far, so $W = Fd = qV$ is unchanged. Then $\\tfrac{1}{2}mv^{2} = qV$ gives the same $v$.' },
    ],
  },
  {
    id: 'halve-gap',
    situation: 'The separation of two parallel plates is halved. The voltage stays the same.',
    apply: (setup) => ({ ...setup, gapM: setup.gapM / 2 }),
    asks: [
      { quantity: 'field', slips: [1 / 2, 1, 4], why: '$E = \\frac{V}{d}$ and $V$ is fixed, so halving $d$ doubles $E$.' },
      { quantity: 'force', slips: [1 / 2, 1, 4], why: '$F = Eq = \\frac{V}{d}q$, so halving $d$ doubles $F$.' },
      { quantity: 'speed', slips: [SQRT2, 2, 1 / 2], why: '$F$ doubles but the charge is pushed half as far, so $W = Fd = qV$ is unchanged. Then $\\tfrac{1}{2}mv^{2} = qV$ gives the same $v$.' },
    ],
  },
  {
    id: 'move-charge',
    situation: 'A charge between two parallel plates is moved from near the top plate to near the bottom plate. The voltage and separation stay the same.',
    apply: (setup) => setup,
    asks: [
      { quantity: 'field', slips: [2, 1 / 2, 4], why: 'The field between the plates is uniform: $E = \\frac{V}{d}$ has no position in it, so $E$ is the same everywhere.' },
      { quantity: 'force', slips: [2, 1 / 2, 4], why: 'The field is uniform and $q$ is the same, so $F = Eq$ is the same everywhere between the plates.' },
    ],
  },
  {
    id: 'proton-to-alpha',
    situation: 'A proton between two parallel plates is replaced by an alpha particle (charge $+2e$, mass about four times the proton mass). The voltage and separation stay the same.',
    apply: (setup) => ({ ...setup, chargeC: 2 * setup.chargeC, massKg: ALPHA_MASS_KG }),
    asks: [
      { quantity: 'field', slips: [2, 4, 1 / 2], why: '$E = \\frac{V}{d}$ is set by the plates, not by the particle, so $E$ is unchanged.' },
      { quantity: 'force', slips: [1, 4, 1 / 2], why: '$F = Eq$ and $q$ doubles, so $F$ doubles.' },
      { quantity: 'speed', slips: [SQRT2, 1 / 2, 1], why: '$v = \\sqrt{\\frac{2qV}{m}}$. With $q \\to 2q$ and $m \\to 4m$, $\\frac{q}{m}$ halves, so $v$ is multiplied by $\\frac{1}{\\sqrt{2}}$.' },
    ],
  },
  {
    id: 'proton-to-electron',
    situation: 'A proton between two parallel plates is replaced by an electron, which has the same size of charge but a much smaller mass. The voltage and separation stay the same.',
    apply: (setup) => ({ ...setup, massKg: ELECTRON_MASS_KG }),
    asks: [
      { quantity: 'force', slips: [2, 1 / 2, 4], why: '$F = Eq$ and the electron has the same size of charge, so the size of $F$ is unchanged (the direction reverses).' },
      {
        quantity: 'speed',
        slips: [1, PROTON_MASS_KG / ELECTRON_MASS_KG, Math.sqrt(ELECTRON_MASS_KG / PROTON_MASS_KG)],
        why: '$v = \\sqrt{\\frac{2qV}{m}}$ with the same $qV$, so $v \\propto \\frac{1}{\\sqrt{m}}$. The electron is about 1800 times lighter, so $v$ is about $\\sqrt{1800} \\approx 43$ times bigger.',
      },
    ],
  },
  {
    id: 'drop-double-gap',
    situation: 'An oil drop hangs balanced between two parallel plates. The separation is doubled, and the voltage is changed until the drop hangs balanced again.',
    apply: (setup) => ({ ...setup, gapM: 2 * setup.gapM }),
    asks: [{ quantity: 'balanceVolts', slips: [1, 1 / 2, 4], why: 'Balanced when $\\frac{V}{d}q = mg$, so $V = \\frac{mgd}{q}$. $m$, $g$ and $q$ are fixed, so doubling $d$ doubles the voltage needed.' }],
  },
  {
    id: 'drop-extra-electron',
    situation: 'An oil drop with one extra electron hangs balanced between two parallel plates. It gains a second extra electron, and the voltage is changed until it hangs balanced again.',
    apply: (setup) => ({ ...setup, chargeC: 2 * setup.chargeC }),
    asks: [{ quantity: 'balanceVolts', slips: [2, 1, 1 / 4], why: 'Balanced when $V = \\frac{mgd}{q}$. The charge doubles ($q = 2e$ instead of $e$), so the voltage needed halves.' }],
  },
];

export type FactorOption = { readonly value: number; readonly tex: string };

const FACTORS: readonly FactorOption[] = [
  { value: 4, tex: '\\times 4' },
  { value: 3, tex: '\\times 3' },
  { value: SQRT3, tex: '\\times\\sqrt{3}' },
  { value: 2, tex: '\\times 2' },
  { value: SQRT2, tex: '\\times\\sqrt{2}' },
  { value: 1, tex: '\\text{unchanged}' },
  { value: 1 / SQRT2, tex: '\\times\\frac{1}{\\sqrt{2}}' },
  { value: 1 / 2, tex: '\\times\\frac{1}{2}' },
  { value: 1 / 4, tex: '\\times\\frac{1}{4}' },
];

/** A real mass ratio such as alpha to proton is not exactly four, so a listed factor counts when it is this close. */
const MATCH_TOLERANCE = 0.01;
const OTHER_FACTOR_FIGURES = 2;
const DISTRACTOR_COUNT = 3;

const optionFor = (value: number): FactorOption =>
  FACTORS.find((factor) => Math.abs(factor.value / value - 1) < MATCH_TOLERANCE) ?? { value, tex: `\\times ${Number(value.toPrecision(OTHER_FACTOR_FIGURES))}` };

export type ScalingProblem = {
  readonly changeId: string;
  readonly quantity: Quantity;
  readonly prompt: string;
  readonly options: readonly FactorOption[];
  readonly answerIndex: number;
  readonly explanation: string;
};

const buildProblem = (change: Change, { quantity, slips, why }: Ask, random: Random): ScalingProblem => {
  const { name, of } = QUANTITIES[quantity];
  const answer = optionFor(of(change.apply(BASE)) / of(BASE));

  const distractors = new Map<string, FactorOption>();
  for (const candidate of [...slips.map(optionFor), ...shuffle(FACTORS, random)]) {
    if (distractors.size === DISTRACTOR_COUNT) break;
    if (candidate.tex !== answer.tex) distractors.set(candidate.tex, candidate);
  }
  const options = shuffle([answer, ...distractors.values()], random);

  return {
    changeId: change.id,
    quantity,
    prompt: `${change.situation} By what factor does the ${name} change?`,
    options,
    answerIndex: options.indexOf(answer),
    explanation: why,
  };
};

export const createScalingProblems = (random: Random): ScalingProblem[] =>
  shuffle(
    CHANGES.flatMap((change) => change.asks.map((ask) => ({ change, ask }))),
    random,
  )
    .slice(0, SCALING_QUIZ_SIZE)
    .map(({ change, ask }) => buildProblem(change, ask, random));

export const createScalingQuestions = (random: Random): QuizQuestion[] =>
  createScalingProblems(random).map(({ changeId, quantity, prompt, options, answerIndex, explanation }) => ({
    id: `scaling-${changeId}-${quantity}`,
    prompt,
    options: options.map(({ tex }) => `$${tex}$`),
    answerIndex,
    explanation,
  }));
