import { labs, type LabId } from '../labs/catalog';
import { isRecord } from './guards';
import { plainText } from './plainText';
import { readValue } from './storage';

export const SUMMARY_PREFIX = 'site-sum-';

/** One self-marked exam set. */
export type ExamRecord = {
  readonly d: string;
  readonly timed?: boolean;
  readonly q: readonly string[];
  readonly g: readonly (string | number)[];
};

/** What a lab reports about its saved data. Same fields as SiteLab.snapshot() in the old site. */
export type LabSnapshot = {
  readonly total: number;
  readonly conf: number;
  readonly get: number;
  readonly not: number;
  readonly weak?: readonly string[];
  /** [name, best score, out of]. Best is null until the quiz has been taken. */
  readonly quiz?: readonly (readonly [string, number | null, number])[];
  readonly hist?: readonly ExamRecord[];
  readonly ceoDone?: number;
  readonly ceoSum?: unknown;
  readonly spot?: number | null;
  readonly draw?: number;
  readonly rr?: number;
};

/** The short summary published as site-sum-<lab id> for My progress and the teacher page. */
export type LabSummary = {
  readonly id: LabId;
  readonly total: number;
  readonly conf: number;
  readonly get: number;
  readonly not: number;
  readonly weak: readonly string[];
  readonly quiz: readonly (readonly [string, number, number])[];
  readonly quizN: number;
  readonly exams: readonly ExamRecord[];
  readonly ceo: readonly [number, unknown] | null;
  readonly spot: number | null;
  readonly draw: number;
  readonly rr: number;
  /** When it was published, in ms. Absent on codes made by the oldest versions. */
  readonly t?: number;
};

const WEAK_LIMIT = 3;
const EXAMS_KEPT = 3;

export const summaryKey = (id: LabId) => `${SUMMARY_PREFIX}${id}`;

export const summaryFrom = (id: LabId, snapshot: LabSnapshot): LabSummary => {
  const quiz = snapshot.quiz ?? [];

  return {
    id,
    total: snapshot.total | 0,
    conf: snapshot.conf | 0,
    get: snapshot.get | 0,
    not: snapshot.not | 0,
    weak: (snapshot.weak ?? []).slice(0, WEAK_LIMIT).map(plainText),
    quiz: quiz.flatMap(([name, best, outOf]) => (best == null ? [] : [[plainText(name), best, outOf] as const])),
    quizN: quiz.length,
    exams: (snapshot.hist ?? []).slice(-EXAMS_KEPT),
    ceo: snapshot.ceoDone ? [snapshot.ceoDone, snapshot.ceoSum] : null,
    spot: snapshot.spot ?? null,
    draw: snapshot.draw || 0,
    rr: snapshot.rr || 0,
  };
};

/** Whether the student has recorded anything for the lab. */
export const isStarted = (summary: LabSummary | undefined): summary is LabSummary => {
  if (!summary) return false;

  const recorded =
    summary.conf + summary.get + summary.not + summary.quiz.length + summary.exams.length + (summary.ceo ? 1 : 0) + (summary.spot != null ? 1 : 0) + summary.draw + summary.rr;

  return recorded > 0;
};

const isNumber = (value: unknown): value is number => typeof value === 'number';
const isString = (value: unknown): value is string => typeof value === 'string';
const isListOf = <T>(value: unknown, isItem: (item: unknown) => item is T): value is readonly T[] => Array.isArray(value) && value.every(isItem);

const isQuizBest = (value: unknown): value is readonly [string, number, number] =>
  Array.isArray(value) && value.length === 3 && isString(value[0]) && isNumber(value[1]) && isNumber(value[2]);

const isGrade = (value: unknown): value is string | number => isString(value) || isNumber(value);

const isExamRecord = (value: unknown): value is ExamRecord =>
  isRecord(value) &&
  isString(value.d) &&
  (value.timed === undefined || typeof value.timed === 'boolean') &&
  isListOf(value.q, isString) &&
  isListOf(value.g, isGrade);

/** The ceo field is [how many answers were built, a lab-specific sum] or null. */
const isCeo = (value: unknown): value is LabSummary['ceo'] => value === null || (Array.isArray(value) && value.length === 2 && isNumber(value[0]));

/** Saved data can come from a pasted code, so check every part the report and My progress read. */
export const isLabSummary = (value: unknown): value is LabSummary =>
  isRecord(value) &&
  isString(value.id) &&
  [value.total, value.conf, value.get, value.not, value.quizN, value.draw, value.rr].every(isNumber) &&
  (value.spot === null || isNumber(value.spot)) &&
  (value.t === undefined || isNumber(value.t)) &&
  isListOf(value.weak, isString) &&
  isListOf(value.quiz, isQuizBest) &&
  isListOf(value.exams, isExamRecord) &&
  isCeo(value.ceo);

/** Published summaries by lab id. Labs with nothing published are absent. */
export const readSummaries = (): Partial<Record<LabId, LabSummary>> => {
  const summaries: Partial<Record<LabId, LabSummary>> = {};

  for (const { id } of labs) {
    const saved = readValue(summaryKey(id));
    if (isLabSummary(saved)) summaries[id] = saved;
  }

  return summaries;
};
