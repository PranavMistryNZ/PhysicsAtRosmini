import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { PHONE_CORNER_WIDTH, TOP_BAR_HEIGHT } from './railStyles';
import { SchoolCrest } from './SchoolCrest';
import { ThemeSwitch } from './ThemeSwitch';

export type LabHeaderProps = {
  readonly eyebrow: string;
  readonly title: string;
  /** Lines shown on the right, for example the standard and the credits. */
  readonly details: readonly string[];
};

const pillSx = { borderRadius: 999, height: 30, bgcolor: 'var(--topic)', color: 'var(--topic-contrast)', fontWeight: 800, fontSize: 12, letterSpacing: '.1em', '&:hover': { bgcolor: 'var(--topic)', filter: 'brightness(1.12)' } };

export const LabHeader = ({ eyebrow, title, details }: LabHeaderProps) => (
  <Box
    component="header"
    sx={(theme) => ({
      gridColumn: 2,
      gridRow: 1,
      display: 'flex',
      minWidth: 0,
      mb: 1.5,
      // A margin, not padding, so the header does not cover the Home corner and take its taps.
      [theme.breakpoints.down('md')]: { gridColumn: '1 / -1', ml: `calc(${PHONE_CORNER_WIDTH}px + ${theme.spacing(1)})` },
    })}
  >
    <Box sx={{ flex: 1, minWidth: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.25, pt: 1.5, px: 0.5, borderTop: `${TOP_BAR_HEIGHT}px solid var(--topic)` }}>
      <Box sx={(theme) => ({ display: 'flex', alignSelf: 'flex-start', alignItems: 'flex-start', gap: 2, minWidth: 0, [theme.breakpoints.down('md')]: { flexDirection: 'column', gap: 0.75 } })}>
        <SchoolCrest />
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ textTransform: 'uppercase', letterSpacing: '.18em', color: 'info.main', fontSize: 12 }}>{eyebrow}</Typography>
          <Typography component="h1" sx={{ m: 0, fontSize: 'clamp(22px, 3vw, 38px)', letterSpacing: '.06em', textTransform: 'uppercase', fontWeight: 400, hyphens: 'auto', overflowWrap: 'anywhere' }}>
            {title}
          </Typography>
        </Box>
      </Box>
      <Box>
        <Typography sx={(theme) => ({ color: 'secondary.main', textAlign: 'right', fontSize: 13, [theme.breakpoints.down('md')]: { display: 'none' } })}>
          {details.map((line) => (
            <span key={line}>
              {line}
              <br />
            </span>
          ))}
        </Typography>
        <Box sx={{ display: 'grid', gap: 0.75, width: 'max-content', ml: 'auto', mt: 0.75 }}>
          <Button component={RouterLink} to="/progress" size="small" sx={pillSx}>
            My progress
          </Button>
          <ThemeSwitch />
        </Box>
      </Box>
    </Box>
  </Box>
);
