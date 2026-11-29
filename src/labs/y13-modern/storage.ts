import { plainText } from '../../progress/plainText';
import { NO_RATINGS, parseRatings } from '../../progress/ratings';
import { readValue } from '../../progress/storage';
import type { LabSnapshot } from '../../progress/summary';
import { scopeGroups } from './scope';

/** The only key this lab saves. It matches the ownsKey rule of the catalog. */
export const SCOPE_KEY = 'modern-scope';

/** The same fields and values as SiteLab.snapshot() in the old site. */
export const snapshot = (): LabSnapshot => {
  const ratings = parseRatings(readValue(SCOPE_KEY)) ?? NO_RATINGS;
  const statements = scopeGroups.flatMap((group) => group.items.map(({ ratingId, text }) => ({ rating: ratings[ratingId], text: plainText(text) })));

  const weak: string[] = [];
  let conf = 0;
  let get = 0;
  let not = 0;
  for (const { rating, text } of statements) {
    if (rating === 2) conf++;
    else if (rating === 1) {
      get++;
      weak.push(`Getting there: ${text}`);
    } else if (rating === 0) {
      not++;
      weak.unshift(`Not yet: ${text}`);
    }
  }

  return { conf, get, not, total: statements.length, weak };
};
