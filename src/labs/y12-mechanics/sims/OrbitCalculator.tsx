import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { fmt } from '../../../simulation/format';
import { orbitCalculation } from './circularMaths';

export const OrbitCalculator = () => {
  const [mass, setMass] = useState('25');
  const [radius, setRadius] = useState('2.0');
  const [period, setPeriod] = useState('4.0');
  const result = orbitCalculation(mass, radius, period);

  const field = (label: string, value: string, onChange: (next: string) => void) => (
    <TextField size="small" type="number" label={label} value={value} slotProps={{ htmlInput: { step: 'any', inputMode: 'decimal' } }} onChange={(event) => onChange(event.target.value)} />
  );
  const row = (label: string, shown: string | null) => (
    <Typography component="div">
      <MathText>{label}</MathText> <strong>{shown ?? '–'}</strong>
    </Typography>
  );

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        {field('Mass (kg)', mass, setMass)}
        {field('Radius (m)', radius, setRadius)}
        {field('Period, time for one revolution (s)', period, setPeriod)}
      </Box>
      <Box aria-live="polite" sx={{ display: 'grid', gap: 0.75 }}>
        {row('Speed $v = \\frac{2\\pi r}{T}$', result && `${fmt(result.speed)} m s⁻¹`)}
        {row('$a_{c} = \\frac{v^{2}}{r}$', result && `${fmt(result.acceleration)} m s⁻²`)}
        {row('$F_{c}$ = $ma_{c}$', result && `${fmt(result.force)} N`)}
        <Typography sx={{ fontSize: 13 }}>Example loaded: a 25 kg child on a playground roundabout, 2.0 m from the centre, going round once every 4.0 s.</Typography>
      </Box>
    </Box>
  );
};
