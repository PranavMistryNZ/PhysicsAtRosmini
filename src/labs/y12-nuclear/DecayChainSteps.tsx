import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { DEFAULT_CHAIN, chainNuclei, newChain, type ChainQuestion } from './decayChain';
import { answerVerdict, checkGuess, nuclideTeX, symbolOf, type Guess, type Verdict } from './decayEquations';
import { EMPTY_GUESS, NucleusFields } from './NucleusFields';
import { VerdictAlert } from './VerdictAlert';

const blankGuesses = (question: ChainQuestion) => question.steps.map(() => EMPTY_GUESS);

/** Fill in the nucleus after each decay of a chain. Each step is checked from the true nucleus before it. */
export const DecayChainSteps = () => {
  const [question, setQuestion] = useState(DEFAULT_CHAIN);
  const [guesses, setGuesses] = useState<readonly Guess[]>(() => blankGuesses(DEFAULT_CHAIN));
  const [verdicts, setVerdicts] = useState<readonly (Verdict | undefined)[]>([]);
  const { start, steps } = question;
  const nuclei = chainNuclei(question);
  const rows = steps.map((decay, index) => ({ isotope: { ...(nuclei[index - 1] ?? start), decay }, guess: guesses[index] ?? EMPTY_GUESS, verdict: verdicts[index] }));

  const restart = () => {
    const next = newChain();
    setQuestion(next);
    setGuesses(blankGuesses(next));
    setVerdicts([]);
  };

  const check = () => setVerdicts(rows.map(({ isotope, guess }) => (guess === EMPTY_GUESS ? undefined : checkGuess(isotope, guess))));

  const show = () => setVerdicts(rows.map(({ isotope }) => answerVerdict(isotope)));

  const setGuess = (index: number, next: Guess) => setGuesses((current) => current.map((guess, position) => (position === index ? next : guess)));

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Typography>
        Start with <MathText>{`$${nuclideTeX(start.mass, start.protons, symbolOf(start.protons))}$`}</MathText>. Fill in the nucleus left after each decay.
      </Typography>
      {rows.map(({ isotope, guess, verdict }, index) => (
        <Box key={index} sx={{ display: 'grid', gap: 0.75 }}>
          <Typography sx={{ fontWeight: 600 }}>
            Step {index + 1}: {isotope.decay} decay
          </Typography>
          <NucleusFields subject={`nucleus after step ${index + 1}`} guess={guess} onChange={(next) => setGuess(index, next)} />
          {verdict && <VerdictAlert verdict={verdict} />}
        </Box>
      ))}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Button variant="contained" onClick={check}>
          CHECK
        </Button>
        <Button variant="outlined" onClick={show}>
          Show the answers
        </Button>
        <Button variant="outlined" onClick={restart}>
          New chain →
        </Button>
      </Box>
    </Box>
  );
};
