import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { parseBestScore } from '../../progress/bestScore';
import { usePersistentState } from '../../progress/usePersistentState';
import { Quiz, type QuizQuestion } from './Quiz';

const NO_BEST_SCORE = 0;

export type PracticeQuizProps = {
  /** Where the best score is saved. */
  readonly storageKey: string;
  /** How many questions a set holds, the best score is out of this. */
  readonly size: number;
  /** Builds a fresh set of questions. */
  readonly createQuestions: () => readonly QuizQuestion[];
};

/** A fresh random set of questions. The best score is saved only when it beats the old one. */
export const PracticeQuiz = ({ storageKey, size, createQuestions }: PracticeQuizProps) => {
  const [round, setRound] = useState(0);
  const [questions, setQuestions] = useState(createQuestions);
  const [best, setBest] = usePersistentState(storageKey, parseBestScore, NO_BEST_SCORE);

  const newSet = () => {
    setQuestions(createQuestions());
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
