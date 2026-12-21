import { isRecord } from '../../progress/guards';
import type { ExamRecord } from '../../progress/summary';
import type { Random } from '../../simulation/random';

export type PointLevel = 'A' | 'M' | 'E';

/** Models and points may hold **bold** and $...$ maths. */
export type ExamPart = { readonly question: string; readonly model: string };
export type MarkPoint = { readonly level: PointLevel; readonly text: string };
export type ExamSetQuestion<Topic extends string> = { readonly topic: Topic; readonly name: string; readonly context: string; readonly parts: readonly ExamPart[]; readonly points: readonly MarkPoint[] };

export type Grade = 'Not achieved' | 'Achieved' | 'Merit' | 'Excellence';
export type LevelCount = { readonly ticked: number; readonly total: number };

export type CeoPart = 'C' | 'E' | 'O' | 'X';

/** X sentences hold wrong physics and carry the reason in `why`. */
export type CeoSentence = { readonly part: CeoPart; readonly text: string; readonly why?: string };

export type CeoQuestion = { readonly title: string; readonly question: string; readonly sentences: readonly CeoSentence[] };

/** A student answer with one wrong sentence. Every string may hold **bold** and $...$ maths. */
export type SpotQuestion = { readonly question: string; readonly answer: readonly string[]; readonly bad: number; readonly fix: string };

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
export const pickTimedSet = <Topic extends string>(questions: readonly ExamSetQuestion<Topic>[], topics: readonly Topic[], random: Random = Math.random): ExamSetQuestion<Topic>[] =>
  topics.flatMap((topic) => shuffle(questions.filter((question) => question.topic === topic), random).slice(0, 1));

/** How many sentences went in the part they belong to. */
export const countSorted = (sentences: readonly CeoSentence[], picks: readonly (string | undefined)[]) => sentences.filter((sentence, index) => picks[index] === sentence.part).length;

export const ceoAnswerPart = (question: CeoQuestion, part: string) =>
  question.sentences
    .filter((sentence) => sentence.part === part)
    .map((sentence) => sentence.text)
    .join(' ');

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

const isText = (value: unknown): value is string => typeof value === 'string';
const isGrade = (value: unknown): value is string | number => isText(value) || typeof value === 'number';

/** Keeps each well-formed exam record and ignores the rest. */
export const parseExamHistory = (saved: unknown): ExamRecord[] => {
  if (!Array.isArray(saved)) return [];

  return saved.flatMap((entry: unknown) => {
    if (!isRecord(entry) || !isText(entry.d) || !Array.isArray(entry.q) || !Array.isArray(entry.g)) return [];

    return [{ d: entry.d, timed: entry.timed === true, q: entry.q.filter(isText), g: entry.g.filter(isGrade) }];
  });
};

/** Question number to the best mark count. */
export const parseBuilderBest = (saved: unknown): Record<string, number> => {
  if (!isRecord(saved)) return {};

  return Object.fromEntries(Object.entries(saved).filter((entry): entry is [string, number] => typeof entry[1] === 'number'));
};
