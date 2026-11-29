import { styled } from '@mui/material/styles';

/** A row of steps joined by arrows. Put each step in a span and each arrow in an i. */
export const Chain = styled('div')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 6,
  alignItems: 'center',
  margin: '12px 0',
  '& > span': {
    background: theme.vars.palette.surface.inset,
    border: `1px solid ${theme.vars.palette.divider}`,
    borderRadius: 8,
    padding: '7px 10px',
    fontSize: 13,
  },
  '& i': { fontStyle: 'normal', color: 'var(--topic)', fontWeight: 800 },
}));
