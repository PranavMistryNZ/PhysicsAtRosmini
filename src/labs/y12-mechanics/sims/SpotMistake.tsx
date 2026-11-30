import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { usePersistentState } from '../../../progress/usePersistentState';
import { SPOT_QUESTIONS } from '../answerPracticeData';
import { shuffle } from '../quizSets';
import { parseSpotScore, SPOT_KEY } from '../storage';
import { RichLine } from './RichLine';

const newOrder = () => shuffle(SPOT_QUESTIONS.map((_, index) => index));

export const SpotMistake = () => {
  const [order, setOrder] = useState(newOrder);
  const [step, setStep] = useState(0);
  const [foundFirstTime, setFoundFirstTime] = useState(0);
  const [found, setFound] = useState(0);
  const [tries, setTries] = useState(0);
  const [wrong, setWrong] = useState<readonly number[]>([]);
  const [isSolved, setIsSolved] = useState(false);
  const [, setBest] = usePersistentState(SPOT_KEY, parseSpotScore, 0);
  const question = SPOT_QUESTIONS[order[step] ?? 0] ?? SPOT_QUESTIONS[0]!;

  const next = () => {
    const isLast = step + 1 >= order.length;
    if (isLast) {
      setOrder(newOrder());
      setFoundFirstTime(0);
      setFound(0);
    }
    setStep(isLast ? 0 : step + 1);
    setTries(0);
    setWrong([]);
    setIsSolved(false);
  };
  const pick = (index: number) => {
    if (isSolved) return;
    const attempts = tries + 1;
    setTries(attempts);
    if (index !== question.mistake) return setWrong((current) => [...current, index]);
    const score = attempts === 1 ? foundFirstTime + 1 : foundFirstTime;
    setIsSolved(true);
    setFound(found + 1);
    setFoundFirstTime(score);
    if (attempts === 1) setBest((current) => Math.max(current, score));
  };

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography sx={{ fontSize: 12, fontWeight: 700 }}>ANSWER {step + 1} OF {SPOT_QUESTIONS.length} · FOUND FIRST TIME: {foundFirstTime} / {found}</Typography>
        <Button size="small" variant="outlined" onClick={next}>Next answer</Button>
      </Box>
      <Typography>
        <strong>Question:</strong> <RichLine>{question.question}</RichLine>
      </Typography>
      <Typography sx={{ fontSize: 13 }}>A student wrote this. Click the sentence that contains the mistake.</Typography>
      <Box sx={{ display: 'grid', gap: 0.75 }}>
        {question.answer.map((sentence, index) => (
          <Button
            key={sentence}
            variant={isSolved && index === question.mistake ? 'contained' : 'outlined'}
            color={isSolved && index === question.mistake ? 'success' : wrong.includes(index) ? 'inherit' : 'primary'}
            sx={{ justifyContent: 'flex-start', textAlign: 'left', textTransform: 'none' }}
            onClick={() => pick(index)}
          >
            <RichLine>{sentence}</RichLine>
          </Button>
        ))}
      </Box>
      <Box aria-live="polite">
        {isSolved && (
          <Alert severity="success">
            <strong>Found it.</strong> <RichLine>{question.fix}</RichLine>
          </Alert>
        )}
        {!isSolved && wrong.length > 0 && (
          <Alert severity="error">
            <strong>That sentence is fine.</strong> Look again.
          </Alert>
        )}
      </Box>
    </Box>
  );
};
