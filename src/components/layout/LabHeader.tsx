import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { PHONE_CORNER_WIDTH, SHORT_TOP_BAR_HEIGHT, TOP_BAR_HEIGHT, shortScreen } from './railStyles';
import { SchoolCrest } from './SchoolCrest';
import { ThemeSwitch } from './ThemeSwitch';

export type LabHeaderProps = {
  readonly eyebrow: string;
  readonly title: string;
  /** Lines shown on the right, for example the standard and the credits. */
  readonly details: readonly string[];
};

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
      [shortScreen(theme)]: { mb: 0.75 },
      [theme.breakpoints.down('md')]: { gridColumn: '1 / -1', ml: `calc(${PHONE_CORNER_WIDTH}px + ${theme.spacing(1)})` },
    })}
  >
    <Box
      sx={(theme) => ({
        flex: 1,
        minWidth: 0,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 1.25,
        pt: 1.5,
        px: 0.5,
        borderTop: `${TOP_BAR_HEIGHT}px solid var(--topic)`,
        [shortScreen(theme)]: { pt: 0.5, borderTopWidth: SHORT_TOP_BAR_HEIGHT },
      })}
    >
      <Box sx={(theme) => ({ display: 'flex', alignSelf: 'flex-start', alignItems: 'flex-start', gap: 2, minWidth: 0, [shortScreen(theme)]: { alignSelf: 'center', alignItems: 'center', gap: 1.5 }, [theme.breakpoints.down('md')]: { flexDirection: 'column', gap: 0.75 } })}>
        <SchoolCrest />
        <Box sx={(theme) => ({ minWidth: 0, [shortScreen(theme)]: { display: 'flex', alignItems: 'baseline', gap: 1.5 } })}>
          <Typography sx={{ textTransform: 'uppercase', letterSpacing: '.18em', color: 'info.main', fontSize: 12 }}>{eyebrow}</Typography>
          <Typography
            component="h1"
            sx={(theme) => ({ m: 0, fontSize: 'clamp(22px, 3vw, 38px)', letterSpacing: '.06em', textTransform: 'uppercase', fontWeight: 400, hyphens: 'auto', overflowWrap: 'anywhere', [shortScreen(theme)]: { fontSize: 22 } })}
          >
            {title}
          </Typography>
        </Box>
      </Box>
      <Box sx={(theme) => ({ [shortScreen(theme)]: { display: 'flex', alignItems: 'center', gap: 1.5 } })}>
        <Typography sx={(theme) => ({ color: 'secondary.main', textAlign: 'right', fontSize: 13, [shortScreen(theme)]: { fontSize: 11, '& br': { display: 'none' }, '& span': { mr: 1 } }, [theme.breakpoints.down('md')]: { display: 'none' } })}>
          {details.map((line) => (
            <span key={line}>
              {line}
              <br />
            </span>
          ))}
        </Typography>
        <Box sx={(theme) => ({ display: 'grid', gap: 0.75, width: 'max-content', ml: 'auto', mt: 0.75, [shortScreen(theme)]: { mt: 0 } })}>
          <ThemeSwitch />
        </Box>
      </Box>
    </Box>
  </Box>
);
