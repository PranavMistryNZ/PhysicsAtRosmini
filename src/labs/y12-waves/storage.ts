import { parseBestScore } from '../../progress/bestScore';
import { isRecord } from '../../progress/guards';
import { NO_RATINGS, parseRatings, summarizeRatings } from '../../progress/ratings';
import { readValue } from '../../progress/storage';
import type { LabSnapshot } from '../../progress/summary';
import type { Parse } from '../../progress/usePersistentState';
import { SCOPE, SCOPE_TOPICS, TOPIC_NAMES, ratingId } from './scope';

const PREFIX = 'y12waves-';

/** Saved keys of this lab. Every one matches the ownsKey rule of the catalog. */
export const RATINGS_KEY = `${PREFIX}ratings`;
export const REARRANGED_KEY = `${PREFIX}rr-done`;

export type BestScoreName = 'mixed' | 'wave' | 'mirror' | 'refr';

export const bestScoreKey = (name: BestScoreName) => `${PREFIX}best-${name}`;

/** The extended answers: written text under `ex-<id>`, ticked model-answer points under `exm-<id>`. */
export const answerKey = (id: string) => `${PREFIX}ex-${id}`;
export const pointsKey = (id: string) => `${PREFIX}exm-${id}`;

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
  const statements = SCOPE_TOPICS.flatMap((topic) => SCOPE[topic].map(({ statement }, position) => ({ id: ratingId(topic, position), text: statement })));

  return {
    ...summarizeRatings(ratings, statements),
    quiz: QUIZZES.map(([name, title, outOf]) => [title, bestScore(name), outOf]),
    rr: Object.keys(parseDone(readValue(REARRANGED_KEY)) ?? {}).length,
  };
};
