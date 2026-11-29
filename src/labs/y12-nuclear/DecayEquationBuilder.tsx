import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { SelectControl } from '../../simulation/controls';
import { ISOTOPES, answerVerdict, checkGuess, equationTeX, isotopeLabel, type Guess, type Verdict } from './decayEquations';

const EMPTY_GUESS: Guess = { mass: '', protons: '', symbol: '' };

const OPTIONS = ISOTOPES.map((isotope, index) => ({ value: String(index), label: isotopeLabel(isotope) }));

export const DecayEquationBuilder = () => {
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState(EMPTY_GUESS);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const isotope = ISOTOPES[index] ?? ISOTOPES[0];

  if (!isotope) return null;

  const choose = (next: number) => {
    setIndex(next);
    setGuess(EMPTY_GUESS);
    setVerdict(null);
    setIsRevealed(false);
  };

  const chooseRandom = () => {
    let next = index;
    while (next === index) next = Math.floor(Math.random() * ISOTOPES.length);
    choose(next);
  };

  const check = () => {
    const result = checkGuess(isotope, guess);
    setVerdict(result);
    if (result.tone === 'ok') setIsRevealed(true);
  };

  const show = () => {
    setVerdict(answerVerdict(isotope));
    setIsRevealed(true);
  };

  const field = (label: string, key: keyof Guess, width: number) => (
    <TextField
      size="small"
      label={label}
      value={guess[key]}
      sx={{ width }}
      slotProps={{ htmlInput: { inputMode: key === 'symbol' ? 'text' : 'numeric', 'aria-label': label } }}
      onChange={(event) => setGuess((current) => ({ ...current, [key]: event.target.value }))}
    />
  );

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <SelectControl label="Parent isotope" value={String(index)} options={OPTIONS} onChange={(value) => choose(Number(value))} />
      <Box sx={{ fontSize: 'clamp(20px, 3vw, 28px)', overflowX: 'auto' }}>
        <MathText>{`$${equationTeX(isotope, isRevealed)}$`}</MathText>
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
        {field('Mass number of the daughter', 'mass', 120)}
        {field('Atomic number of the daughter', 'protons', 120)}
        {field('Chemical symbol of the daughter', 'symbol', 120)}
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Button variant="contained" onClick={check}>
          CHECK
        </Button>
        <Button variant="outlined" onClick={show}>
          Show the answer
        </Button>
        <Button variant="outlined" onClick={chooseRandom}>
          Random isotope →
        </Button>
      </Box>
      {verdict && <Alert severity={verdict.tone === 'ok' ? 'success' : verdict.tone === 'bad' ? 'warning' : 'info'}>{verdict.text}</Alert>}
    </Box>
  );
};
