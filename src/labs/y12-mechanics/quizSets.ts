import type { QuizQuestion } from '../../components/content/Quiz';
import { QUESTION_POOL, type QuizTopic } from './quizData';

export type Random = () => number;

export const QUICK_CHECK_SIZE = 8;
export const MIXED_SIZE = 10;

/** The order the old mixed challenge took its questions in, which is not the menu order. */
const MIXED_ORDER: readonly QuizTopic[] = ['launch', 'vec', 'proj', 'thrust', 'orbit', 'dock', 'fuel'];

/** A Fisher-Yates shuffle that leaves the input alone. */
export const shuffle = <T>(items: readonly T[], random: Random = Math.random): T[] => {
  const shuffled = [...items];
  for (let last = shuffled.length - 1; last > 0; last--) {
    const pick = Math.floor(random() * (last + 1));
    [shuffled[last], shuffled[pick]] = [shuffled[pick] as T, shuffled[last] as T];
  }

  return shuffled;
};

/** The options in a new order, with the answer index following the right option. */
const withShuffledOptions = (question: QuizQuestion, random: Random): QuizQuestion => {
  const order = shuffle(
    question.options.map((_, index) => index),
    random,
  );

  return { ...question, options: order.map((index) => question.options[index] as string), answerIndex: order.indexOf(question.answerIndex) };
};

export const buildQuickCheck = (topic: QuizTopic, random: Random = Math.random): QuizQuestion[] =>
  shuffle(QUESTION_POOL[topic], random)
    .slice(0, QUICK_CHECK_SIZE)
    .map((question) => withShuffledOptions(question, random));

/** Takes one question from each topic in turn, so every topic is in the set, then shuffles the set. */
export const buildMixedChallenge = (random: Random = Math.random): QuizQuestion[] => {
  const queues = MIXED_ORDER.map((topic) => shuffle(QUESTION_POOL[topic], random));
  const picked: QuizQuestion[] = [];

  for (let turn = 0; picked.length < MIXED_SIZE; turn++) {
    const next = queues[turn % queues.length]?.shift();
    if (next) picked.push(next);
  }

  return shuffle(picked, random).map((question) => withShuffledOptions(question, random));
};
