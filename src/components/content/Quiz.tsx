import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@mui/utils';
import { useState } from 'react';
import { MathText } from './MathText';

/** Strings may hold $...$ maths. */
export type QuizQuestion = {
  readonly id: string;
  readonly prompt: string;
  readonly options: readonly string[];
  readonly answerIndex: number;
  readonly explanation: string;
};

export type QuizProps = {
  readonly questions: readonly QuizQuestion[];
  /** Called once the last question is answered, so a lab can save a best score. The quiz saves nothing itself. */
  readonly onComplete?: (score: number, total: number) => void;
};

const READY_SHARE = 0.7;
const NEARLY_SHARE = 0.5;

const finalAdvice = (score: number, total: number) => {
  if (score >= total * READY_SHARE) return 'Ready for the Problems tab.';
  if (score >= total * NEARLY_SHARE) return 'Nearly there. Revisit the Introduction panels for the ones you missed.';

  return 'Work back through the Introduction and the lab, then try again.';
};

export const Quiz = ({ questions, onComplete }: QuizProps) => {
  /** The option chosen for each question id. */
  const [chosen, setChosen] = useState<Readonly<Record<string, number>>>({});
  const total = questions.length;
  const score = questions.filter((question) => chosen[question.id] === question.answerIndex).length;
  const isComplete = Object.keys(chosen).length === total;

  const choose = (question: QuizQuestion, optionIndex: number) => {
    const next = { ...chosen, [question.id]: optionIndex };
    setChosen(next);

    if (Object.keys(next).length === total) {
      onComplete?.(questions.filter((q) => next[q.id] === q.answerIndex).length, total);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <Typography aria-live="polite" sx={{ fontWeight: 700 }}>
          Score: {score} / {total}
        </Typography>
        <Button variant="outlined" size="small" onClick={() => setChosen({})}>
          Start again
        </Button>
      </Box>

      {questions.map((question, number) => {
        const picked = chosen[question.id];
        const isAnswered = picked !== undefined;
        const isRight = picked === question.answerIndex;

        return (
          <Box key={question.id} component="section" aria-label={`Question ${number + 1}`} sx={{ mb: 2 }}>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>
              {number + 1}. <MathText>{question.prompt}</MathText>
            </Typography>
            <Box sx={{ display: 'grid', gap: 0.75 }}>
              {question.options.map((option, optionIndex) => {
                const isCorrectOption = isAnswered && optionIndex === question.answerIndex;
                const isWrongPick = isAnswered && optionIndex === picked && !isRight;

                return (
                  <Button
                    key={`${question.id}-${optionIndex}`}
                    variant="outlined"
                    disabled={isAnswered}
                    onClick={() => choose(question, optionIndex)}
                    sx={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      textTransform: 'none',
                      color: 'text.primary',
                      ...(isCorrectOption && { borderColor: 'tone.excellence', bgcolor: 'surface.raised' }),
                      ...(isWrongPick && { borderColor: 'tone.warning', bgcolor: 'surface.raised' }),
                    }}
                  >
                    <MathText>{option}</MathText>
                    {isCorrectOption ? <Box component="span" sx={visuallyHidden}> (correct answer)</Box> : null}
                    {isWrongPick ? <Box component="span" sx={visuallyHidden}> (your answer, not correct)</Box> : null}
                  </Button>
                );
              })}
            </Box>
            {isAnswered ? (
              <Typography sx={{ mt: 1, fontSize: 14 }}>
                {isRight ? 'Correct. ' : 'Not quite. '}
                <MathText>{question.explanation}</MathText>
              </Typography>
            ) : null}
          </Box>
        );
      })}

      {isComplete ? (
        <Typography sx={{ mt: 2, p: 1.5, bgcolor: 'surface.raised', borderRadius: 1 }}>
          <strong>
            {score} / {total}
          </strong>{' '}
          · {finalAdvice(score, total)}
        </Typography>
      ) : null}
    </Box>
  );
};
