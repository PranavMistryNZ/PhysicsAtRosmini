import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import type { ReactNode } from 'react';

export type IntroStepProps = {
  readonly title: string;
  readonly children: ReactNode;
};

/** One collapsible introduction step. */
export const IntroStep = ({ title, children }: IntroStepProps) => (
  <Accordion
    disableGutters
    square
    sx={{ my: 1.5, bgcolor: 'surface.raised', borderLeft: '5px solid var(--topic)', backgroundImage: 'none', '&::before': { display: 'none' } }}
  >
    <AccordionSummary expandIcon={<span aria-hidden="true">▾</span>} sx={{ fontWeight: 700, color: 'secondary.main' }}>
      {title}
    </AccordionSummary>
    <AccordionDetails>{children}</AccordionDetails>
  </Accordion>
);
