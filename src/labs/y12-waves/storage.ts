import { parseBuilderBest, parseExamHistory } from '../../components/content/examPractice';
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
export const CEO_KEY = `${PREFIX}ceo`;
export const SPOT_KEY = `${PREFIX}spot`;
export const EXAM_LAST_KEY = `${PREFIX}exam-last`;
export const EXAM_HISTORY_KEY = `${PREFIX}exam-hist`;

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

/** The fields of SiteLab.snapshot() in the old site, plus the exam set and answer practice added since. */
export const snapshot = (): LabSnapshot => {
  const ratings = parseRatings(readValue(RATINGS_KEY)) ?? NO_RATINGS;
  const statements = SCOPE_TOPICS.flatMap((topic) => SCOPE[topic].map(({ statement }, position) => ({ id: ratingId(topic, position), text: statement })));

  const ceo = Object.values(parseBuilderBest(readValue(CEO_KEY)));
  const spot = readValue(SPOT_KEY);

  return {
    ...summarizeRatings(ratings, statements),
    quiz: QUIZZES.map(([name, title, outOf]) => [title, bestScore(name), outOf]),
    hist: parseExamHistory(readValue(EXAM_HISTORY_KEY)),
    ceoDone: ceo.length,
    ceoSum: ceo.reduce((total, score) => total + score, 0),
    spot: typeof spot === 'number' ? spot : null,
    rr: Object.keys(parseDone(readValue(REARRANGED_KEY)) ?? {}).length,
  };
};
