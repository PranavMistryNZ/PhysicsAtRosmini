import type { Ratings } from '../../progress/ratings';
import type { Random } from '../../simulation/random';
import type { CeoQuestion, CeoSentence } from './ceoQuestions';
import type { ExamSetQuestion, ExamTopic, MarkPoint, PointLevel } from './examQuestions';
import { scopeGroups } from './scope';

export type Grade = 'Not achieved' | 'Achieved' | 'Merit' | 'Excellence';

export const EXAM_TOPICS: readonly ExamTopic[] = ['dc', 'cap', 'ind', 'ac'];
export const TOPIC_NAMES: Readonly<Record<ExamTopic, string>> = { dc: 'DC circuits', cap: 'Capacitors', ind: 'Induction and inductors', ac: 'AC circuits' };

/** A Fisher-Yates shuffle that leaves the input alone. */
export const shuffle = <T>(items: readonly T[], random: Random = Math.random): T[] => {
  const shuffled = [...items];
  for (let last = shuffled.length - 1; last > 0; last--) {
    const pick = Math.floor(random() * (last + 1));
    [shuffled[last], shuffled[pick]] = [shuffled[pick] as T, shuffled[last] as T];
  }

  return shuffled;
};

/** One question from each topic, in topic order. */
export const pickTimedSet = (questions: readonly ExamSetQuestion[], random: Random = Math.random): ExamSetQuestion[] =>
  EXAM_TOPICS.flatMap((topic) => shuffle(questions.filter((question) => question.topic === topic), random).slice(0, 1));

/** How many sentences went in the part they belong to. */
export const countSorted = (sentences: readonly CeoSentence[], picks: readonly (string | undefined)[]) => sentences.filter((sentence, index) => picks[index] === sentence.part).length;

export const ceoAnswerPart = (question: CeoQuestion, part: string) =>
  question.sentences
    .filter((sentence) => sentence.part === part)
    .map((sentence) => sentence.text)
    .join(' ');

export type LevelCount = { readonly ticked: number; readonly total: number };

export const countLevel = (points: readonly MarkPoint[], ticks: readonly boolean[], level: PointLevel): LevelCount => ({
  ticked: points.filter((point, index) => point.level === level && ticks[index]).length,
  total: points.filter((point) => point.level === level).length,
});

/** Two Achieved points, then two Merit points, then every Excellence point. */
export const gradeFor = (points: readonly MarkPoint[], ticks: readonly boolean[]): Grade => {
  const { A, M, E } = { A: countLevel(points, ticks, 'A'), M: countLevel(points, ticks, 'M'), E: countLevel(points, ticks, 'E') };
  if (A.ticked < 2) return 'Not achieved';
  if (M.ticked < 2) return 'Achieved';

  return E.ticked === E.total ? 'Excellence' : 'Merit';
};

const WEAKEST = 3;

export type WeakSpot = { readonly ratingId: string; readonly text: string; readonly to: string; readonly color?: string; readonly rating: 0 | 1 };

/** The rated statements below Confident, lowest rating first, as many as the revision list shows. */
export const weakSpots = (ratings: Ratings): WeakSpot[] =>
  scopeGroups
    .flatMap((group) => group.items.map((item) => ({ ...item, color: group.color, rating: ratings[item.ratingId] })))
    .flatMap((item) => (item.rating === 0 || item.rating === 1 ? [{ ...item, rating: item.rating }] : []))
    .sort((a, b) => a.rating - b.rating)
    .slice(0, WEAKEST);

export const isRated = (ratings: Ratings) => scopeGroups.some((group) => group.items.some((item) => ratings[item.ratingId] !== undefined));

export const isAllRated = (ratings: Ratings) => scopeGroups.every((group) => group.items.every((item) => ratings[item.ratingId] !== undefined));
