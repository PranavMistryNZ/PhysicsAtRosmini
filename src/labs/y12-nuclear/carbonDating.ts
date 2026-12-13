import { fmt } from '../../simulation/format';
import { parseQuantity, texNumber } from '../../simulation/texNumber';
import type { WorkingStep } from '../../simulation/WorkingSteps';
import type { Verdict } from './decayEquations';
import { isCloseEnough } from './physics';

export const LIVING_ACTIVITY_BQ_PER_G = 0.25;
export const C14_HALF_LIFE_YEARS = 5730;
/** Below this the count rate is lost in the background count of the detector. */
const MEASURABLE_LIMIT_BQ_PER_G = 0.001;

export type Find = { readonly name: string; readonly activity: number };

export const FINDS: readonly Find[] = [
  { name: 'Wooden bowl from a peat bog', activity: 0.19 },
  { name: 'Charcoal from a campfire pit', activity: 0.125 },
  { name: 'Cloth wrapped around a burial', activity: 0.11 },
  { name: 'Bone fragment from a cave floor', activity: 0.045 },
  { name: 'Seed found deep in a sealed jar', activity: 0.008 },
  { name: 'Tusk dug from frozen ground', activity: 0.0006 },
];

type CarbonAnswer = {
  readonly fraction: number;
  readonly halfLives: number;
  readonly ageYears: number;
  readonly isMeasurable: boolean;
};

export type CarbonGuess = { readonly fraction: string; readonly halfLives: string; readonly age: string };

export const carbonAnswer = ({ activity }: Find): CarbonAnswer => {
  const fraction = activity / LIVING_ACTIVITY_BQ_PER_G;
  const halfLives = Math.log2(1 / fraction);

  return { fraction, halfLives, ageYears: halfLives * C14_HALF_LIFE_YEARS, isMeasurable: activity >= MEASURABLE_LIMIT_BQ_PER_G };
};

const isClose = (guess: string, exact: number) => isCloseEnough(parseQuantity(guess), exact);

/** The working as text with $..$ maths, ending with the limit warning when the sample is too old to measure. */
export const carbonWorking = (find: Find): readonly WorkingStep[] => {
  const { fraction, halfLives, ageYears, isMeasurable } = carbonAnswer(find);
  const whole = Math.floor(halfLives);
  const working: WorkingStep[] = [
    { title: 'Fraction left', text: `$\\frac{A}{A_{0}} = \\frac{${find.activity}}{${LIVING_ACTIVITY_BQ_PER_G}} = ${texNumber(fraction)}$` },
    { title: 'Half-lives', text: `$n = \\log_{2}\\frac{A_{0}}{A} = ${texNumber(halfLives)}$, between ${whole} and ${whole + 1} half-lives.` },
    {
      title: 'Age',
      text: `$t = n \\times t_{1/2} = ${texNumber(halfLives)} \\times ${C14_HALF_LIFE_YEARS} = ${texNumber(ageYears)}$ years, between ${fmt(whole * C14_HALF_LIFE_YEARS)} and ${fmt((whole + 1) * C14_HALF_LIFE_YEARS)} years.`,
    },
  ];

  if (!isMeasurable) {
    working.push({ title: 'Limit', text: `${find.activity} Bq per gram is below ${MEASURABLE_LIMIT_BQ_PER_G} Bq per gram, too small to measure reliably. This age cannot be trusted.` });
  }

  return working;
};

/** Points at the first wrong step: the fraction, then the half-lives, then the age. */
export const checkCarbon = (find: Find, guess: CarbonGuess): Verdict => {
  const { fraction, halfLives, ageYears } = carbonAnswer(find);

  if (!isClose(guess.fraction, fraction)) return { tone: 'bad', text: 'Check the fraction left: divide the sample activity by the living activity.' };
  if (!isClose(guess.halfLives, halfLives)) return { tone: 'bad', text: 'Check the half-lives: how many times must you halve 1 to get the fraction left? Use n = log2(1 / fraction).' };
  if (!isClose(guess.age, ageYears)) return { tone: 'bad', text: `Check the age: multiply the number of half-lives by ${C14_HALF_LIFE_YEARS} years.` };

  return { tone: 'ok', text: `Correct: about ${fmt(ageYears)} years old.` };
};
