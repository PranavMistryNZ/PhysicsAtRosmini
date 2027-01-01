import TextField from '@mui/material/TextField';

export type PredictFieldProps = {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
};

/** A box for a number the student predicts. Empty means no prediction yet. */
export const PredictField = ({ label, value, onChange }: PredictFieldProps) => (
  <TextField size="small" type="number" label={label} value={value} slotProps={{ htmlInput: { step: 'any' } }} onChange={(event) => onChange(event.target.value)} />
);
