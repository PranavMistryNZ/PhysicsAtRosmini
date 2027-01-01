import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import type { ReactNode } from 'react';
import { MathText } from './MathText';

export type DisclosureProps = {
  readonly title: ReactNode;
  readonly children: ReactNode;
};

/** Hidden until opened. A string title may hold $...$ maths. Lessons use it as IntroStep, WorkedExample and ModelAnswer, so every collapsible panel looks the same. */
export const Disclosure = ({ title, children }: DisclosureProps) => (
  <Accordion
    disableGutters
    square
    sx={{ my: 1.25, bgcolor: 'surface.inset', border: 1, borderColor: 'divider', borderLeft: '5px solid var(--topic)', borderRadius: 1.5, backgroundImage: 'none', '&::before': { display: 'none' } }}
  >
    <AccordionSummary expandIcon={<span aria-hidden="true">▾</span>} sx={{ fontWeight: 700, color: 'var(--topic)' }}>
      {typeof title === 'string' ? <MathText>{title}</MathText> : title}
    </AccordionSummary>
    <AccordionDetails sx={{ fontSize: 14, lineHeight: 1.6 }}>{children}</AccordionDetails>
  </Accordion>
);
