import { fmt } from '../../simulation/format';
import type { Random } from '../../simulation/random';
import { parseQuantity, texNumber } from '../../simulation/texNumber';
import type { Verdict } from './decayEquations';
import { GRAPH_HALF_LIVES, amountLeft, halfLivesElapsed, isCloseEnough } from './physics';

export type EstimateMode = 'remaining' | 'time';

export type EstimateIsotope = { readonly name: string; readonly halfLife: number; readonly unit: string };

const ESTIMATE_ISOTOPES: readonly [EstimateIsotope, ...EstimateIsotope[]] = [
  { name: 'Iodine-131', halfLife: 8, unit: 'days' },
  { name: 'Technetium-99m', halfLife: 6, unit: 'hours' },
  { name: 'Phosphorus-32', halfLife: 14, unit: 'days' },
  { name: 'Cobalt-60', halfLife: 5.3, unit: 'years' },
  { name: 'Strontium-90', halfLife: 29, unit: 'years' },
  { name: 'Radon-222', halfLife: 3.8, unit: 'days' },
];

const STARTS_BQ = [200, 400, 600, 800, 1000] as const;
const LARGEST_WHOLE_HALF_LIVES = GRAPH_HALF_LIVES - 1;
const SMALLEST_FRACTION_TENTHS = 2;
const FRACTION_CHOICES = 7;

export type EstimateQuestion = {
  readonly isotope: EstimateIsotope;
  /** Starting activity in becquerels. */
  readonly start: number;
  /** In the isotope's unit, never a whole number of half-lives. */
  readonly time: number;
  readonly mode: EstimateMode;
};

/** A point on the decay curve at a whole number of half-lives. */
type CurvePoint = { readonly halfLives: number; readonly time: number; readonly amount: number };

type Bracket = { readonly before: CurvePoint; readonly after: CurvePoint };

const pick = <Item>(items: readonly [Item, ...Item[]], random: Random) => items[Math.floor(random() * items.length)] ?? items[0];

export const newEstimate = (mode: EstimateMode, random: Random = Math.random): EstimateQuestion => {
  const isotope = pick(ESTIMATE_ISOTOPES, random);
  const wholeHalfLives = Math.floor(random() * (LARGEST_WHOLE_HALF_LIVES + 1));
  const tenths = SMALLEST_FRACTION_TENTHS + Math.floor(random() * FRACTION_CHOICES);
  const time = Math.round((wholeHalfLives + tenths / 10) * isotope.halfLife * 10) / 10;

  return { isotope, start: pick(STARTS_BQ, random), time, mode };
};

export const remainingActivity = ({ start, time, isotope }: EstimateQuestion) => amountLeft(start, time, isotope.halfLife);

/** The two whole half-lives either side of the question's time, with the activity at each. */
export const bracketOf = (question: EstimateQuestion): Bracket => {
  const { start, time, isotope } = question;
  const before = Math.floor(halfLivesElapsed(time, isotope.halfLife));
  const point = (halfLives: number): CurvePoint => ({ halfLives, time: halfLives * isotope.halfLife, amount: amountLeft(start, halfLives * isotope.halfLife, isotope.halfLife) });

  return { before: point(before), after: point(before + 1) };
};

/** The reasoning and exact answer, as text with $..$ maths. */
export const estimateWorking = (question: EstimateQuestion): readonly string[] => {
  const { start, time, isotope, mode } = question;
  const { before, after } = bracketOf(question);
  const halfLives = halfLivesElapsed(time, isotope.halfLife);
  const bracketing = `${before.halfLives} and ${after.halfLives} half-lives`;

  if (mode === 'remaining') {
    return [
      `Half-lives passed: $n = \\frac{t}{t_{1/2}} = \\frac{${time}}{${isotope.halfLife}} = ${texNumber(halfLives)}$, between ${bracketing}.`,
      `After ${before.halfLives} half-lives: $${texNumber(before.amount)}$ Bq. After ${after.halfLives}: $${texNumber(after.amount)}$ Bq. The answer lies between them.`,
      `Exact: $A = A_{0}\\left(\\tfrac{1}{2}\\right)^{n} = ${start} \\times \\left(\\tfrac{1}{2}\\right)^{${texNumber(halfLives)}} = ${texNumber(remainingActivity(question))}$ Bq`,
    ];
  }

  return [
    `The activity fell from ${start} Bq to $${texNumber(remainingActivity(question))}$ Bq, a fraction $${texNumber(remainingActivity(question) / start)}$.`,
    `That is between $\\tfrac{1}{${2 ** before.halfLives}}$ and $\\tfrac{1}{${2 ** after.halfLives}}$, so between ${bracketing}: the time is between ${fmt(before.time)} and ${fmt(after.time)} ${isotope.unit}.`,
    `Exact: $n = \\log_{2}\\frac{A_{0}}{A} = ${texNumber(halfLives)}$, so $t = n \\times t_{1/2} = ${texNumber(time)}$ ${isotope.unit}`,
  ];
};

/** Checks the typed estimate: the right range first (the Merit reasoning), then close to the exact value. */
export const checkEstimate = (question: EstimateQuestion, answerText: string): Verdict => {
  const answer = parseQuantity(answerText);
  if (!(answer > 0)) return { tone: 'bad', text: 'Enter your estimate as a number.' };

  const { before, after } = bracketOf(question);
  const { mode, isotope } = question;
  const exact = mode === 'remaining' ? remainingActivity(question) : question.time;
  const [low, high] = mode === 'remaining' ? [after.amount, before.amount] : [before.time, after.time];
  const unit = mode === 'remaining' ? 'Bq' : isotope.unit;
  const range = `between ${fmt(low)} and ${fmt(high)} ${unit}`;

  if (answer < low || answer > high) {
    return { tone: 'bad', text: `The time is between ${before.halfLives} and ${after.halfLives} half-lives, so the answer must lie ${range}. Yours does not.` };
  }

  if (!isCloseEnough(answer, exact)) {
    return { tone: 'info', text: `In the right range (${range}), but not close enough. Work out the number of half-lives exactly, then use A = A0 x (1/2)^n or its rearrangement.` };
  }

  return { tone: 'ok', text: `Correct: about ${fmt(exact)} ${unit}, which lies ${range}.` };
};
