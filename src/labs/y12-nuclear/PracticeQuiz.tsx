import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Quiz } from '../../components/content/Quiz';
import { usePersistentState } from '../../progress/usePersistentState';
import type { QuizTopic } from './quizData';
import { MIXED_SIZE, QUICK_CHECK_SIZE, buildMixedChallenge, buildQuickCheck } from './quizSets';
import { bestScoreKey, parseBestScore } from './storage';

const NO_BEST_SCORE = 0;

export type PracticeQuizProps = {
  /** A topic gives its quick check. 'mixed' gives the challenge from all three topics. */
  readonly name: QuizTopic | 'mixed';
};

/** A fresh random set of questions. The best score is saved only when it beats the old one. */
export const PracticeQuiz = ({ name }: PracticeQuizProps) => {
  const [round, setRound] = useState(0);
  const [questions, setQuestions] = useState(() => (name === 'mixed' ? buildMixedChallenge() : buildQuickCheck(name)));
  const [best, setBest] = usePersistentState(bestScoreKey(name), parseBestScore, NO_BEST_SCORE);
  const size = name === 'mixed' ? MIXED_SIZE : QUICK_CHECK_SIZE;

  const newSet = () => {
    setQuestions(name === 'mixed' ? buildMixedChallenge() : buildQuickCheck(name));
    setRound((current) => current + 1);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1 }}>
        <Typography>
          Best score: {best} / {size}
        </Typography>
        <Button variant="contained" size="small" onClick={newSet}>
          New set
        </Button>
      </Box>
      <Quiz key={round} questions={questions} onComplete={(score) => score > best && setBest(score)} />
    </Box>
  );
};
