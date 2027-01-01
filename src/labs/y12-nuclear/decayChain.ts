import { daughterOf, matchesNucleus, symbolOf, type DecayKind, type Guess, type Verdict } from './decayEquations';
import type { Random } from '../../simulation/random';

export type Nucleus = { readonly mass: number; readonly protons: number };

/** A start nucleus and the decays it goes through, in order. */
export type ChainQuestion = { readonly start: Nucleus; readonly steps: readonly DecayKind[] };

/** A start nucleus that emits some alphas and some betas, in no stated order. */
export type CountQuestion = { readonly start: Nucleus; readonly alphas: number; readonly betas: number };

const CHAIN_STARTS: readonly [Nucleus, ...Nucleus[]] = [
  { mass: 238, protons: 92 },
  { mass: 232, protons: 90 },
  { mass: 226, protons: 88 },
  { mass: 235, protons: 92 },
  { mass: 241, protons: 95 },
];

const CHAIN_LENGTH = 4;
const MAX_ALPHAS = 4;
const MAX_BETAS = 3;

export const DEFAULT_CHAIN: ChainQuestion = { start: { mass: 238, protons: 92 }, steps: ['alpha', 'beta', 'beta', 'alpha'] };
export const DEFAULT_COUNT: CountQuestion = { start: { mass: 238, protons: 92 }, alphas: 2, betas: 2 };

const nextNucleus = (nucleus: Nucleus, decay: DecayKind): Nucleus => {
  const { mass, protons } = daughterOf({ ...nucleus, decay });

  return { mass, protons };
};

/** The nucleus after each decay, ending with the final one. */
export const chainNuclei = ({ start, steps }: ChainQuestion): readonly Nucleus[] => {
  const nuclei: Nucleus[] = [];
  steps.forEach((decay) => nuclei.push(nextNucleus(nuclei.at(-1) ?? start, decay)));

  return nuclei;
};

export const finalNucleus = ({ start, alphas, betas }: CountQuestion): Nucleus => {
  const alphaSteps = Array.from({ length: alphas }, () => 'alpha' as const);
  const betaSteps = Array.from({ length: betas }, () => 'beta' as const);

  return chainNuclei({ start, steps: [...alphaSteps, ...betaSteps] }).at(-1) ?? start;
};

const pickStart = (random: Random) => CHAIN_STARTS[Math.floor(random() * CHAIN_STARTS.length)] ?? CHAIN_STARTS[0];

export const newChain = (random: Random = Math.random): ChainQuestion => ({
  start: pickStart(random),
  steps: Array.from({ length: CHAIN_LENGTH }, () => (random() < 0.5 ? 'alpha' : 'beta')),
});

export const newCount = (random: Random = Math.random): CountQuestion => ({
  start: pickStart(random),
  alphas: 1 + Math.floor(random() * MAX_ALPHAS),
  betas: 1 + Math.floor(random() * MAX_BETAS),
});

const nucleusName = ({ mass, protons }: Nucleus) => `${symbolOf(protons)}-${mass}`;

/** The working for a count question, as text. */
export const countWorking = (question: CountQuestion) => {
  const { start, alphas, betas } = question;
  const final = finalNucleus(question);

  return `${nucleusName(final)}. A: ${start.mass} - 4 x ${alphas} = ${final.mass}. Z: ${start.protons} - 2 x ${alphas} + ${betas} = ${final.protons}.`;
};

export const checkCount = (question: CountQuestion, guess: Guess): Verdict => {
  const { alphas, betas } = question;
  const final = finalNucleus(question);
  const { isMassRight, isProtonsRight, isSymbolRight } = matchesNucleus(final, guess);

  if (isMassRight && isProtonsRight && isSymbolRight) return { tone: 'ok', text: `Correct: ${countWorking(question)}` };
  if (!isMassRight) return { tone: 'bad', text: `Check A: only alpha decay changes A, by 4 for each of the ${alphas} alphas. Beta decay leaves A alone.` };
  if (!isProtonsRight) return { tone: 'bad', text: `Check Z: each of the ${alphas} alphas lowers Z by 2 and each of the ${betas} betas raises Z by 1.` };

  return { tone: 'bad', text: `A and Z are right. The element with Z = ${final.protons} has the symbol ${symbolOf(final.protons).charAt(0)}…: check the periodic table.` };
};
