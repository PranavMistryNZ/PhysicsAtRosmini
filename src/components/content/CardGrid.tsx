import Box from '@mui/material/Box';
import type { ReactNode } from 'react';

export type CardGridProps = {
  readonly columns: 2 | 3 | 4;
  readonly children: ReactNode;
};

/** Cards side by side. They stack on a phone. */
export const CardGrid = ({ columns, children }: CardGridProps) => (
  <Box
    sx={(theme) => ({
      display: 'grid',
      gap: 1.5,
      my: 1.5,
      gridTemplateColumns: 'minmax(0, 1fr)',
      [theme.breakpoints.up('md')]: { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` },
    })}
  >
    {children}
  </Box>
);
