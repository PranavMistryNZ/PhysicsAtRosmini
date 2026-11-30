import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../../components/content/MathText';
import { powerCalculation } from './powerMaths';

export const PowerCalculator = () => {
  const [mass, setMass] = useState('500');
  const [height, setHeight] = useState('12');
  const [time, setTime] = useState('20');
  const [input, setInput] = useState('4200');
  const result = powerCalculation({ mass: parseFloat(mass), height: parseFloat(height), time: parseFloat(time), input: parseFloat(input) });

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
        {field('Mass lifted (kg)', mass, setMass)}
        {field('Height gained (m)', height, setHeight)}
        {field('Time taken (s)', time, setTime)}
        {field('Motor input power (W)', input, setInput)}
      </Box>
      <Box aria-live="polite" sx={{ display: 'grid', gap: 0.75 }}>
        {row('Useful work, $mgh$', result.work)}
        {row('Useful power, $\\frac{W}{t}$', result.power)}
        {row('Efficiency', result.efficiency)}
        <Typography sx={{ fontSize: 13 }}>Example loaded: a crane lifting a 500 kg crate 12 m in 20 s with a 4.2 kW motor.</Typography>
      </Box>
    </Box>
  );
};
