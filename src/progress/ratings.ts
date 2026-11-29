import { isRecord } from './guards';
import { plainText } from './plainText';
import type { Parse } from './usePersistentState';

/** The old labs save 2 for confident, 1 for getting there and 0 for not yet. */
export type Rating = 0 | 1 | 2;

/** Rating by item id, for example '0.1' or 'atom.0'. The saved value is a JSON object of these. */
export type Ratings = Readonly<Record<string, Rating>>;

export const NO_RATINGS: Ratings = {};

/** One "I can..." statement of a lab. The text may hold $...$ maths. */
export type RatedStatement = { readonly id: string; readonly text: string };

/** The ratings counted for a progress summary. Not-yet statements come first in weak, then getting-there ones. */
export const summarizeRatings = (ratings: Ratings, statements: readonly RatedStatement[]) => {
  const weak: string[] = [];
  let conf = 0;
  let get = 0;
  let not = 0;
  for (const { id, text } of statements) {
    const rating = ratings[id];
    if (rating === 2) conf++;
    else if (rating === 1) {
      get++;
      weak.push(`Getting there: ${plainText(text)}`);
    } else if (rating === 0) {
      not++;
      weak.unshift(`Not yet: ${plainText(text)}`);
    }
  }

  return { conf, get, not, total: statements.length, weak };
};

const isRating = (value: unknown): value is Rating => value === 0 || value === 1 || value === 2;

/** Keeps each good rating and ignores the bad ones, so one bad value never costs the student the rest. */
export const parseRatings: Parse<Ratings> = (saved) => {
  if (!isRecord(saved)) return undefined;

  const ratings: Record<string, Rating> = {};
  for (const [id, rating] of Object.entries(saved)) {
    if (isRating(rating)) ratings[id] = rating;
  }

  return ratings;
};
