import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { Link as RouterLink, useLocation } from 'react-router';
import { ThemeSwitch } from '../components/layout/ThemeSwitch';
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
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-end',
      alignItems: 'flex-end',
      textDecoration: 'none',
      textAlign: 'right',
      fontWeight: 700,
      fontSize: 13,
      letterSpacing: '.06em',
      minHeight: 76,
      p: '12px 14px',
      borderRadius: '0 20px 20px 0',
      filter: isActive ? 'none' : 'saturate(.75) brightness(.9)',
      outline: isActive ? '3px solid' : 'none',
      outlineColor: 'text.primary',
      outlineOffset: -6,
      transition: 'transform .15s, filter .15s',
      '&:hover, &:focus-visible': { filter: 'none', transform: 'translateX(3px)' },
      [theme.breakpoints.down('md')]: { minHeight: 52, minWidth: 72, flex: 1, borderRadius: '14px', alignItems: 'center', justifyContent: 'center', textAlign: 'center', p: 1 },
    })}
  >
    <Box component="span" sx={{ fontSize: 22, letterSpacing: '.02em', lineHeight: 1 }}>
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
        gridTemplateColumns: '150px minmax(0, 1fr)',
        columnGap: 1.5,
        p: 2,
        '@media print': { display: 'block' },
        [theme.breakpoints.down('md')]: { gridTemplateColumns: '1fr', p: '12px 16px' },
      })}
    >
      <Box
        component="nav"
        aria-label="Year level"
        sx={(theme) => ({
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          displayPrint: 'none',
          [theme.breakpoints.down('md')]: { flexDirection: 'row', gap: 0.75, overflowX: 'auto' },
        })}
      >
        <Box aria-hidden="true" sx={(theme) => ({ height: 96, bgcolor: 'var(--hub)', borderRadius: '46px 0 0 0', [theme.breakpoints.down('md')]: { display: 'none' } })} />
        {RAIL.map((entry) => (
          <RailLink key={entry.to} entry={entry} isActive={isActive(entry)} />
        ))}
        <Box
          aria-hidden="true"
          sx={(theme) => ({ flex: 1, minHeight: 40, bgcolor: 'secondary.main', borderRadius: '0 0 0 46px', opacity: 0.85, [theme.breakpoints.down('md')]: { display: 'none' } })}
        />
      </Box>

      <Box component="main" sx={(theme) => ({ display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 0, [theme.breakpoints.down('md')]: { mt: 1.25 } })}>
        <Box aria-hidden="true" sx={{ height: 18, bgcolor: 'var(--hub)', borderRadius: '0 9px 9px 0' }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap', px: 0.5 }}>
          <Box>
            <Typography sx={{ fontSize: 12, letterSpacing: '.2em', textTransform: 'uppercase', color: 'info.main' }}>{eyebrow}</Typography>
            <Typography component="h1" sx={{ mt: 0.5, fontSize: 'clamp(28px, 4vw, 44px)', letterSpacing: '.08em', textTransform: 'uppercase', fontWeight: 400 }}>
              {title}
            </Typography>
          </Box>
          <Box sx={{ displayPrint: 'none' }}>
            <ThemeSwitch />
          </Box>
        </Box>

        {children}

        <Box
          component="footer"
          sx={{ borderTop: '9px solid', borderColor: 'secondary.main', mt: 2, p: 1.5, textAlign: 'right', color: 'text.secondary', fontSize: 11, letterSpacing: '.12em', displayPrint: 'none' }}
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
