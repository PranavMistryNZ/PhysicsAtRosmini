import Box from '@mui/material/Box';
import type { ReactNode } from 'react';
import { hubColor, type HubColor } from './hubColors';

export type YearBandProps = {
  readonly color: HubColor;
  readonly title: string;
  readonly children?: ReactNode;
};

/** The coloured heading line above each year's cards. */
export const YearBand = ({ color, title, children }: YearBandProps) => (
  <Box sx={(theme) => ({ display: 'flex', alignItems: 'center', gap: 1.25, mt: 1.25, mb: 0.25, color: hubColor(theme, color) })}>
    <Box aria-hidden="true" sx={{ height: 12, flex: '0 0 46px', borderRadius: '6px', bgcolor: 'currentColor' }} />
    <Box component="h2" sx={{ m: 0, fontSize: 15, letterSpacing: '.14em', textTransform: 'uppercase', fontWeight: 400 }}>
      {title}
    </Box>
    <Box aria-hidden="true" sx={{ flex: 1, height: 2, bgcolor: 'divider' }} />
    <Box component="span" sx={{ fontSize: 12, color: 'text.secondary' }}>
      {children}
    </Box>
  </Box>
);
