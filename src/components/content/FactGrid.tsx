import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

/** Short facts in a row, for example the standard, the credits and the assessment type. */
export const FactGrid = ({ children }: { readonly children: ReactNode }) => (
  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 1.25, my: 1.75 }}>{children}</Box>
);

export type FactProps = {
  readonly label: string;
  readonly children: ReactNode;
};

export const Fact = ({ label, children }: FactProps) => (
  <Box sx={{ bgcolor: 'surface.inset', border: 1, borderColor: 'divider', borderRadius: 2, p: '10px 12px' }}>
    <Typography component="span" sx={{ display: 'block', fontSize: 11, letterSpacing: '.08em', textTransform: 'uppercase', color: 'text.secondary' }}>
      {label}
    </Typography>
    <Typography component="strong" sx={{ fontSize: 15, fontWeight: 700 }}>
      {children}
    </Typography>
  </Box>
);
