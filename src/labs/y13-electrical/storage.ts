import { isRecord } from '../../progress/guards';
import { NO_RATINGS, parseRatings, summarizeRatings } from '../../progress/ratings';
import { readValue } from '../../progress/storage';
import type { ExamRecord, LabSnapshot } from '../../progress/summary';
import { scopeGroups } from './scope';

/** The keys this lab saves. They match the ownsKey rule of the catalog. */
export const SCOPE_KEY = 'emag-scope';
export const EXAM_LAST_KEY = 'emag-exam-last';
export const EXAM_HISTORY_KEY = 'emag-exam-hist';
export const CEO_KEY = 'emag-ceo';
export const SPOT_KEY = 'emag-spot';

const isText = (value: unknown): value is string => typeof value === 'string';
const isGrade = (value: unknown): value is string | number => isText(value) || typeof value === 'number';

/** Keeps each well-formed exam record and ignores the rest. */
export const parseExamHistory = (saved: unknown): ExamRecord[] => {
  if (!Array.isArray(saved)) return [];

  return saved.flatMap((entry: unknown) => {
    if (!isRecord(entry) || !isText(entry.d) || !Array.isArray(entry.q) || !Array.isArray(entry.g)) return [];

    return [{ d: entry.d, timed: entry.timed === true, q: entry.q.filter(isText), g: entry.g.filter(isGrade) }];
  });
};

/** Question number to the best mark count. */
export const parseBuilderBest = (saved: unknown): Record<string, number> => {
  if (!isRecord(saved)) return {};

  return Object.fromEntries(Object.entries(saved).filter((entry): entry is [string, number] => typeof entry[1] === 'number'));
};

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
