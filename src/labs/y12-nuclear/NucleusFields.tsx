import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import type { Guess } from './decayEquations';

export const EMPTY_GUESS: Guess = { mass: '', protons: '', symbol: '' };

const FIELD_WIDTH_PX = 120;

type NucleusFieldsProps = {
  /** Said after "Mass number of the", for example "daughter". */
  readonly subject: string;
  readonly guess: Guess;
  readonly onChange: (guess: Guess) => void;
};

/** The A, Z and symbol boxes for a nucleus the student works out. */
export const NucleusFields = ({ subject, guess, onChange }: NucleusFieldsProps) => {
  const field = (label: string, key: keyof Guess) => (
    <TextField
      size="small"
      label={label}
      value={guess[key]}
      sx={{ width: FIELD_WIDTH_PX }}
      slotProps={{ htmlInput: { inputMode: key === 'symbol' ? 'text' : 'numeric', 'aria-label': label } }}
      onChange={(event) => onChange({ ...guess, [key]: event.target.value })}
    />
  );

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
      {field(`Mass number of the ${subject}`, 'mass')}
      {field(`Atomic number of the ${subject}`, 'protons')}
      {field(`Chemical symbol of the ${subject}`, 'symbol')}
    </Box>
  );
};
