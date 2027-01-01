import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { checkAnswer, type AnswerCheck, type Step } from './massEnergy';

const FEEDBACK: Readonly<Record<AnswerCheck, string>> = {
  empty: '',
  invalid: 'That is not a number yet. Use e or x 10^ for powers of ten.',
  correct: 'Correct.',
  incorrect: 'Not quite. Check your figures, the units and the sign.',
};

/** Calculation steps. Each has an answer box checked to the step's significant figures, and a button to reveal the working. */
export const CheckedSteps = ({ steps }: { readonly steps: readonly Step[] }) => {
  const [answers, setAnswers] = useState<Readonly<Record<string, string>>>({});
  const [shown, setShown] = useState<readonly string[]>([]);

  const toggleWorking = (id: string) => setShown(shown.includes(id) ? shown.filter((shownId) => shownId !== id) : [...shown, id]);

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {steps.map((step) => {
        const check = checkAnswer(answers[step.id] ?? '', step);
        const isWorkingShown = shown.includes(step.id);

        return (
          <Box key={step.id} sx={{ display: 'grid', gap: 0.75 }}>
            <Typography component="div">
              <MathText>{step.prompt}</MathText>
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'start' }}>
              <TextField
                size="small"
                label={`Answer (${step.unit})`}
                value={answers[step.id] ?? ''}
                error={check === 'incorrect' || check === 'invalid'}
                color={check === 'correct' ? 'success' : undefined}
                helperText={FEEDBACK[check] || undefined}
                onChange={(event) => setAnswers({ ...answers, [step.id]: event.target.value })}
              />
              <Button size="small" onClick={() => toggleWorking(step.id)}>
                {isWorkingShown ? 'Hide working' : 'Show working'}
              </Button>
            </Box>
            {isWorkingShown && (
              <Typography component="div" sx={{ fontSize: 14, color: 'text.secondary' }}>
                <MathText>{step.working}</MathText>
              </Typography>
            )}
          </Box>
        );
      })}
    </Box>
  );
};
