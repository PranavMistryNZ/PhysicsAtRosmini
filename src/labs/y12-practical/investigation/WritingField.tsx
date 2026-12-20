import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { Note } from '../../../components/content/Note';
import type { StepProps } from './StepProps';
import type { WritingId } from './types';

const WRITING_PROMPTS: Readonly<Record<WritingId, string>> = {
  rangeLimits: 'Justify the lowest and highest values of your independent variable. What goes wrong just below and just above them?',
  controlInDepth: 'Pick one variable you controlled. Say why it must stay the same and what would happen to your graph if it did not.',
  techniques: 'For each technique you used to improve accuracy, say what you did, why it was needed here and how it helped.',
  comparison: 'Compare your value with the accepted value. Say how close it is, and give a reason for any difference.',
  unexpected: 'Describe anything unexpected in your results, such as an outlier or a graph that does not go through the origin. Explain it and say what you did.',
  difficulties: 'Describe a difficulty you had with the measurements and how you reduced its effect.',
  physics: 'Explain the physics behind the relationship you found. Why does the graph have this shape?',
};

type WritingFieldProps = Pick<StepProps, 'state' | 'update'> & {
  readonly id: WritingId;
  readonly model: string;
};

/** A box to write in, the model answer behind a button, and a tick for "my answer covers it" that the mark sheet counts. */
export const WritingField = ({ id, model, state, update }: WritingFieldProps) => {
  const [isModelShown, setIsModelShown] = useState(false);
  const isMarked = state.selfMarked.includes(id);

  const write = (text: string) => update({ writing: { ...state.writing, [id]: text } });
  const mark = (isTicked: boolean) => update({ selfMarked: isTicked ? [...state.selfMarked, id] : state.selfMarked.filter((other) => other !== id) });

  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      <TextField multiline minRows={3} label={WRITING_PROMPTS[id]} value={state.writing[id] ?? ''} onChange={(event) => write(event.target.value)} />
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Button variant="outlined" size="small" onClick={() => setIsModelShown(!isModelShown)}>
          {isModelShown ? 'Hide model answer' : 'Show model answer'}
        </Button>
        <FormControlLabel control={<Checkbox checked={isMarked} onChange={(event) => mark(event.target.checked)} />} label="My answer covers the model answer" />
      </Box>
      {isModelShown && <Note>{model}</Note>}
    </Box>
  );
};
