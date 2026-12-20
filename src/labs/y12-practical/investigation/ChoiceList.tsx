import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import FormLabel from '@mui/material/FormLabel';
import { useState } from 'react';
import { Note } from '../../../components/content/Note';
import type { Choice } from './types';

type ChoiceListProps = {
  readonly legend: string;
  readonly choices: readonly Choice[];
  readonly picked: readonly string[];
  readonly onChange: (picked: readonly string[]) => void;
};

/** Tick the right choices, then Check shows why each one is right or wrong. */
export const ChoiceList = ({ legend, choices, picked, onChange }: ChoiceListProps) => {
  const [isChecked, setIsChecked] = useState(false);

  const toggle = (id: string) => {
    setIsChecked(false);
    onChange(picked.includes(id) ? picked.filter((other) => other !== id) : [...picked, id]);
  };

  return (
    <Box component="fieldset" sx={{ border: 0, p: 0, m: 0, display: 'grid', gap: 1 }}>
      <FormLabel component="legend">{legend}</FormLabel>
      <FormGroup>
        {choices.map(({ id, text, isRight, why }) => (
          <Box key={id}>
            <FormControlLabel control={<Checkbox checked={picked.includes(id)} onChange={() => toggle(id)} />} label={text} />
            {isChecked && (
              <Note sx={{ ml: 4, mt: 0, color: picked.includes(id) === isRight ? 'success.main' : 'error.main' }}>
                {picked.includes(id) === isRight ? 'Right. ' : 'Not quite. '}
                {why}
              </Note>
            )}
          </Box>
        ))}
      </FormGroup>
      <Box>
        <Button variant="outlined" size="small" onClick={() => setIsChecked(true)}>
          Check
        </Button>
      </Box>
    </Box>
  );
};
