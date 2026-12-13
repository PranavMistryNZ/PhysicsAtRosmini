import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { DEFAULT_COUNT, checkCount, countWorking, newCount } from './decayChain';
import { nuclideTeX, symbolOf, type Verdict } from './decayEquations';
import { EMPTY_GUESS, NucleusFields } from './NucleusFields';
import { VerdictAlert } from './VerdictAlert';

/** A nucleus emits some alphas and betas: find the final nucleus without knowing the order. */
export const DecayCountQuestion = () => {
  const [question, setQuestion] = useState(DEFAULT_COUNT);
  const [guess, setGuess] = useState(EMPTY_GUESS);
  const [verdict, setVerdict] = useState<Verdict>();
  const { start, alphas, betas } = question;

  const restart = () => {
    setQuestion(newCount());
    setGuess(EMPTY_GUESS);
    setVerdict(undefined);
  };

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Typography>
        A nucleus of <MathText>{`$${nuclideTeX(start.mass, start.protons, symbolOf(start.protons))}$`}</MathText> emits {alphas} alpha {alphas === 1 ? 'particle' : 'particles'} and {betas} beta{' '}
        {betas === 1 ? 'particle' : 'particles'}. Find the final nucleus.
      </Typography>
      <NucleusFields subject="final nucleus" guess={guess} onChange={setGuess} />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Button variant="contained" onClick={() => setVerdict(checkCount(question, guess))}>
          CHECK
        </Button>
        <Button variant="outlined" onClick={() => setVerdict({ tone: 'info', text: `The final nucleus is ${countWorking(question)}` })}>
          Show the answer
        </Button>
        <Button variant="outlined" onClick={restart}>
          New question →
        </Button>
      </Box>
      {verdict && <VerdictAlert verdict={verdict} />}
    </Box>
  );
};
