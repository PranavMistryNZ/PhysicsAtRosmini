import { parseBuilderBest, parseExamHistory } from '../../components/content/examPractice';
import { NO_RATINGS, parseRatings, summarizeRatings } from '../../progress/ratings';
import { readValue } from '../../progress/storage';
import type { LabSnapshot } from '../../progress/summary';
import { scopeGroups } from './scope';

/** The keys this lab saves. They match the ownsKey rule of the catalog. */
export const SCOPE_KEY = 'modern-scope';
export const EXAM_LAST_KEY = 'modern-exam-last';
export const EXAM_HISTORY_KEY = 'modern-exam-hist';
export const CEO_KEY = 'modern-ceo';
export const SPOT_KEY = 'modern-spot';

/** The same fields and values as SiteLab.snapshot() in the old site. */
export const snapshot = (): LabSnapshot => {
  const ratings = parseRatings(readValue(SCOPE_KEY)) ?? NO_RATINGS;
  const summary = summarizeRatings(
    ratings,
    scopeGroups.flatMap((group) => group.items.map(({ ratingId, text }) => ({ id: ratingId, text }))),
  );
  const best = Object.values(parseBuilderBest(readValue(CEO_KEY)));
  const spot = readValue(SPOT_KEY);

  return {
    ...summary,
    hist: parseExamHistory(readValue(EXAM_HISTORY_KEY)),
    ceoDone: best.length,
    ceoSum: best.reduce((sum, mark) => sum + mark, 0),
    spot: typeof spot === 'number' ? spot : null,
  };
};
