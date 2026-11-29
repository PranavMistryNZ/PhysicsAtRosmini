import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

export type CardTone = 'neutral' | 'achieved' | 'merit' | 'excellence' | 'warning';

export type ContentCardProps = {
  readonly tone?: CardTone;
  readonly title: string;
  readonly children: ReactNode;
};

const toneColor = (tone: CardTone) => (tone === 'neutral' ? 'var(--mui-palette-divider)' : `var(--mui-palette-tone-${tone})`);

export const ContentCard = ({ tone = 'neutral', title, children }: ContentCardProps) => (
  <Paper variant="outlined" sx={{ p: '13px 14px', minWidth: 0, bgcolor: 'surface.raised', borderTop: `4px solid ${toneColor(tone)}`, borderRadius: 2.5 }}>
    <Typography component="h3" sx={{ m: '0 0 8px', fontSize: 16, fontWeight: 700 }}>
      {title}
    </Typography>
    {children}
  </Paper>
);
