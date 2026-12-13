import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { ControlBar, SelectControl } from '../../simulation/controls';
import { WorkingSteps } from '../../simulation/WorkingSteps';
import { C14_HALF_LIFE_YEARS, FINDS, LIVING_ACTIVITY_BQ_PER_G, carbonWorking, checkCarbon, type CarbonGuess } from './carbonDating';
import type { Verdict } from './decayEquations';
import { VerdictAlert } from './VerdictAlert';

const EMPTY_GUESS: CarbonGuess = { fraction: '', halfLives: '', age: '' };
const OPTIONS = FINDS.map(({ name }, index) => ({ value: String(index), label: name }));
const FIELD_WIDTH_PX = 190;

export const CarbonDatingLab = () => {
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState(EMPTY_GUESS);
  const [verdict, setVerdict] = useState<Verdict>();
  const find = FINDS[index] ?? FINDS[0];

  if (!find) return null;

  const choose = (next: number) => {
    setIndex(next);
    setGuess(EMPTY_GUESS);
    setVerdict(undefined);
  };

  const field = (label: string, key: keyof CarbonGuess) => (
    <TextField
      size="small"
      label={label}
      value={guess[key]}
      sx={{ width: FIELD_WIDTH_PX }}
      slotProps={{ htmlInput: { inputMode: 'decimal' } }}
      onChange={(event) => setGuess((current) => ({ ...current, [key]: event.target.value }))}
    />
  );

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <SelectControl label="Sample found" value={String(index)} options={OPTIONS} onChange={(value) => choose(Number(value))} />
      <Typography>
        Living wood gives {LIVING_ACTIVITY_BQ_PER_G} Bq of carbon-14 per gram. This sample gives <strong>{find.activity} Bq per gram</strong>. The half-life of carbon-14 is {C14_HALF_LIFE_YEARS} years. How old is it?
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
        {field('Fraction left (decimal)', 'fraction')}
        {field('Number of half-lives', 'halfLives')}
        {field('Age (years)', 'age')}
      </Box>
      <Box>
        <Button variant="contained" onClick={() => setVerdict(checkCarbon(find, guess))}>
          CHECK
        </Button>
      </Box>
      {verdict && <VerdictAlert verdict={verdict} />}
      <ControlBar key={index}>
        <WorkingSteps steps={carbonWorking(find)} />
      </ControlBar>
    </Box>
  );
};
