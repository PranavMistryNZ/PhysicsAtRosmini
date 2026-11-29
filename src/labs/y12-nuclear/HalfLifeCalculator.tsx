import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { halfLifeWorking } from './halfLife';

export const HalfLifeCalculator = () => {
  const [start, setStart] = useState('400');
  const [halfLife, setHalfLife] = useState('8');
  const [time, setTime] = useState('24');

  const field = (label: string, value: string, onChange: (next: string) => void) => (
    <TextField size="small" label={label} value={value} slotProps={{ htmlInput: { inputMode: 'decimal' } }} onChange={(event) => onChange(event.target.value)} />
  );

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        {field('Starting amount or activity', start, setStart)}
        {field('Half-life', halfLife, setHalfLife)}
        {field('Time passed (same unit as the half-life)', time, setTime)}
      </Box>
      <Box aria-live="polite" sx={{ display: 'grid', gap: 0.75 }}>
        {halfLifeWorking(start, halfLife, time).map((line) => (
          <MathText key={line}>{line}</MathText>
        ))}
      </Box>
    </Box>
  );
};
