import Box from '@mui/material/Box';
import type { ReactNode } from 'react';
import type { LabSummary } from '../progress/summary';

const RATING_COLORS = { confident: 'tone.excellence', gettingThere: 'tone.merit', notYet: 'tone.warning' };

const Segment = ({ color, share }: { readonly color: string; readonly share: number }) => (
  <Box sx={{ width: `${(100 * share).toFixed(1)}%`, height: '100%', bgcolor: color }} />
);

/** Confident, getting there and not yet as shares of the statements in a lab. */
export const RatingBar = ({ summary, height = 12 }: { readonly summary: LabSummary; readonly height?: number }) => {
  const { conf, get, not, total } = summary;
  const all = Math.max(1, total);

  return (
    <Box
      role="img"
      aria-label={`${conf} confident, ${get} getting there, ${not} not yet, of ${total}`}
      sx={{ display: 'flex', height, borderRadius: '6px', overflow: 'hidden', bgcolor: 'surface.inset', border: 1, borderColor: 'divider' }}
    >
      <Segment color={RATING_COLORS.confident} share={conf / all} />
      <Segment color={RATING_COLORS.gettingThere} share={get / all} />
      <Segment color={RATING_COLORS.notYet} share={not / all} />
    </Box>
  );
};

/** A small colour square before a label in a key. */
export const Swatch = ({ color, children }: { readonly color: string; readonly children: ReactNode }) => (
  <span>
    <Box component="i" sx={{ display: 'inline-block', width: 10, height: 10, borderRadius: '3px', mr: 0.5, verticalAlign: '-1px', bgcolor: color, border: 1, borderColor: 'divider' }} />
    {children}
  </span>
);

/** What the three bar colours mean, followed by anything the page adds. */
export const RatingKey = ({ children }: { readonly children?: ReactNode }) => (
  <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', fontSize: 12, color: 'text.secondary' }}>
    <Swatch color={RATING_COLORS.confident}>Confident</Swatch>
    <Swatch color={RATING_COLORS.gettingThere}>Getting there</Swatch>
    <Swatch color={RATING_COLORS.notYet}>Not yet</Swatch>
    {children}
  </Box>
);
