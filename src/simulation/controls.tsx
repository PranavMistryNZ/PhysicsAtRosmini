import Slider from '@mui/material/Slider';
import TextField from '@mui/material/TextField';
import { styled } from '@mui/material/styles';
import { useId } from 'react';
import { MathText } from '../components/content/MathText';

/** Panel under a canvas. Put SliderControl, SelectControl, buttons and a Readout inside. */
export const ControlBar = styled('div')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
  gap: '8px 18px',
  alignItems: 'start',
  marginTop: 6,
  padding: '10px 14px 12px',
  background: theme.vars.palette.surface.inset,
  border: `1px solid ${theme.vars.palette.divider}`,
  borderTop: '3px solid var(--topic)',
  borderRadius: 8,
  // A message is a sentence, too long to read in one control's column.
  '& > .MuiAlert-root': { gridColumn: '1 / -1' },
}));

export const Readout = styled('div')(({ theme }) => ({
  gridColumn: '1 / -1',
  padding: '9px 12px',
  background: theme.vars.palette.surface.inset,
  borderLeft: '5px solid var(--topic)',
  fontSize: 13,
  lineHeight: 1.55,
  fontVariantNumeric: 'lining-nums tabular-nums',
  '& strong': { color: 'var(--topic)' },
}));

const ControlLabel = styled('label')({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  gap: '0 8px',
  fontSize: 13,
  // A long value drops onto its own line, right-aligned, instead of running into the next control.
  '& output': { marginLeft: 'auto', textAlign: 'right', color: 'var(--topic)', fontVariantNumeric: 'lining-nums tabular-nums' },
});

/** Grid items default to their content's width; zero lets a control shrink to its column. */
const ControlCell = styled('div')({ minWidth: 0 });

export type SliderControlProps = {
  /** May hold `$...$` maths. */
  readonly label: string;
  readonly value: number;
  /** The current value as shown, with its unit. */
  readonly text: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly isDisabled?: boolean;
  readonly onChange: (value: number) => void;
};

export const SliderControl = ({ label, value, text, min, max, step, isDisabled = false, onChange }: SliderControlProps) => {
  const labelId = useId();

  return (
    <ControlCell>
      <ControlLabel id={labelId}>
        <span>
          <MathText>{label}</MathText>
        </span>
        <output>{text}</output>
      </ControlLabel>
      <Slider
        aria-labelledby={labelId}
        aria-valuetext={text}
        size="small"
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={isDisabled}
        sx={{ color: 'var(--topic)' }}
        onChange={(_event, next) => onChange(Array.isArray(next) ? (next[0] ?? value) : next)}
      />
    </ControlCell>
  );
};

export type SelectOption = { readonly value: string; readonly label: string };

export type SelectControlProps = {
  readonly label: string;
  readonly value: string;
  readonly options: readonly SelectOption[];
  readonly onChange: (value: string) => void;
};

// A native select always shows an option, so the label must stay raised even when the value is empty.
export const SelectControl = ({ label, value, options, onChange }: SelectControlProps) => (
  <TextField select size="small" label={label} value={value} slotProps={{ select: { native: true }, inputLabel: { shrink: true } }} onChange={(event) => onChange(event.target.value)}>
    {options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </TextField>
);
