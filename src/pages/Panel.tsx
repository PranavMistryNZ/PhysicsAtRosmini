import Box from '@mui/material/Box';
import type { ReactNode } from 'react';

export type PanelProps = {
  readonly accent: 'primary' | 'info' | 'secondary';
  readonly title?: string;
  /** Hides the panel when printing. */
  readonly noPrint?: boolean;
  readonly children: ReactNode;
};

/** A bordered section with a coloured left edge and an optional heading. */
export const Panel = ({ accent, title, noPrint, children }: PanelProps) => (
  <Box
    component="section"
    sx={{
      '& > p': { m: 0 },
      bgcolor: 'background.paper',
      border: 1,
      borderColor: 'divider',
      borderLeft: '8px solid',
      borderLeftColor: `${accent}.main`,
      borderRadius: '6px 18px 18px 6px',
      p: '14px 16px',
      display: 'flex',
      flexDirection: 'column',
      gap: 1.25,
      displayPrint: noPrint ? 'none' : undefined,
      breakInside: 'avoid',
    }}
  >
    {title && (
      <Box component="h2" sx={{ m: 0, fontSize: 15, letterSpacing: '.14em', textTransform: 'uppercase', color: `${accent}.main`, fontWeight: 400 }}>
        {title}
      </Box>
    )}
    {children}
  </Box>
);
