import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { CONVERTER_DEFAULTS, convertUnits, QUANTITY_NAMES, UNITS, type Quantity } from './numbersMaths';

export const UnitConverter = () => {
  const [quantity, setQuantity] = useState<Quantity>('len');
  const [value, setValue] = useState(CONVERTER_DEFAULTS.len.value);
  const [from, setFrom] = useState(CONVERTER_DEFAULTS.len.from);
  const [to, setTo] = useState(CONVERTER_DEFAULTS.len.to);
  const converted = convertUnits(quantity, parseFloat(value), from, to);

  const chooseQuantity = (next: Quantity) => {
    setQuantity(next);
    setValue(CONVERTER_DEFAULTS[next].value);
    setFrom(CONVERTER_DEFAULTS[next].from);
    setTo(CONVERTER_DEFAULTS[next].to);
  };
  const unitField = (label: string, current: string, onChange: (next: string) => void) => (
    <TextField select size="small" label={label} value={current} onChange={(event) => onChange(event.target.value)}>
      {UNITS[quantity].map(([unit]) => (
        <MenuItem key={unit} value={unit}>{unit}</MenuItem>
      ))}
    </TextField>
  );

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        <TextField select size="small" label="Quantity" value={quantity} onChange={(event) => chooseQuantity(event.target.value as Quantity)}>
          {QUANTITY_NAMES.map(([id, name]) => (
            <MenuItem key={id} value={id}>{name}</MenuItem>
          ))}
        </TextField>
        <TextField size="small" type="number" label="Value" value={value} slotProps={{ htmlInput: { step: 'any', inputMode: 'decimal' } }} onChange={(event) => setValue(event.target.value)} />
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
          {unitField('From', from, setFrom)}
          {unitField('To', to, setTo)}
        </Box>
      </Box>
      <Box aria-live="polite" sx={{ display: 'grid', gap: 0.75 }}>
        <Typography>Converted <strong>{converted?.result ?? '–'}</strong></Typography>
        <Typography sx={{ fontSize: 13 }}>{converted?.how ?? ''}</Typography>
      </Box>
    </Box>
  );
};
