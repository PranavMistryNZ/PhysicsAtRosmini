import type { LabId, LabMeta } from '../labs/catalog';
import { isStarted, type LabSummary } from './summary';

const DAY_MS = 24 * 60 * 60 * 1000;
const STALE_AFTER_MS = 14 * DAY_MS;
const LOW_QUIZ_SHARE = 0.6;
const LABS_SHOWN = 3;

/** Weights that rank labs against each other: a not-yet statement counts double a getting-there one. */
const NOT_YET_WEIGHT = 2;
const LOW_QUIZ_WEIGHT = 0.5;
const STALE_WEIGHT = 0.5;

const QUICK_CHECK_SUFFIX = / quick check$/;

/** A quiz name without the ' quick check' every lab adds. */
export const shortQuizName = (name: string) => name.replace(QUICK_CHECK_SUFFIX, '');

type Summaries = Readonly<Partial<Record<LabId, LabSummary>>>;

export type RevisePick = {
  readonly lab: LabMeta;
  /** The statements the student rated lowest, worst first. */
  readonly weak: readonly string[];
  /** [name, best, out of] for quizzes whose best is under the pass share. */
  readonly lowQuizzes: readonly (readonly [string, number, number])[];
  /** When the lab was last used, only when that was long enough ago to mention. */
  readonly staleSince?: number;
};

type Ranked = { readonly pick: RevisePick; readonly urgency: number };

const rank = (lab: LabMeta, summary: LabSummary, now: number): Ranked => {
  const lowQuizzes = summary.quiz.filter(([, best, outOf]) => best < outOf * LOW_QUIZ_SHARE);
  const isStale = summary.t !== undefined && now - summary.t > STALE_AFTER_MS;
  const ratingGap = (NOT_YET_WEIGHT * summary.not + summary.get) / Math.max(summary.total, 1);
  const urgency = ratingGap + LOW_QUIZ_WEIGHT * lowQuizzes.length + (isStale ? STALE_WEIGHT : 0);

  return { pick: { lab, weak: summary.weak, lowQuizzes, ...(isStale && { staleSince: summary.t }) }, urgency };
};

const hasAdvice = ({ pick }: Ranked) => pick.weak.length > 0 || pick.lowQuizzes.length > 0 || pick.staleSince !== undefined;

/** The labs most worth revising next, from the published summaries alone, most urgent first. */
export const reviseNext = (labs: readonly LabMeta[], summaries: Summaries, now: number): RevisePick[] =>
  labs
    .flatMap((lab) => {
      const summary = summaries[lab.id];
      return isStarted(summary) ? [rank(lab, summary, now)] : [];
    })
    .filter(hasAdvice)
    .toSorted((a, b) => b.urgency - a.urgency)
    .slice(0, LABS_SHOWN)
    .map(({ pick }) => pick);
