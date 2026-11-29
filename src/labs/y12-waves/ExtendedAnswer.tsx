import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { Disclosure } from '../../components/content/Disclosure';
import { MathText } from '../../components/content/MathText';
import type { Parse } from '../../progress/usePersistentState';
import { usePersistentState } from '../../progress/usePersistentState';
import { EXTENDED_ANSWERS, markScoreText, type ExtendedAnswerId } from './extendedAnswers';
import { answerKey, pointsKey } from './storage';

const parseText: Parse<string> = (saved) => (typeof saved === 'string' ? saved : undefined);
const parseTicks: Parse<readonly boolean[]> = (saved) => (Array.isArray(saved) ? saved.map((tick) => tick === true) : undefined);
const NO_TEXT = '';
const NO_TICKS: readonly boolean[] = [];

export type ExtendedAnswerProps = {
  readonly id: ExtendedAnswerId;
  /** The question, shown above the box. */
  readonly children: ReactNode;
};

/** A box for the student's own answer, then a model answer and marking points to tick. Both are saved. */
export const ExtendedAnswer = ({ id, children }: ExtendedAnswerProps) => {
  const { points, model } = EXTENDED_ANSWERS[id];
  const [text, setText] = usePersistentState(answerKey(id), parseText, NO_TEXT);
  const [ticks, setTicks] = usePersistentState(pointsKey(id), parseTicks, NO_TICKS);
  const isTicked = (position: number) => ticks[position] === true;
  const tickedCount = points.filter((_, position) => isTicked(position)).length;

  const toggle = (position: number) => setTicks(points.map((_, other) => (other === position ? !isTicked(other) : isTicked(other))));

  return (
    <div>
      {children}
      <TextField multiline minRows={5} fullWidth value={text} onChange={(event) => setText(event.target.value)} placeholder="Write your answer here. It is saved on this device." slotProps={{ htmlInput: { 'aria-label': 'Your answer' } }} sx={{ my: 1 }} />
      <Disclosure title="Check your answer: marking points and model answer">
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          Tick each point your answer made:
        </Typography>
        {points.map((point, position) => (
          <FormControlLabel key={point} sx={{ display: 'flex', alignItems: 'flex-start' }} control={<Checkbox size="small" checked={isTicked(position)} onChange={() => toggle(position)} />} label={<MathText>{point}</MathText>} />
        ))}
        <Typography variant="body2" sx={{ fontWeight: 700, my: 1 }} aria-live="polite">
          {markScoreText(tickedCount, points.length)}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          Model answer
        </Typography>
        <Typography variant="body2">
          <MathText>{model}</MathText>
        </Typography>
      </Disclosure>
    </div>
  );
};
