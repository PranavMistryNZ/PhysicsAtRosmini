import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

/** The "Common misconceptions" panel under a graph. Put a bulleted list inside. */
export const Misconceptions = ({ children }: { readonly children: ReactNode }) => (
  <Box sx={{ my: 1.5, p: '10px 14px', bgcolor: 'surface.inset', borderLeft: '4px solid', borderColor: 'tone.warning', borderRadius: 1 }}>
    <Typography component="strong" sx={{ color: 'tone.warning' }}>
      Common misconceptions
    </Typography>
    {children}
  </Box>
);
