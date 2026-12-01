import Box from '@mui/material/Box';
import logoUrl from './rosmini-logo.png';

// Widths and height in the logo file's own pixels: the crest is at its left edge and the school name at its right.
const LOGO_HEIGHT = 442;
const CREST_WIDTH = 511;
const NAME_WIDTH = 710;

const partSx = { display: 'block', height: '100%', objectFit: 'cover' };

/** The school logo. It shows one file as two parts, so dark mode can turn the black name white and leave the crest's colours alone. */
export const SchoolCrest = () => (
  <Box sx={(theme) => ({ display: 'flex', flexShrink: 0, gap: 1.5, height: 88, [theme.breakpoints.down('md')]: { height: 44, gap: 0.75 } })}>
    <Box component="img" src={logoUrl} alt="Rosmini College" sx={[partSx, { aspectRatio: `${CREST_WIDTH} / ${LOGO_HEIGHT}`, objectPosition: 'left' }]} />
    <Box
      component="img"
      src={logoUrl}
      alt=""
      sx={[
        partSx,
        { aspectRatio: `${NAME_WIDTH} / ${LOGO_HEIGHT}`, objectPosition: 'right' },
        (theme) => theme.applyStyles('dark', { filter: 'brightness(0) invert(1)', '@media print': { filter: 'none' } }),
      ]}
    />
  </Box>
);
