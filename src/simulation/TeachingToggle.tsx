import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';

type TeachingToggleProps = {
  /** Names the extras the switch shows, such as "Teaching colours and voltage arrows". */
  readonly label: string;
  readonly isOn: boolean;
  readonly onChange: (isOn: boolean) => void;
};

/** The switch that turns a simulation's teaching extras on, or off for plain exam style. */
export const TeachingToggle = ({ label, isOn, onChange }: TeachingToggleProps) => (
  <FormControlLabel
    sx={{ gridColumn: '1 / -1', m: 0 }}
    label={label}
    slotProps={{ typography: { sx: { fontSize: 13 } } }}
    control={<Checkbox size="small" checked={isOn} onChange={(event) => onChange(event.target.checked)} />}
  />
);
