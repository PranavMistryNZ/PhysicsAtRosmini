import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { BADGE_WINDOWS, RADIATION_NAMES, badgeDarkness, type RadiationType } from './radiation';
import { VerdictAlert } from './VerdictAlert';

const NOT_YET_TEXT = "Not yet. Your badge does not match the worker's, so look again at which windows are dark.";

const ALL_TYPES: readonly RadiationType[] = ['a', 'b', 'g'];
const CLEAR_FILM_GREY = 240;
const BLACK_FILM_GREY = 15;

/** A random non-empty set, so every badge has something to explain. */
const randomExposure = (): readonly RadiationType[] => {
  const exposure = ALL_TYPES.filter(() => Math.random() < 0.5);

  return exposure.length > 0 ? exposure : [ALL_TYPES[Math.floor(Math.random() * ALL_TYPES.length)] ?? 'g'];
};

const sameTypes = (first: readonly RadiationType[], second: readonly RadiationType[]) => ALL_TYPES.every((type) => first.includes(type) === second.includes(type));

const names = (types: readonly RadiationType[]) => types.map((type) => RADIATION_NAMES[type]).join(' and ');

type BadgeProps = { readonly title: string; readonly received: readonly RadiationType[] };

const Badge = ({ title, received }: BadgeProps) => (
  <Box sx={{ flex: '1 1 240px' }}>
    <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 0.5 }}>{title}</Typography>
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0.5 }}>
      {BADGE_WINDOWS.map(([window, label]) => {
        const grey = Math.round(CLEAR_FILM_GREY - badgeDarkness(received, window) * (CLEAR_FILM_GREY - BLACK_FILM_GREY));

        return (
          <Box key={window}>
            <Box role="img" aria-label={`${label}: ${Math.round(badgeDarkness(received, window) * 100)}% dark`} sx={{ height: 64, border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: `rgb(${grey} ${grey} ${grey})` }} />
            <Typography sx={{ fontSize: 12, color: 'text.secondary', textAlign: 'center' }}>{label}</Typography>
          </Box>
        );
      })}
    </Box>
  </Box>
);

export const FilmBadgeLab = () => {
  const [worker, setWorker] = useState(randomExposure);
  const [guess, setGuess] = useState<readonly RadiationType[]>([]);
  const [isChecked, setIsChecked] = useState(false);

  const isMatch = sameTypes(guess, worker);

  const toggle = (type: RadiationType) => {
    setGuess((current) => (current.includes(type) ? current.filter((other) => other !== type) : [...current, type]));
    setIsChecked(false);
  };

  const newWorker = () => {
    setWorker(randomExposure());
    setGuess([]);
    setIsChecked(false);
  };

  return (
    <div>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 1 }}>
        <Badge title="The worker's badge" received={worker} />
        <Badge title="Badge for your guess" received={guess} />
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1 }}>
        <Typography sx={{ fontSize: 14 }}>The worker received:</Typography>
        {ALL_TYPES.map((type) => (
          <FormControlLabel key={type} control={<Checkbox checked={guess.includes(type)} onChange={() => toggle(type)} />} label={RADIATION_NAMES[type]} />
        ))}
      </Box>
      <Box sx={{ display: 'flex', gap: 1, my: 1 }}>
        <Button size="small" variant="outlined" onClick={() => setIsChecked(true)}>
          Check my answer
        </Button>
        <Button size="small" variant="outlined" onClick={newWorker}>
          New worker
        </Button>
      </Box>
      {isChecked && <VerdictAlert verdict={isMatch ? { tone: 'ok', text: `Correct: the worker received ${names(worker)}.` } : { tone: 'info', text: NOT_YET_TEXT }} />}
    </div>
  );
};
