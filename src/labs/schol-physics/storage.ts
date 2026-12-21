import { parseBuilderBest, parseExamHistory } from '../../components/content/examPractice';
import { isRecord } from '../../progress/guards';
import { NO_RATINGS, parseRatings, summarizeRatings } from '../../progress/ratings';
import { readValue } from '../../progress/storage';
import type { LabSnapshot } from '../../progress/summary';
import type { Parse } from '../../progress/usePersistentState';
import { allQuestions } from './papers';
import { scopeGroups } from './scope';

/** The keys this lab saves. They match the ownsKey rule of the catalog. */
export const SCOPE_KEY = 'schol-scope';
export const EXAM_LAST_KEY = 'schol-exam-last';
export const EXAM_HISTORY_KEY = 'schol-exam-hist';
export const CEO_KEY = 'schol-ceo';
export const SPOT_KEY = 'schol-spot';

export const SOLVER_KEY = 'schol-solver';

/** Ticked marking points per part, by question id then part id. Each number has bit i set when marking point i is ticked. */
export type SolverProgress = Readonly<Record<string, Readonly<Record<string, number>>>>;

export const NO_PROGRESS: SolverProgress = {};

const isTickMask = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;

/** Keeps each good part mask and ignores the bad ones. */
export const parseSolverProgress: Parse<SolverProgress> = (saved) => {
  if (!isRecord(saved)) return undefined;

  const progress: Record<string, Record<string, number>> = {};
  for (const [questionId, parts] of Object.entries(saved)) {
    if (!isRecord(parts)) continue;
    const masks: Record<string, number> = {};
    for (const [partId, mask] of Object.entries(parts)) {
      if (isTickMask(mask)) masks[partId] = mask;
    }
    progress[questionId] = masks;
  }

  return progress;
};

const countBits = (mask: number) => mask.toString(2).replaceAll('0', '').length;

const solverQuiz = (): NonNullable<LabSnapshot['quiz']>[number] => {
  const progress = parseSolverProgress(readValue(SOLVER_KEY)) ?? NO_PROGRESS;
  const ticked = Object.values(progress)
    .flatMap((parts) => Object.values(parts))
    .reduce((sum, mask) => sum + countBits(mask), 0);
  const total = allQuestions.reduce((sum, { parts }) => sum + parts.reduce((partSum, { marking }) => partSum + marking.length, 0), 0);

  return ['Past-paper solver', ticked === 0 ? null : ticked, total];
};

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
    quiz: [solverQuiz()],
    hist: parseExamHistory(readValue(EXAM_HISTORY_KEY)),
    ceoDone: best.length,
    ceoSum: best.reduce((sum, mark) => sum + mark, 0),
    spot: typeof spot === 'number' ? spot : null,
  };
};
