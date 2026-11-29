import Box from '@mui/material/Box';
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';
import type { LabMeta } from '../labs/catalog';
import { hubColor, yearColor } from './hubColors';

export const labPath = (lab: LabMeta) => `/y${lab.year}/${lab.slug}`;

/** The grid the cards of one year sit in. */
export const LabCardGrid = ({ children }: { readonly children: ReactNode }) => (
  <Box
    sx={(theme) => ({
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
      gap: 1.5,
      [theme.breakpoints.down('md')]: { gridTemplateColumns: '1fr' },
    })}
  >
    {children}
  </Box>
);

export type LabCardFrameProps = {
  readonly lab: LabMeta;
  /** Where the card goes. Without it the card is plain, for a lab that is not open yet. */
  readonly to?: string;
  /** A dashed, faded card for a lab that has nothing to show. */
  readonly isFaded?: boolean;
  readonly children: ReactNode;
};

/** A card in the colour of the lab's year. A link when it has a destination. */
export const LabCardFrame = ({ lab, to, isFaded, children }: LabCardFrameProps) => (
  <Box
    component={to ? RouterLink : 'div'}
    to={to}
    sx={(theme) => ({
      '--c': hubColor(theme, yearColor(lab.year)),
      display: 'flex',
      flexDirection: 'column',
      gap: 1,
      color: 'text.primary',
      textDecoration: 'none',
      bgcolor: 'background.paper',
      border: 1,
      borderColor: 'divider',
      borderLeft: `8px ${isFaded ? 'dashed' : 'solid'} var(--c)`,
      borderRadius: '6px 18px 18px 6px',
      p: '14px 16px',
      minHeight: 150,
      opacity: isFaded ? 0.6 : 1,
      breakInside: 'avoid',
      transition: 'transform .15s, border-color .15s, box-shadow .15s',
      ...(to && { '&:hover, &:focus-visible': { transform: 'translateY(-3px)', borderColor: 'var(--c)', boxShadow: '0 10px 26px -14px var(--c)' } }),
    })}
  >
    {children}
  </Box>
);
