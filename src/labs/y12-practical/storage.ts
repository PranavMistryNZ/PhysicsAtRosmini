import { parseBestScore } from '../../progress/bestScore';
import { isRecord } from '../../progress/guards';
import { NO_RATINGS, parseRatings, summarizeRatings } from '../../progress/ratings';
import { readValue } from '../../progress/storage';
import type { LabSnapshot } from '../../progress/summary';
import type { Parse } from '../../progress/usePersistentState';
import { defaultValues, MAX_REPEATS } from './investigation/collect';
import { experimentById, EXPERIMENTS } from './investigation/experiments';
import type { ExperimentId, InvestigationState, StepId, WritingId } from './investigation/types';
import { TRANSFORMS, type TransformId } from './plotter';
import { SCOPE, SCOPE_TOPICS, TOPIC_NAMES, ratingId } from './scope';

const PREFIX = 'y12prac-';

/** Saved keys of this lab. Every one matches the ownsKey rule of the catalog. */
export const RATINGS_KEY = `${PREFIX}ratings`;
export const REARRANGED_KEY = `${PREFIX}rr-done`;

export const INVESTIGATION_KEY = `${PREFIX}investigation`;

export type BestScoreName = 'mixed' | 'err' | 'lin' | 'nonlin' | 'hw';

export const bestScoreKey = (name: BestScoreName) => `${PREFIX}best-${name}`;

/** The formula ids the old rearranger marked done. Only the count is read here. */
export const parseDone: Parse<Readonly<Record<string, unknown>>> = (saved) => (isRecord(saved) ? saved : undefined);

const STEP_IDS: readonly StepId[] = ['plan', 'accuracy', 'collect', 'results', 'raw', 'linearise', 'gradient', 'conclude', 'discuss', 'report'];
const WRITING_IDS: readonly WritingId[] = ['rangeLimits', 'controlInDepth', 'techniques', 'comparison', 'unexpected', 'difficulties', 'physics'];
const EXPERIMENT_IDS = EXPERIMENTS.map(({ id }) => id);
const TRANSFORM_IDS = TRANSFORMS.map(({ id }) => id);

const isOneOf = <Id extends string>(ids: readonly Id[], value: unknown): value is Id => ids.some((id) => id === value);
const isArrayOf = <Item>(value: unknown, isItem: (item: unknown) => item is Item): value is Item[] => Array.isArray(value) && value.every(isItem);
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const isString = (value: unknown): value is string => typeof value === 'string';
const isRepeats = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= MAX_REPEATS;
const isWriting = (value: unknown): value is InvestigationState['writing'] => isRecord(value) && Object.entries(value).every(([id, text]) => isOneOf(WRITING_IDS, id) && isString(text));
const isOptional =<Item>(value: unknown, isItem: (item: unknown) => item is Item): value is Item | undefined => value === undefined || isItem(value);

/** A saved investigation, or undefined when any field has the wrong type or an id we do not know. */
export const parseInvestigation: Parse<InvestigationState> = (saved) => {
  if (!isRecord(saved)) return undefined;

  const { experiment, seed, step, ivValues, repeats, collected, excluded, unitFactor, iv, dv, controls, techniques, shape, transform, gradient, gradientUnit, constant, writing, selfMarked } = saved;

  const isValid =
    isOneOf(EXPERIMENT_IDS, experiment) &&
    isNumber(seed) &&
    isOneOf(STEP_IDS, step) &&
    isArrayOf(ivValues, isNumber) &&
    isRepeats(repeats) &&
    typeof collected === 'boolean' &&
    isArrayOf(excluded, isNumber) &&
    isOptional(unitFactor, isString) &&
    isOptional(iv, isString) &&
    isOptional(dv, isString) &&
    isArrayOf(controls, isString) &&
    isArrayOf(techniques, isString) &&
    isOptional(shape, (id): id is TransformId => isOneOf(TRANSFORM_IDS, id)) &&
    isOptional(transform, (id): id is TransformId => isOneOf(TRANSFORM_IDS, id)) &&
    isOptional(gradient, isString) &&
    isOptional(gradientUnit, isString) &&
    isOptional(constant, isString) &&
    isWriting(writing) &&
    isArrayOf(selfMarked, (id): id is WritingId => isOneOf(WRITING_IDS, id));

  if (!isValid) return undefined;

  return { experiment, seed, step, ivValues, repeats, collected, excluded, unitFactor, iv, dv, controls, techniques, shape, transform, gradient, gradientUnit, constant, writing, selfMarked };
};

export const newInvestigation = (experiment: ExperimentId, seed: number): InvestigationState => ({
  experiment,
  seed,
  step: 'plan',
  ivValues: defaultValues(experimentById(experiment)),
  repeats: 1,
  collected: false,
  excluded: [],
  controls: [],
  techniques: [],
  writing: {},
  selfMarked: [],
});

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
