import Box from '@mui/material/Box';
import crestUrl from './rosmini-crest.svg';
import { shortScreen } from './railStyles';
import nameUrl from './rosmini-name.svg';

const partSx = { display: 'block', height: '100%', width: 'auto' };

/** The school logo. The crest and the name are separate drawings, so dark mode can turn the black name white and leave the crest's colours alone. */
export const SchoolCrest = () => (
  <Box sx={(theme) => ({ display: 'flex', flexShrink: 0, gap: 1.5, height: 88, [shortScreen(theme)]: { height: 40, gap: 1 }, [theme.breakpoints.down('md')]: { height: 44, gap: 0.75 } })}>
    <Box component="img" src={crestUrl} alt="Rosmini College" sx={partSx} />
    <Box
      component="img"
      src={nameUrl}
      alt=""
      sx={[partSx, (theme) => theme.applyStyles('dark', { filter: 'brightness(0) invert(1)', '@media print': { filter: 'none' } })]}
    />
  </Box>
);
