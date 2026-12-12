import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

/** "In plain words": the one-sentence idea of a lesson step, before the detail. */
export const PlainWords = ({ children }: { readonly children: ReactNode }) => (
  <Box sx={{ my: 1.5, p: '10px 14px', bgcolor: 'surface.inset', borderLeft: '4px solid var(--topic)', borderRadius: 1, '& > p:first-of-type': { mt: 0.5 }, '& > p:last-of-type': { mb: 0 } }}>
    <Typography component="strong" sx={{ color: 'var(--topic)' }}>
      In plain words
    </Typography>
    {children}
  </Box>
);
