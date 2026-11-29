import { PracticeQuiz as SharedPracticeQuiz } from '../../components/content/PracticeQuiz';
import type { QuizTopic } from './quizData';
import { MIXED_SIZE, QUICK_CHECK_SIZE, buildMixedChallenge, buildQuickCheck } from './quizSets';
import { bestScoreKey } from './storage';

export type PracticeQuizProps = {
  /** A topic gives its quick check. 'mixed' gives the challenge from all three topics. */
  readonly name: QuizTopic | 'mixed';
};

export const PracticeQuiz = ({ name }: PracticeQuizProps) =>
  name === 'mixed' ? (
    <SharedPracticeQuiz storageKey={bestScoreKey(name)} size={MIXED_SIZE} createQuestions={buildMixedChallenge} />
  ) : (
    <SharedPracticeQuiz storageKey={bestScoreKey(name)} size={QUICK_CHECK_SIZE} createQuestions={() => buildQuickCheck(name)} />
  );
