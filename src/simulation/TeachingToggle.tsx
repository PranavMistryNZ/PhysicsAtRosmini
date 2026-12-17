import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';

type TeachingToggleProps = { readonly isOn: boolean; readonly onChange: (isOn: boolean) => void };

/** The switch that turns a circuit simulation's teaching extras on, or off for plain exam style. */
export const TeachingToggle = ({ isOn, onChange }: TeachingToggleProps) => (
  <FormControlLabel
    sx={{ gridColumn: '1 / -1', m: 0 }}
    label="Teaching colours and voltage arrows"
    slotProps={{ typography: { sx: { fontSize: 13 } } }}
    control={<Checkbox size="small" checked={isOn} onChange={(event) => onChange(event.target.checked)} />}
  />
);
