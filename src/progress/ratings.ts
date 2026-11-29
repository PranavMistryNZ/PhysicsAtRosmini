import { isRecord } from './guards';
import type { Parse } from './usePersistentState';

/** The old labs save 2 for confident, 1 for getting there and 0 for not yet. */
export type Rating = 0 | 1 | 2;

/** Rating by item id, for example '0.1' or 'atom.0'. The saved value is a JSON object of these. */
export type Ratings = Readonly<Record<string, Rating>>;

export const NO_RATINGS: Ratings = {};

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
