import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import type { ReactNode } from 'react';

const Banner = styled('div')(({ theme }) => ({
  background: `linear-gradient(90deg, color-mix(in srgb, var(--topic) 18%, ${theme.vars.palette.surface.inset}), ${theme.vars.palette.surface.inset})`,
  borderLeft: '6px solid var(--topic)',
  padding: '13px 16px',
  borderRadius: 4,
  marginBottom: 16,
}));

export type SectionIdentityProps = {
  readonly number: string;
  readonly title: string;
  readonly children?: ReactNode;
};

/** The banner at the top of a section: its number and title, then a line saying what it covers. scripts/prerender.ts uses that line as the page description. */
export const SectionIdentity = ({ number, title, children }: SectionIdentityProps) => (
  <Banner>
    <Typography component="strong" sx={{ color: 'var(--topic)', fontSize: 17, fontWeight: 700 }}>
      {number} {title}
    </Typography>
    {children ? (
      <Typography data-summary sx={{ mt: 0.5, fontSize: 13, color: 'text.secondary' }}>
        {children}
      </Typography>
    ) : null}
  </Banner>
);
