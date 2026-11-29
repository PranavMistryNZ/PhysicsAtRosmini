import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { fmt } from '../../simulation/format';
import { judgePrediction, type PredictionVerdict } from './predict';

export type PredictCheckProps = {
  /** Text before the box. May hold $...$ maths. */
  readonly prompt: string;
  /** Accessible name of the box. */
  readonly label: string;
  readonly unit: string;
  readonly want: number;
  readonly tolerance: number;
  /** Shown after "Correct." */
  readonly good: string;
  /** Shown after the right answer when the guess is wrong. */
  readonly bad: string;
};

export const PredictCheck = ({ prompt, label, unit, want, tolerance, good, bad }: PredictCheckProps) => {
  const [typed, setTyped] = useState('');
  const [verdict, setVerdict] = useState<PredictionVerdict>();

  return (
    <div>
      <Typography component="div" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, my: 1 }}>
        <MathText>{prompt}</MathText>
        <TextField size="small" value={typed} onChange={(event) => setTyped(event.target.value)} slotProps={{ htmlInput: { inputMode: 'decimal', 'aria-label': label } }} sx={{ width: 110 }} />
        <span>{unit}</span>
        <Button variant="outlined" size="small" onClick={() => setVerdict(judgePrediction(typed, want, tolerance))}>
          Check
        </Button>
      </Typography>
      <div aria-live="polite">
        {verdict === 'empty' && <Alert severity="info">Type a number first.</Alert>}
        {verdict === 'correct' && (
          <Alert severity="success">
            Correct. <MathText>{good}</MathText>
          </Alert>
        )}
        {verdict === 'wrong' && (
          <Alert severity="error">
            Not quite: the answer is {fmt(want)} {unit}. <MathText>{bad}</MathText>
          </Alert>
        )}
      </div>
    </div>
  );
};
