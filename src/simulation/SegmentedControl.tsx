import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

export type SegmentedControlProps<Choice extends string> = {
  readonly label: string;
  readonly value: Choice;
  readonly options: readonly (readonly [value: Choice, label: string])[];
  readonly onChange: (value: Choice) => void;
};

/** One choice always stays pressed, like the old segmented buttons. */
export const SegmentedControl = <Choice extends string>({ label, value, options, onChange }: SegmentedControlProps<Choice>) => (
  <ToggleButtonGroup exclusive size="small" value={value} aria-label={label} onChange={(_event, next: Choice | null) => next && onChange(next)}>
    {options.map(([choice, text]) => (
      <ToggleButton key={choice} value={choice}>
        {text}
      </ToggleButton>
    ))}
  </ToggleButtonGroup>
);
