import { isRecord } from '../../progress/guards';
import { plainText } from '../../progress/plainText';
import { NO_RATINGS, parseRatings } from '../../progress/ratings';
import { readValue } from '../../progress/storage';
import type { LabSnapshot } from '../../progress/summary';
import type { Parse } from '../../progress/usePersistentState';
import { SCOPE, SCOPE_TOPICS, TOPIC_NAMES, ratingId } from './scope';

const PREFIX = 'y12nuc-';

/** Saved keys of this lab. Every one matches the ownsKey rule of the catalog. */
export const RATINGS_KEY = `${PREFIX}ratings`;
export const REARRANGED_KEY = `${PREFIX}rr-done`;

export type BestScoreName = 'mixed' | 'atom' | 'radio' | 'energy';

export const bestScoreKey = (name: BestScoreName) => `${PREFIX}best-${name}`;

export const parseBestScore: Parse<number> = (saved) => (typeof saved === 'number' ? saved : undefined);

/** The formula ids the old rearranger marked done. Only the count is read here. */
export const parseDone: Parse<Readonly<Record<string, unknown>>> = (saved) => (isRecord(saved) ? saved : undefined);

const bestScore = (name: BestScoreName) => parseBestScore(readValue(bestScoreKey(name))) ?? null;

type QuizEntry = readonly [name: BestScoreName, title: string, outOf: number];

const QUIZZES: readonly QuizEntry[] = [
  ['mixed', 'Mixed challenge', 10],
  ...SCOPE_TOPICS.map((topic): QuizEntry => [topic, `${TOPIC_NAMES[topic]} quick check`, 8]),
];

/** The same fields and values as SiteLab.snapshot() in the old site. */
export const snapshot = (): LabSnapshot => {
  const ratings = parseRatings(readValue(RATINGS_KEY)) ?? NO_RATINGS;
  const statements = SCOPE_TOPICS.flatMap((topic) => SCOPE[topic].map(({ statement }, position) => ({ rating: ratings[ratingId(topic, position)], text: plainText(statement) })));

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

  return {
    conf,
    get,
    not,
    total: statements.length,
    weak,
    quiz: QUIZZES.map(([name, title, outOf]) => [title, bestScore(name), outOf]),
    rr: Object.keys(parseDone(readValue(REARRANGED_KEY)) ?? {}).length,
  };
};
