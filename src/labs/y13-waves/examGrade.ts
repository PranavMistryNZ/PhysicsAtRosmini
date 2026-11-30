import type { ExamTask, MarkLevel } from './examData';

export type Grade = 'Not achieved' | 'Achieved' | 'Merit' | 'Excellence';

export type LevelCount = { readonly ticked: number; readonly total: number };

export type Marking = { readonly grade: Grade; readonly counts: Readonly<Record<MarkLevel, LevelCount>> };

/** Achieved needs two A points, Merit two M points on top, Excellence every E point. */
export const markQuestion = (points: ExamTask['points'], ticked: ReadonlySet<number>): Marking => {
  const count = (level: MarkLevel): LevelCount => {
    const ofLevel = points.flatMap((point, index) => (point.level === level ? [index] : []));

    return { ticked: ofLevel.filter((index) => ticked.has(index)).length, total: ofLevel.length };
  };
  const counts = { A: count('A'), M: count('M'), E: count('E') };

  if (counts.A.ticked < 2) return { grade: 'Not achieved', counts };
  if (counts.M.ticked < 2) return { grade: 'Achieved', counts };

  return { grade: counts.E.ticked === counts.E.total ? 'Excellence' : 'Merit', counts };
};

export const formatClock = (seconds: number) => `${Math.floor(Math.abs(seconds) / 60)}:${String(Math.abs(seconds) % 60).padStart(2, '0')}`;
