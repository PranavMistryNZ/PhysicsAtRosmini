import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { ThemeSwitch } from './ThemeSwitch';

export type LabHeaderProps = {
  readonly eyebrow: string;
  readonly title: string;
  /** Lines shown on the right, for example the standard and the credits. */
  readonly details: readonly string[];
};

const pillSx = { borderRadius: 999, height: 30, bgcolor: 'var(--topic)', color: 'var(--topic-contrast)', fontWeight: 800, fontSize: 12, letterSpacing: '.1em', '&:hover': { bgcolor: 'var(--topic)', filter: 'brightness(1.12)' } };

export const LabHeader = ({ eyebrow, title, details }: LabHeaderProps) => (
  <Box component="header" sx={{ display: 'flex', gap: 1.25, alignItems: 'stretch', minHeight: 98 }}>
    <Box aria-hidden="true" sx={(theme) => ({ bgcolor: 'var(--topic)', borderRadius: '70px 0 0 0', width: 145, flexShrink: 0, [theme.breakpoints.down('md')]: { width: 26, borderRadius: '20px 0 0 0' } })} />
    <Box sx={{ flex: 1, minWidth: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.25, pt: 1.25, pl: 1.75, borderTop: '17px solid var(--topic)' }}>
      <Box>
        <Typography sx={{ textTransform: 'uppercase', letterSpacing: '.18em', color: 'info.main', fontSize: 12 }}>{eyebrow}</Typography>
        <Typography component="h1" sx={{ m: 0, fontSize: 'clamp(22px, 3vw, 38px)', letterSpacing: '.06em', textTransform: 'uppercase', fontWeight: 400, hyphens: 'auto', overflowWrap: 'anywhere' }}>
          {title}
        </Typography>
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
          <Button component={RouterLink} to="/" size="small" sx={pillSx}>
            Home
          </Button>
          <Button component={RouterLink} to="/progress" size="small" sx={pillSx}>
            My progress
          </Button>
          <ThemeSwitch />
        </Box>
      </Box>
    </Box>
  </Box>
);
