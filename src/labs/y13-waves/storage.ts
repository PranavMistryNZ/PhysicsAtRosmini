import { parseBestScore } from '../../progress/bestScore';
import { isRecord } from '../../progress/guards';
import { NO_RATINGS, parseRatings, summarizeRatings } from '../../progress/ratings';
import { readValue } from '../../progress/storage';
import type { ExamRecord, LabSnapshot } from '../../progress/summary';
import type { Parse } from '../../progress/usePersistentState';
import { scopeGroups } from './scope';

/** Saved keys of this lab. Every one matches the ownsKey rule of the catalog, except the streak. */
export const SCOPE_KEY = 'nx-scope';
export const EXAM_LAST_KEY = 'nx-exam-last';
export const EXAM_HISTORY_KEY = 'nx-exam-hist';
export const CEO_KEY = 'nx-ceo';
export const SPOT_KEY = 'nx-spot';
export const DRAW_KEY = 'nx-draw';
/** The best streak of the harmonics trainer. Saved, but never put in a progress code. */
export const STREAK_KEY = 'nx-streak';

export type BestScoreName = 'mixed' | 'standing' | 'em' | 'doppler';

export const bestScoreKey = (name: BestScoreName) => `nx-best-${name}`;

const isNumber = (value: unknown): value is number => typeof value === 'number';
const isString = (value: unknown): value is string => typeof value === 'string';

/** The best number of sentences sorted correctly, by answer index. */
export type CeoScores = Readonly<Record<string, number>>;

export const NO_CEO: CeoScores = {};
export const NO_DRAW: readonly string[] = [];
export const NO_HISTORY: readonly ExamRecord[] = [];
export const NO_LAST: readonly string[] = [];

export const parseCeo: Parse<CeoScores> = (saved) => (isRecord(saved) ? Object.fromEntries(Object.entries(saved).filter((entry): entry is [string, number] => isNumber(entry[1]))) : undefined);

export const parseSpot: Parse<number> = (saved) => (isNumber(saved) ? saved : undefined);

export const parseStreak: Parse<number> = (saved) => (isNumber(saved) ? saved : undefined);

export const parseDraw: Parse<readonly string[]> = (saved) => (Array.isArray(saved) ? saved.filter(isString) : undefined);

export const parseLast: Parse<readonly string[]> = (saved) => (Array.isArray(saved) ? saved.filter(isString) : undefined);

const isExamRecord = (value: unknown): value is ExamRecord =>
  isRecord(value) && isString(value.d) && Array.isArray(value.q) && value.q.every(isString) && Array.isArray(value.g) && value.g.every((grade) => isString(grade) || isNumber(grade));

export const parseHistory: Parse<readonly ExamRecord[]> = (saved) => (Array.isArray(saved) ? saved.filter(isExamRecord) : undefined);

type QuizEntry = readonly [name: BestScoreName, title: string, outOf: number];

const QUIZZES: readonly QuizEntry[] = [
  ['mixed', 'Mixed challenge', 10],
  ['em', 'Interference quick check', 8],
  ['standing', 'Standing waves quick check', 8],
  ['doppler', 'Doppler quick check', 8],
];

const bestScore = (name: BestScoreName) => parseBestScore(readValue(bestScoreKey(name))) ?? null;

/** The same fields and values as SiteLab.snapshot() in the old site. */
export const snapshot = (): LabSnapshot => {
  const ratings = parseRatings(readValue(SCOPE_KEY)) ?? NO_RATINGS;
  const statements = scopeGroups.flatMap((group) => group.items.map(({ ratingId, text }) => ({ id: ratingId, text })));
  const ceo = Object.values(parseCeo(readValue(CEO_KEY)) ?? NO_CEO);

  return {
    ...summarizeRatings(ratings, statements),
    quiz: QUIZZES.map(([name, title, outOf]) => [title, bestScore(name), outOf]),
    hist: parseHistory(readValue(EXAM_HISTORY_KEY)) ?? NO_HISTORY,
    ceoDone: ceo.length,
    ceoSum: ceo.reduce((sum, score) => sum + score, 0),
    spot: parseSpot(readValue(SPOT_KEY)) ?? null,
    draw: (parseDraw(readValue(DRAW_KEY)) ?? NO_DRAW).length,
  };
};
