import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

export type ChoiceGroupProps<Value extends string> = {
  readonly label: string;
  readonly value: Value;
  readonly options: readonly { readonly value: Value; readonly label: string }[];
  readonly onChange: (value: Value) => void;
};

/** One choice from a row of buttons. Pressing the chosen button again keeps it chosen. */
export const ChoiceGroup = <Value extends string>({ label, value, options, onChange }: ChoiceGroupProps<Value>) => (
  <ToggleButtonGroup exclusive size="small" value={value} aria-label={label} sx={{ flexWrap: 'wrap' }} onChange={(_event, next: Value | null) => next && onChange(next)}>
    {options.map((option) => (
      <ToggleButton key={option.value} value={option.value}>
        {option.label}
      </ToggleButton>
    ))}
  </ToggleButtonGroup>
);
