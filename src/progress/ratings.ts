import { isRecord } from './guards';
import type { Parse } from './usePersistentState';

/** The old labs save 2 for confident, 1 for getting there and 0 for not yet. */
export type Rating = 0 | 1 | 2;

/** Rating by item id, for example '0.1' or 'atom.0'. The saved value is a JSON object of these. */
export type Ratings = Readonly<Record<string, Rating>>;

export const NO_RATINGS: Ratings = {};

const isRating = (value: unknown): value is Rating => value === 0 || value === 1 || value === 2;

const isRatings = (value: unknown): value is Ratings => isRecord(value) && Object.values(value).every(isRating);

export const parseRatings: Parse<Ratings> = (saved) => (isRatings(saved) ? saved : undefined);
