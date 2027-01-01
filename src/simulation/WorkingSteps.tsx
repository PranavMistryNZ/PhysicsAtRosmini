import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useState } from 'react';
import { MathText } from '../components/content/MathText';

/** One line of exam working. Both strings may hold $...$ maths and **bold**. */
export type WorkingStep = { readonly title: string; readonly text: string };

export type WorkingStepsProps = {
  /** Built from the simulation's current settings, so the numbers follow the sliders. */
  readonly steps: readonly WorkingStep[];
};

/** Exam-style working for the numbers in a simulation, revealed one step at a time. Put it inside a ControlBar. */
export const WorkingSteps = ({ steps }: WorkingStepsProps) => {
  const [shownCount, setShownCount] = useState(0);
  const shown = steps.slice(0, shownCount);
  const isAllShown = shownCount >= steps.length;

  return (
    <Box component="section" aria-label="Exam working" sx={{ gridColumn: '1 / -1', p: '9px 12px', borderLeft: '5px solid var(--topic)', bgcolor: 'surface.inset', fontSize: 13, lineHeight: 1.6 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
        <Box component="strong" sx={{ color: 'var(--topic)', mr: 'auto' }}>
          Exam working
        </Box>
        <Button size="small" variant="contained" disabled={isAllShown} onClick={() => setShownCount(shownCount + 1)}>
          {shownCount === 0 ? 'Show step 1' : 'Next step'}
        </Button>
        <Button size="small" variant="outlined" disabled={isAllShown} onClick={() => setShownCount(steps.length)}>
          Show all
        </Button>
        <Button size="small" variant="outlined" disabled={shownCount === 0} onClick={() => setShownCount(0)}>
          Hide
        </Button>
      </Box>
      {shown.length > 0 && (
        <Box component="ol" aria-live="polite" sx={{ m: 0, mt: 1, pl: 3 }}>
          {shown.map((step) => (
            <li key={step.title}>
              <strong>
                <MathText>{step.title}</MathText>:
              </strong>{' '}
              <MathText>{step.text}</MathText>
            </li>
          ))}
        </Box>
      )}
    </Box>
  );
};
