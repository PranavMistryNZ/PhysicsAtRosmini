import type { Ratings } from '../../progress/ratings';
import type { ScopeGroup, ScopeItem } from './ScopeChecklist';

const WEAKEST = 3;

export type WeakSpot = ScopeItem & { readonly color?: string; readonly rating: 0 | 1 };

/** The rated statements below Confident, lowest rating first, as many as the revision list shows. */
export const weakSpots = (groups: readonly ScopeGroup[], ratings: Ratings): WeakSpot[] =>
  groups
    .flatMap((group) => group.items.map((item) => ({ ...item, color: group.color, rating: ratings[item.ratingId] })))
    .flatMap((item) => (item.rating === 0 || item.rating === 1 ? [{ ...item, rating: item.rating }] : []))
    .sort((a, b) => a.rating - b.rating)
    .slice(0, WEAKEST);

export const isRated = (groups: readonly ScopeGroup[], ratings: Ratings) => groups.some((group) => group.items.some((item) => ratings[item.ratingId] !== undefined));

export const isAllRated = (groups: readonly ScopeGroup[], ratings: Ratings) => groups.every((group) => group.items.every((item) => ratings[item.ratingId] !== undefined));
