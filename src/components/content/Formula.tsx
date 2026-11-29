import { styled } from '@mui/material/styles';

/** A display formula, centred between two rules. Write the maths inside as $$...$$. */
export const Formula = styled('div')(({ theme }) => ({
  margin: '12px 0',
  padding: '12px 8px',
  textAlign: 'center',
  overflowX: 'auto',
  fontSize: 20,
  color: theme.vars.palette.info.main,
  borderTop: `1px solid ${theme.vars.palette.divider}`,
  borderBottom: `1px solid ${theme.vars.palette.divider}`,
  '& .katex-display': { margin: 0 },
  '& .katex': { fontSize: '1.3em' },
}));
