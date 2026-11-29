import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../components/content/MathText';
import { EXAMPLE_FISSION, massEnergyWorking, type MassUnit } from './massEnergy';

export const EnergyCalculator = () => {
  const [before, setBefore] = useState(EXAMPLE_FISSION.before);
  const [after, setAfter] = useState(EXAMPLE_FISSION.after);
  const [reactions, setReactions] = useState(EXAMPLE_FISSION.reactionsPerSecond);
  const [unit, setUnit] = useState<MassUnit>('kg');

  const field = (label: string, value: string, onChange: (next: string) => void) => (
    <TextField size="small" label={label} value={value} slotProps={{ htmlInput: { inputMode: 'decimal' } }} onChange={(event) => onChange(event.target.value)} />
  );

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
      <Box sx={{ display: 'grid', gap: 1.5, alignContent: 'start' }}>
        {field('Mass before (kg, or u)', before, setBefore)}
        {field('Mass after (kg, or u)', after, setAfter)}
        <ToggleButtonGroup exclusive size="small" value={unit} aria-label="Mass unit" onChange={(_event, next: MassUnit | null) => next && setUnit(next)}>
          <ToggleButton value="kg">kg</ToggleButton>
          <ToggleButton value="u">u (atomic mass units)</ToggleButton>
        </ToggleButtonGroup>
        {field('Reactions per second (optional)', reactions, setReactions)}
        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
          Type powers of ten as 3.09e-28. The example loaded is one U-235 fission: (neutron + U-235) → products.
        </Typography>
      </Box>
      <Box aria-live="polite" sx={{ display: 'grid', gap: 0.75, alignContent: 'start' }}>
        {massEnergyWorking(before, after, reactions, unit).map((line) => (
          <MathText key={line}>{line}</MathText>
        ))}
      </Box>
    </Box>
  );
};
