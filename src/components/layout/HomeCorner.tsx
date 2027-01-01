import Box from '@mui/material/Box';
import { Link as RouterLink, useLocation } from 'react-router';
import { PHONE_CORNER_WIDTH, RAIL_CORNER_HEIGHT, SHORT_CORNER_HEIGHT, shortScreen, tabTextSx } from './railStyles';

const ICON_STROKE_WIDTH = 1.75;

/** The outline takes the text colour, and the corner colour shows through it. */
const HomeIcon = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={ICON_STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5H3.2a.7.7 0 0 1-.5-1.2L11 3.4a1.5 1.5 0 0 1 2 0l8.3 7.9a.7.7 0 0 1-.5 1.2H19V21h-4.5v-6.5h-5V21H5z" />
  </svg>
);

export type HomeCornerProps = {
  readonly color: string;
  readonly contrast: string;
};

/** The top left corner of every page, which links Home. Its grid cell is the first row of the rail. */
export const HomeCorner = ({ color, contrast }: HomeCornerProps) => {
  const { pathname } = useLocation();

  return (
    <Box
      component={RouterLink}
      to="/"
      aria-label="Home"
      aria-current={pathname === '/' ? 'page' : undefined}
      sx={[
        tabTextSx,
        (theme) => ({
          gridColumn: 1,
          gridRow: 1,
          alignSelf: 'start',
          boxSizing: 'border-box',
          height: RAIL_CORNER_HEIGHT,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          alignItems: 'flex-end',
          gap: 0.5,
          p: '12px',
          borderRadius: '46px 0 0 0',
          bgcolor: color,
          color: contrast,
          textDecoration: 'none',
          textTransform: 'uppercase',
          displayPrint: 'none',
          transition: 'filter .15s',
          [shortScreen(theme)]: { height: SHORT_CORNER_HEIGHT, p: '6px 12px', flexDirection: 'row', alignItems: 'center', borderRadius: '30px 0 0 0' },
          '&:hover': { filter: 'brightness(1.12)' },
          '&:focus-visible': { outline: '3px solid', outlineColor: 'text.primary', outlineOffset: -6 },
          [theme.breakpoints.down('md')]: {
            alignSelf: 'stretch',
            width: PHONE_CORNER_WIDTH,
            height: 'auto',
            minHeight: RAIL_CORNER_HEIGHT,
            mb: 1.5,
            p: 1,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '20px 0 0 0',
          },
        }),
      ]}
    >
      <HomeIcon />
      <Box component="span" sx={(theme) => ({ [theme.breakpoints.down('md')]: { display: 'none' } })}>
        Home
      </Box>
    </Box>
  );
};
