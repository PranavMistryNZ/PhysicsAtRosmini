import type { QuizQuestion } from '../../components/content/Quiz';
import { QUESTION_POOL, type QuizTopic } from './quizData';

export type Random = () => number;

export const QUICK_CHECK_SIZE = 8;
export const MIXED_SIZE = 10;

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

const TOPICS = ['standing', 'em', 'doppler'] as const satisfies readonly QuizTopic[];

const TOPIC_TAG: Readonly<Record<QuizTopic, string>> = { standing: 'Standing waves', em: 'Interference', doppler: 'Doppler' };

/** The old page showed the topic after the question text, so the mixed challenge ends each prompt with it. */
const withTopicTag = (question: QuizQuestion, topic: QuizTopic): QuizQuestion => ({ ...question, prompt: `${question.prompt} **${TOPIC_TAG[topic].toUpperCase()}**` });

/** Draws from the questions of all three topics together, as the old mixed challenge did. */
export const buildMixedChallenge = (random: Random = Math.random): QuizQuestion[] =>
  shuffle(
    TOPICS.flatMap((topic) => QUESTION_POOL[topic].map((question) => withTopicTag(question, topic))),
    random,
  )
    .slice(0, MIXED_SIZE)
    .map((question) => withShuffledOptions(question, random));
