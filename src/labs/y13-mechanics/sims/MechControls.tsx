import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { Fragment, type ReactNode } from 'react';
import { MathText } from '../../../components/content/MathText';
import { Readout } from '../../../simulation/controls';

/** Readout lines with $...$ maths and **bold**. */
export const MechReadout = ({ lines }: { readonly lines: readonly string[] }) => (
  <Readout>
    {lines.map((lineText, lineIndex) => (
      <Fragment key={lineIndex}>
        {lineIndex > 0 && <br />}
        {lineText.split('**').map((part, partIndex) => {
          const content = <MathText>{part}</MathText>;

          return partIndex % 2 ? <strong key={partIndex}>{content}</strong> : <Fragment key={partIndex}>{content}</Fragment>;
        })}
      </Fragment>
    ))}
  </Readout>
);

export const ButtonRow = ({ children }: { readonly children: ReactNode }) => <Box sx={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: 1 }}>{children}</Box>;

type ActionButtonProps = { readonly label: string; readonly onClick: () => void; readonly isDisabled?: boolean };

export const ActionButton = ({ label, onClick, isDisabled = false }: ActionButtonProps) => (
  <Button variant="outlined" size="small" onClick={onClick} disabled={isDisabled}>
    {label}
  </Button>
);

export const ToggleBox = ({ label, checked, onChange }: { readonly label: string; readonly checked: boolean; readonly onChange: (checked: boolean) => void }) => (
  <FormControlLabel control={<Checkbox size="small" checked={checked} onChange={(event) => onChange(event.target.checked)} />} label={label} />
);
