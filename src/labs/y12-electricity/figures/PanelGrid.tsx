import Box from '@mui/material/Box';
import type { ReactNode } from 'react';

type PanelGridProps = {
  /** Narrower than this and a panel gets a row to itself, so its labels stay legible. */
  readonly minPanelPx: number;
  readonly children: ReactNode;
};

/** Small drawings side by side, wrapping to fewer columns as the screen narrows. */
export const PanelGrid = ({ minPanelPx, children }: PanelGridProps) => (
  <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${minPanelPx}px), 1fr))`, gap: 1 }}>{children}</Box>
);
