import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { parseBestScore } from '../../progress/bestScore';
import { usePersistentState } from '../../progress/usePersistentState';
import { shuffle, type SpotQuestion } from './examPractice';
import { Lines } from './Lines';
import { MathText } from './MathText';

const newOrder = (questions: readonly SpotQuestion[]) => shuffle(questions.map((_, index) => index));

type Round = { readonly order: readonly number[]; readonly position: number; readonly foundFirstTime: number; readonly answered: number };

const newRound = (questions: readonly SpotQuestion[]): Round => ({ order: newOrder(questions), position: 0, foundFirstTime: 0, answered: 0 });

type AnswerProps = { readonly questions: readonly SpotQuestion[]; readonly round: Round; readonly onFound: (isFirstTime: boolean) => void; readonly onNext: () => void };

const Answer = ({ questions, round, onFound, onNext }: AnswerProps) => {
  const item = questions[round.order[round.position]!]!;
  const [tried, setTried] = useState<ReadonlySet<number>>(new Set());
  const [isSolved, setIsSolved] = useState(false);

  const choose = (sentence: number) => {
    if (isSolved) return;

    setTried((current) => new Set(current).add(sentence));
    if (sentence !== item.bad) return;

    setIsSolved(true);
    onFound(tried.size === 0);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1 }}>
        <Typography component="span" sx={{ fontWeight: 700 }}>
          Answer {round.position + 1} of {questions.length} · found first time: {round.foundFirstTime} / {round.answered}
        </Typography>
        <Button variant="outlined" size="small" onClick={onNext}>
          Next answer
        </Button>
      </Box>
      <Typography sx={{ my: 1 }}>
        <strong>Question:</strong> <MathText>{item.question}</MathText>
      </Typography>
      <Typography sx={{ fontSize: 13, color: 'text.secondary', my: 1 }}>A student wrote this. Click the sentence that contains the mistake.</Typography>
      <Box sx={{ display: 'grid', gap: 0.75, my: 1 }}>
        {item.answer.map((sentence, index) => (
          <Button
            key={sentence}
            variant="outlined"
            color={isSolved && index === item.bad ? 'success' : tried.has(index) ? 'warning' : 'primary'}
            onClick={() => choose(index)}
            sx={{ justifyContent: 'flex-start', textAlign: 'left', textTransform: 'none' }}
          >
            <MathText>{sentence}</MathText>
          </Button>
        ))}
      </Box>
      {isSolved && (
        <Typography>
          <strong>Found it.</strong> <Lines lines={[item.fix]} />
        </Typography>
      )}
      {!isSolved && tried.size > 0 && (
        <Typography>
          <strong>That sentence is fine.</strong> Look again.
        </Typography>
      )}
    </Box>
  );
};

type SpotMistakeProps = { readonly questions: readonly SpotQuestion[]; readonly storageKey: string };

/** Click the sentence of a student answer that holds the mistake. Keeps the best count found first time. */
export const SpotMistake = ({ questions, storageKey }: SpotMistakeProps) => {
  const [round, setRound] = useState(() => newRound(questions));
  const [best, setBest] = usePersistentState<number | undefined>(storageKey, parseBestScore, undefined);

  const found = (isFirstTime: boolean) => {
    const foundFirstTime = round.foundFirstTime + (isFirstTime ? 1 : 0);
    setRound({ ...round, foundFirstTime, answered: round.answered + 1 });

    if (isFirstTime) setBest(Math.max(best ?? 0, foundFirstTime));
    else if (best === undefined) setBest(0);
  };

  const next = () => setRound((current) => (current.position + 1 >= current.order.length ? newRound(questions) : { ...current, position: current.position + 1 }));

  return <Answer key={`${round.position}-${round.order.join()}`} questions={questions} round={round} onFound={found} onNext={next} />;
};
