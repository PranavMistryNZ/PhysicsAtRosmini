import { fmt } from '../../simulation/format';
import { amountLeft, halfLivesElapsed } from './physics';
import { parseQuantity, texNumber } from '../../simulation/texNumber';

export type Random = () => number;

export const MIN_HALF_LIFE_S = 2;
export const MAX_HALF_LIFE_S = 12;
export const MIN_NUCLEI = 100;
export const MAX_NUCLEI = 900;
/** The lab stops after this many half-lives. */
export const LAB_HALF_LIVES = 6;
export const HISTORY_INTERVAL_S = 0.2;

/** The chance one nucleus decays in a short time. */
export const decayChance = (halfLife: number, seconds: number) => 1 - Math.exp((-Math.LN2 / halfLife) * seconds);

/** Decays some of the nuclei in place: true is still undecayed. */
export const decayStep = (alive: boolean[], halfLife: number, seconds: number, random: Random = Math.random) => {
  const chance = decayChance(halfLife, seconds);

  alive.forEach((isAlive, index) => {
    if (isAlive && random() < chance) alive[index] = false;
  });
};

export const countAlive = (alive: readonly boolean[]) => alive.filter(Boolean).length;

export const labDuration = (halfLife: number) => LAB_HALF_LIVES * halfLife;

const NO_INPUT_MESSAGE = 'Enter a starting amount, a half-life and a time.';
const LARGEST_STEPPED_HALF_LIVES = 10;
const LARGEST_FRACTION_HALF_LIVES = 20;

/** The lines of working for the half-life calculator, as text with $..$ maths, or the reason there is none. */
export const halfLifeWorking = (startText: string, halfLifeText: string, timeText: string): readonly string[] => {
  const start = parseQuantity(startText);
  const halfLife = parseQuantity(halfLifeText);
  const time = parseQuantity(timeText);
  if (!(start > 0 && halfLife > 0 && time >= 0)) return [NO_INPUT_MESSAGE];

  const halfLives = halfLivesElapsed(time, halfLife);
  const left = amountLeft(start, time, halfLife);
  const isWhole = Number.isInteger(halfLives);
  const lines = [
    `Number of half-lives: $n = \\frac{t}{t_{1/2}} = \\frac{${time}}{${halfLife}} = ${texNumber(halfLives)}$`,
    `Left: $N = N_{0}\\left(\\tfrac{1}{2}\\right)^{n} = ${start} \\times \\left(\\tfrac{1}{2}\\right)^{${texNumber(halfLives)}} = ${texNumber(left)}$`,
  ];

  if (isWhole && halfLives <= LARGEST_STEPPED_HALF_LIVES) {
    const steps = Array.from({ length: halfLives + 1 }, (_step, index) => fmt(start / 2 ** index));
    lines.push(`Step by step: ${steps.join(' → ')}`);
  }

  const fraction = isWhole && halfLives <= LARGEST_FRACTION_HALF_LIVES ? `1/${2 ** halfLives}` : fmt(left / start);
  lines.push(`Fraction left: ${fraction} · decayed: $${texNumber(start - left)}$`);

  return lines;
};
