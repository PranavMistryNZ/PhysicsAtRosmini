import { NO_RATINGS, parseRatings, summarizeRatings } from '../../progress/ratings';
import { readValue } from '../../progress/storage';
import type { LabSnapshot } from '../../progress/summary';
import { scopeGroups } from './scope';

/** The only key this lab saves. It matches the ownsKey rule of the catalog. */
export const SCOPE_KEY = 'modern-scope';

/** The same fields and values as SiteLab.snapshot() in the old site. */
export const snapshot = (): LabSnapshot => {
  const ratings = parseRatings(readValue(SCOPE_KEY)) ?? NO_RATINGS;

  return summarizeRatings(
    ratings,
    scopeGroups.flatMap((group) => group.items.map(({ ratingId, text }) => ({ id: ratingId, text }))),
  );
};
