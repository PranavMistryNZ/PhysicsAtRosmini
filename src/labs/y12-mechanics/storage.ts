import { parseBestScore } from '../../progress/bestScore';
import { isRecord } from '../../progress/guards';
import { NO_RATINGS, parseRatings, summarizeRatings } from '../../progress/ratings';
import { StorageError, readValue, replaceAll } from '../../progress/storage';
import type { ExamRecord, LabSnapshot } from '../../progress/summary';
import type { Parse } from '../../progress/usePersistentState';
import { SCOPE, SCOPE_TOPICS, TOPIC_NAMES, ratingId } from './scope';

const PREFIX = 'y12mech-';

/** Saved keys of this lab. Every one matches the ownsKey rule of the catalog. */
export const RATINGS_KEY = `${PREFIX}ratings`;
export const ORDER_KEY = `${PREFIX}order-2026`;
export const REARRANGED_KEY = `${PREFIX}rr-done`;
export const CEO_KEY = `${PREFIX}ceo`;
export const SPOT_KEY = `${PREFIX}spot`;
export const EXAM_LAST_KEY = `${PREFIX}exam-last`;
export const EXAM_HISTORY_KEY = `${PREFIX}exam-hist`;

export type BestScoreName = 'mixed' | (typeof SCOPE_TOPICS)[number];

export const bestScoreKey = (name: BestScoreName) => `${PREFIX}best-${name}`;

/** Where each rating of the old topic order now lives: the old launch.N ids were split over three topics. */
const MOVED_RATINGS: Readonly<Record<string, string>> = {
  'launch.0': 'vec.0',
  'launch.1': 'launch.0',
  'launch.2': 'launch.1',
  'launch.3': 'proj.0',
  'launch.4': 'proj.1',
  'launch.5': 'launch.4',
  'launch.6': 'launch.2',
  'launch.7': 'vec.1',
  'launch.8': 'launch.3',
};

/**
 * Moves ratings saved under the old topic order to the new ids, once: when order-2026 is not set.
 * Both keys are written as one step, so a refused write leaves the old ratings as they were.
 * A progress code loaded later that has no order-2026 is moved the same way, as the old page did on its next load.
 */
let isMigrating = false;

export const migrateRatings = () => {
  if (isMigrating || readValue(ORDER_KEY)) return;

  const saved = readValue(RATINGS_KEY);
  const old: Record<string, unknown> = isRecord(saved) ? saved : {};
  const ratings = { ...old };
  for (const oldId of Object.keys(MOVED_RATINGS)) delete ratings[oldId];
  for (const [oldId, newId] of Object.entries(MOVED_RATINGS)) {
    if (old[oldId] !== undefined) ratings[newId] = old[oldId];
  }

  // replaceAll notifies before it throws: the guard stops the lab's own listener retrying inside that notification.
  isMigrating = true;
  try {
    replaceAll(
      [],
      new Map([
        [RATINGS_KEY, JSON.stringify(ratings)],
        [ORDER_KEY, JSON.stringify(true)],
      ]),
    );
  } catch (error) {
    // A refused write leaves the old values, so a later call tries again.
    if (!(error instanceof StorageError)) throw error;
  } finally {
    isMigrating = false;
  }
};

/** The formula ids the old rearranger marked done. Only the count is read here. */
export const parseDone: Parse<Readonly<Record<string, unknown>>> = (saved) => (isRecord(saved) ? saved : undefined);

const bestScore = (name: BestScoreName) => parseBestScore(readValue(bestScoreKey(name))) ?? null;

type QuizEntry = readonly [name: BestScoreName, title: string, outOf: number];

const QUIZZES: readonly QuizEntry[] = [
  ['mixed', 'Mixed challenge', 10],
  ...SCOPE_TOPICS.map((topic): QuizEntry => [topic, `${TOPIC_NAMES[topic]} quick check`, 8]),
];

const isExamRecord = (value: unknown): value is ExamRecord => isRecord(value) && typeof value['d'] === 'string' && Array.isArray(value['q']) && Array.isArray(value['g']);

/** The best sentence count of each CEO answer, by question position. */
export const parseCeoScores: Parse<Readonly<Record<string, number>>> = (saved) => {
  if (!isRecord(saved)) return undefined;

  return Object.fromEntries(Object.entries(saved).filter((entry): entry is [string, number] => typeof entry[1] === 'number'));
};

export const parseSpotScore: Parse<number> = (saved) => (typeof saved === 'number' ? saved : undefined);

export const parseExamLast: Parse<readonly string[]> = (saved) => (Array.isArray(saved) && saved.every((line) => typeof line === 'string') ? saved : undefined);

export const parseExamHistory: Parse<readonly ExamRecord[]> = (saved) => (Array.isArray(saved) ? saved.filter(isExamRecord) : undefined);

/** The answers built so far: the best sentence count of each CEO answer. */
const ceoScores = (): number[] => {
  const saved = readValue(CEO_KEY);

  return isRecord(saved) ? Object.values(saved).filter((score) => typeof score === 'number') : [];
};

/** The same fields and values as SiteLab.snapshot() in the old site. */
export const snapshot = (): LabSnapshot => {
  migrateRatings();

  const ratings = parseRatings(readValue(RATINGS_KEY)) ?? NO_RATINGS;
  const statements = SCOPE_TOPICS.flatMap((topic) => SCOPE[topic].map(({ statement }, position) => ({ id: ratingId(topic, position), text: statement })));
  const history = readValue(EXAM_HISTORY_KEY);
  const spot = readValue(SPOT_KEY);
  const ceo = ceoScores();

  return {
    ...summarizeRatings(ratings, statements),
    quiz: QUIZZES.map(([name, title, outOf]) => [title, bestScore(name), outOf]),
    hist: Array.isArray(history) ? history.filter(isExamRecord) : [],
    ceoDone: ceo.length,
    ceoSum: ceo.reduce((total, score) => total + score, 0),
    spot: typeof spot === 'number' ? spot : null,
    rr: Object.keys(parseDone(readValue(REARRANGED_KEY)) ?? {}).length,
  };
};
