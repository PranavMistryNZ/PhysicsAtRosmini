import TextField from '@mui/material/TextField';
import type { ReactNode } from 'react';

type SelectFieldProps<Value extends string> = {
  readonly label: string;
  /** Absent until the student chooses. */
  readonly value: Value | undefined;
  readonly options: readonly (readonly [value: Value, text: string])[];
  readonly onChange: (value: Value) => void;
  readonly helperText?: ReactNode;
};

/** A native select, so it works with a keyboard and a screen reader as it is. */
export const SelectField = <Value extends string>({ label, value, options, onChange, helperText }: SelectFieldProps<Value>) => (
  <TextField
    select
    size="small"
    label={label}
    value={value ?? ''}
    helperText={helperText}
    slotProps={{ select: { native: true }, inputLabel: { shrink: true } }}
    onChange={(event) => {
      const chosen = options.find(([option]) => option === event.target.value);
      if (chosen) onChange(chosen[0]);
    }}
  >
    <option value="" disabled>
      Choose...
    </option>
    {options.map(([option, text]) => (
      <option key={option} value={option}>
        {text}
      </option>
    ))}
  </TextField>
);
