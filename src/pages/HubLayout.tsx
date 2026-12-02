import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { Link as RouterLink, useLocation } from 'react-router';
import { HomeCorner } from '../components/layout/HomeCorner';
import { SchoolCrest } from '../components/layout/SchoolCrest';
import { ThemeSwitch } from '../components/layout/ThemeSwitch';
import { FRAME_COLUMN_GAP, PHONE_CORNER_WIDTH, RAIL_GAP, RAIL_WIDTH, TOP_BAR_HEIGHT, railCodeSx, railEndSx, railLinkSx, railTopSx } from '../components/layout/railStyles';
import { TOPIC_CONTRAST } from '../theme/theme';
import { hubColor, type HubColor } from './hubColors';
import { saveYear, useHubYear, type HubYear } from './hubYear';

const FEEDBACK_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSchizHUA4RxM-53Heo9GMfAC-XPuQLlhhcqRJeMv4dWc9PETw/viewform?usp=publish-editor';

type RailEntry = {
  readonly color: HubColor;
  readonly to: string;
  readonly code: string;
  readonly label: string;
  readonly year?: HubYear;
};

const RAIL: readonly RailEntry[] = [
  { color: 'all', to: '/?year=all', code: 'ALL', label: 'Overview', year: 'all' },
  { color: 'y12', to: '/?year=12', code: 'Y12', label: 'Physics', year: '12' },
  { color: 'y13', to: '/?year=13', code: 'Y13', label: 'Physics', year: '13' },
  { color: 'progress', to: '/progress', code: 'MY', label: 'Progress' },
  { color: 'teacher', to: '/teacher', code: 'CLASS', label: 'Teacher view' },
];

export type HubLayoutProps = {
  readonly title: string;
  readonly eyebrow: string;
  readonly accent: HubColor;
  readonly children: ReactNode;
};

const RailLink = ({ entry, isActive }: { readonly entry: RailEntry; readonly isActive: boolean }) => (
  <Box
    component={RouterLink}
    to={entry.to}
    aria-current={isActive ? 'page' : undefined}
    onClick={() => entry.year && saveYear(entry.year)}
    sx={(theme) => ({
      bgcolor: hubColor(theme, entry.color),
      color: 'var(--hub-contrast)',
      ...railLinkSx(isActive),
      [theme.breakpoints.down('md')]: { minHeight: 60, p: '8px 4px', fontSize: 10, borderRadius: '6px', alignItems: 'center', justifyContent: 'center', textAlign: 'center' },
    })}
  >
    <Box component="span" sx={railCodeSx}>
      {entry.code}
    </Box>
    <span>{entry.label}</span>
  </Box>
);

/** The frame the home, My progress and teacher pages share: year rail, header with the theme switch, and footer. */
export const HubLayout = ({ title, eyebrow, accent, children }: HubLayoutProps) => {
  const { pathname } = useLocation();
  const year = useHubYear();

  const isActive = (entry: RailEntry) => (entry.year ? pathname === '/' && entry.year === year : pathname === entry.to);

  return (
    <Box
      sx={(theme) => ({
        '--hub': hubColor(theme, accent),
        '--hub-contrast': TOPIC_CONTRAST.dark,
        ...theme.applyStyles('light', { '--hub-contrast': TOPIC_CONTRAST.light }),
        display: 'grid',
        gridTemplateColumns: `${RAIL_WIDTH} minmax(0, 1fr)`,
        columnGap: FRAME_COLUMN_GAP,
        p: 2,
        '@media print': { display: 'block' },
        [theme.breakpoints.down('md')]: { gridTemplateColumns: `${PHONE_CORNER_WIDTH}px minmax(0, 1fr)`, gridTemplateRows: 'auto 1fr', columnGap: 1, p: '10px' },
      })}
    >
      <HomeCorner color="var(--hub)" contrast="var(--hub-contrast)" />
      <Box
        component="nav"
        aria-label="Year level"
        sx={[
          railTopSx,
          (theme) => ({
            gridColumn: 1,
            gridRow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: RAIL_GAP,
            displayPrint: 'none',
            [theme.breakpoints.down('md')]: { gridRow: 2, gap: 0.75 },
          }),
        ]}
      >
        {RAIL.map((entry) => (
          <RailLink key={entry.to} entry={entry} isActive={isActive(entry)} />
        ))}
        <Box aria-hidden="true" sx={[railEndSx, { bgcolor: 'var(--hub)' }]} />
      </Box>

      <Box component="main" sx={(theme) => ({ display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 0, [theme.breakpoints.down('md')]: { gridColumn: 2, gridRow: '1 / span 2' } })}>
        <Box aria-hidden="true" sx={{ height: TOP_BAR_HEIGHT, bgcolor: 'var(--hub)', borderRadius: '0 9px 9px 0' }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap', px: 0.5 }}>
          <Box sx={(theme) => ({ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0, [theme.breakpoints.down('md')]: { flexDirection: 'column', alignItems: 'flex-start', gap: 0.75 } })}>
            <SchoolCrest />
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: 12, letterSpacing: '.2em', textTransform: 'uppercase', color: 'info.main' }}>{eyebrow}</Typography>
              <Typography component="h1" sx={{ mt: 0.5, fontSize: 'clamp(28px, 4vw, 44px)', letterSpacing: '.08em', textTransform: 'uppercase', fontWeight: 400, overflowWrap: 'anywhere' }}>
                {title}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ displayPrint: 'none' }}>
            <ThemeSwitch />
          </Box>
        </Box>

        {children}

        <Box
          component="footer"
          sx={{ borderTop: '9px solid', borderColor: 'var(--hub)', mt: 2, p: 1.5, textAlign: 'right', color: 'text.secondary', fontSize: 11, letterSpacing: '.12em', displayPrint: 'none' }}
        >
          PHYSICS · ROSMINI COLLEGE | LCARS-INSPIRED CLASSROOM PROTOTYPE
          <br />
          <span>Contact: Pranav Mistry · Rosmini College · pmistry [at] rosmini.school.nz</span>
          <br />
          <span>A work in progress</span>
          <br />
          <Link href={FEEDBACK_FORM} target="_blank" rel="noopener" color="inherit">
            Send feedback
          </Link>
        </Box>
      </Box>
    </Box>
  );
};
