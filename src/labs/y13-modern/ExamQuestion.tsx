import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

export type ExamQuestionProps = {
  /** For example 'QUESTION ONE'. */
  readonly title: string;
  readonly subject: string;
  readonly children: ReactNode;
};

export const ExamQuestion = ({ title, subject, children }: ExamQuestionProps) => (
  <Box component="section" aria-label={`${title}: ${subject}`} sx={{ my: 2.25, p: '17px 18px', bgcolor: 'surface.inset', border: 1, borderColor: 'divider', borderRadius: 1 }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.25, pb: 1.25, mb: 1.5, fontSize: 13, borderBottom: '1px solid var(--topic)' }}>
      <Typography component="span" sx={{ color: 'var(--topic)', fontWeight: 800, letterSpacing: '.04em', fontSize: 'inherit' }}>
        {title}
      </Typography>
      <Typography component="span" sx={{ color: 'text.secondary', fontSize: 'inherit' }}>
        {subject}
      </Typography>
    </Box>
    {children}
  </Box>
);

/** The mark level a part of a question is pitched at: Achievement, Merit or Excellence. */
export const Level = ({ children }: { readonly children: ReactNode }) => (
  <Typography component="span" sx={{ color: 'secondary.main', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>
    {children}
  </Typography>
);
