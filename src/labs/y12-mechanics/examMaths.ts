import type { MarkLevel, TimedQuestion } from './answerPracticeData';

export type Grade = 'Not achieved' | 'Achieved' | 'Merit' | 'Excellence';

const ACHIEVED_POINTS = 2;
const MERIT_POINTS = 2;

/** Counts of ticked and available marking points at each level. */
export const levelCounts = (question: TimedQuestion, ticked: ReadonlySet<number>) => {
  const count = (level: MarkLevel, onlyTicked: boolean) => question.points.filter((point, index) => point.level === level && (!onlyTicked || ticked.has(index))).length;

  return (['A', 'M', 'E'] as const).map((level) => ({ level, got: count(level, true), of: count(level, false) }));
};

/** Two Achieved points, then two Merit points, then every Excellence point. */
export const gradeOf = (question: TimedQuestion, ticked: ReadonlySet<number>): Grade => {
  const [a, m, e] = levelCounts(question, ticked);
  if (!a || !m || !e || a.got < ACHIEVED_POINTS) return 'Not achieved';
  if (m.got < MERIT_POINTS) return 'Achieved';

  return e.got === e.of ? 'Excellence' : 'Merit';
};

export const clockText = (secondsLeft: number) => {
  const size = Math.abs(secondsLeft);

  return `${Math.floor(size / 60)}:${String(size % 60).padStart(2, '0')}`;
};
