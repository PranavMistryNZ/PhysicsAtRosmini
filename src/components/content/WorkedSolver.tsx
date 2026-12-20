import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from './MathText';

export type SolverField = { readonly label: string; readonly initial: string };

/** One line of a worked solution: a short title and the TeX of its working. */
export type SolverStep = { readonly title: string; readonly tex: string };

type WorkedSolverProps = {
  readonly fields: readonly SolverField[];
  /** Turns the typed numbers (NaN for a blank or unreadable box) into the steps, or undefined when they cannot be solved. */
  readonly solve: (values: readonly number[]) => readonly SolverStep[] | undefined;
  /** Shown instead of the steps when `solve` returns undefined. */
  readonly invalidText: string;
};

/** Number boxes beside a worked solution that updates as the student types their own values. */
export const WorkedSolver = ({ fields, solve, invalidText }: WorkedSolverProps) => {
  const [texts, setTexts] = useState(() => fields.map(({ initial }) => initial));
  const steps = solve(texts.map(Number.parseFloat));

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 2 }}>
      <Box sx={{ display: 'grid', gap: 1.5, alignContent: 'start' }}>
        {fields.map(({ label }, index) => (
          <TextField
            key={label}
            size="small"
            type="number"
            label={label}
            value={texts[index]}
            slotProps={{ htmlInput: { step: 'any', inputMode: 'decimal' } }}
            onChange={(event) => setTexts((all) => all.map((text, position) => (position === index ? event.target.value : text)))}
          />
        ))}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>Worked solution</Typography>
        {steps ? (
          steps.map(({ title, tex }) => (
            // KaTeX does not wrap, so a formula wider than a phone scrolls within its own line.
            <Typography key={title} component="p" sx={{ m: 0, mb: 1, overflowX: 'auto' }}>
              <strong>{title}</strong> <MathText>{`$${tex}$`}</MathText>
            </Typography>
          ))
        ) : (
          <Typography>{invalidText}</Typography>
        )}
      </Box>
    </Box>
  );
};
