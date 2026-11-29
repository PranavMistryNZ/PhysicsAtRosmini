import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { shuffle } from './quizSets';

type Link = { readonly sentence: string; readonly hint: string };

const CHAIN: readonly Link[] = [
  { sentence: 'Both speakers are connected to the same signal generator, so they are coherent: same frequency and in phase.', hint: 'Start with the sources. What makes the pattern steady?' },
  { sentence: 'The path difference is S2P − S1P = 4.0 − 3.0 = 1.0 m.', hint: 'Next, work out how much further one wave travels.' },
  { sentence: '1.0 m ÷ 0.50 m = 2, so the path difference is a whole number of wavelengths (2λ).', hint: 'Now turn the path difference into wavelengths.' },
  { sentence: 'So the waves arrive at P in phase: compression arrives with compression, rarefaction with rarefaction.', hint: 'What does a whole number of wavelengths mean for the phase?' },
  { sentence: 'They superpose constructively, so the resultant amplitude is large.', hint: 'What happens when in-phase waves add?' },
  { sentence: 'A large amplitude means more energy reaches P, so the sound at P is loud.', hint: 'Finish with what the listener hears.' },
];

const DONE_TEXT = "That's the full chain: coherent sources → path difference → in wavelengths → phase → superposition → what you hear. Use the same order every time.";
const ORDER = CHAIN.map((_, position) => position);

type Progress = { readonly pool: readonly number[]; readonly placed: number; readonly miss: boolean };

const fresh = (): Progress => ({ pool: shuffle(ORDER), placed: 0, miss: false });

/** Sentences to put in order: a right tap moves one into the answer, a wrong tap shows a hint. */
export const ExplanationChain = () => {
  const [{ pool, placed, miss }, setProgress] = useState(fresh);
  const isDone = placed === CHAIN.length;
  const hint = CHAIN[placed]?.hint;

  const tap = (position: number) => {
    if (position === placed) setProgress({ pool: pool.filter((other) => other !== position), placed: placed + 1, miss: false });
    else setProgress({ pool, placed, miss: true });
  };

  return (
    <div>
      <Typography variant="body2" sx={{ fontWeight: 700 }}>
        Your explanation, in order:
      </Typography>
      <ol>
        {CHAIN.slice(0, placed).map(({ sentence }) => (
          <li key={sentence}>{sentence}</li>
        ))}
      </ol>
      <Typography variant="body2" sx={{ fontWeight: 700 }}>
        Tap the next sentence:
      </Typography>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, margin: '8px 0' }}>
        {pool.map((position) => (
          <Button key={position} variant="outlined" color={miss ? 'inherit' : 'primary'} sx={{ justifyContent: 'flex-start', textAlign: 'left', textTransform: 'none' }} onClick={() => tap(position)}>
            {CHAIN[position]?.sentence}
          </Button>
        ))}
      </div>
      <div aria-live="polite">
        {isDone ? <Alert severity="success">{DONE_TEXT}</Alert> : <Alert severity={miss ? 'error' : 'info'}>{`${miss ? 'Not that one yet. ' : placed ? 'Good. ' : ''}${hint}`}</Alert>}
      </div>
      <Button size="small" sx={{ mt: 1 }} onClick={() => setProgress(fresh())}>
        Start again
      </Button>
    </div>
  );
};
