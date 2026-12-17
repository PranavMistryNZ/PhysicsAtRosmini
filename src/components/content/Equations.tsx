import { styled } from '@mui/material/styles';

/** Below these container widths the grid drops to two equations a row, then one. */
const TWO_COLUMNS_BELOW_PX = 720;
const ONE_COLUMN_BELOW_PX = 440;

const columns = (count: number) => `repeat(${count}, max-content max-content)`;

/**
 * A grid of equations with their equals signs lined up down each column.
 * Write each equation as two maths pieces, the left side and then the rest from the equals sign:
 * `$v$ ${}= \frac{\Delta d}{\Delta t}$`.
 */
export const Equations = styled('div')({
  containerType: 'inline-size',
  overflowX: 'auto',
  '& p': {
    display: 'grid',
    gridTemplateColumns: columns(3),
    rowGap: 10,
    alignItems: 'baseline',
    [`@container (width < ${TWO_COLUMNS_BELOW_PX}px)`]: { gridTemplateColumns: columns(2) },
    [`@container (width < ${ONE_COLUMN_BELOW_PX}px)`]: { gridTemplateColumns: columns(1) },
  },
  '& p > :nth-child(odd)': { justifySelf: 'end' },
  '& p > :nth-child(even)': { paddingRight: '2.5em' },
});
