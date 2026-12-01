import Box from '@mui/material/Box';
import Switch, { switchClasses } from '@mui/material/Switch';
import { useColorScheme } from '@mui/material/styles';

const SWITCH_WIDTH = 72;
const SWITCH_HEIGHT = 38;
const THUMB_SIZE = 30;
const THUMB_MARGIN = (SWITCH_HEIGHT - THUMB_SIZE) / 2;
const THUMB_TRAVEL = SWITCH_WIDTH - SWITCH_HEIGHT;

const THUMB_COLOR = '#0b50e0';
const ACTIVE_ICON_COLOR = '#ffffff';
const LIGHT_MODE = { track: '#ffffff', inactiveIcon: '#66778a' };
const DARK_MODE = { track: '#171a1f', inactiveIcon: '#a3a7ad' };

const SunIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="5" fill="currentColor" stroke="none" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);

const MoonIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />
  </svg>
);

/** Light or dark for this visit. Follows the system until the student picks one. */
export const ThemeSwitch = () => {
  const { colorScheme, setMode } = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Box
      sx={[
        { '--track': LIGHT_MODE.track, '--inactive-icon': LIGHT_MODE.inactiveIcon, position: 'relative', justifySelf: 'end', width: SWITCH_WIDTH, height: SWITCH_HEIGHT },
        (theme) => theme.applyStyles('dark', { '--track': DARK_MODE.track, '--inactive-icon': DARK_MODE.inactiveIcon }),
      ]}
    >
      <Switch
        checked={isDark}
        onChange={(_event, isDarkChosen) => setMode(isDarkChosen ? 'dark' : 'light')}
        slotProps={{ input: { 'aria-label': 'Use dark mode' } }}
        sx={{
          width: SWITCH_WIDTH,
          height: SWITCH_HEIGHT,
          p: 0,
          borderRadius: 999,
          // The switch clips its contents, so the focus outline goes on the switch itself.
          '&:has(:focus-visible)': { outline: '3px solid', outlineColor: 'text.primary', outlineOffset: 3 },
          [`& .${switchClasses.switchBase}`]: { p: `${THUMB_MARGIN}px` },
          [`& .${switchClasses.switchBase}.${switchClasses.checked}`]: { transform: `translateX(${THUMB_TRAVEL}px)` },
          [`& .${switchClasses.thumb}`]: { width: THUMB_SIZE, height: THUMB_SIZE, bgcolor: THUMB_COLOR, boxShadow: 'none' },
          [`& .${switchClasses.switchBase}.Mui-focusVisible`]: { outline: 'none' },
          // Includes the base class so it beats MUI's own colour for a switch that is on.
          [`& .${switchClasses.switchBase} + .${switchClasses.track}, & .${switchClasses.switchBase}.${switchClasses.checked} + .${switchClasses.track}`]: {
            boxSizing: 'border-box',
            border: '1px solid',
            borderColor: 'text.secondary',
            borderRadius: 999,
            bgcolor: 'var(--track)',
            opacity: 1,
          },
        }}
      />
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          display: 'grid',
          gridTemplateColumns: `repeat(2, ${THUMB_SIZE}px)`,
          justifyContent: 'space-between',
          placeItems: 'center',
          px: `${THUMB_MARGIN}px`,
          pointerEvents: 'none',
          '& svg': { display: 'block' },
        }}
      >
        <Box sx={{ color: isDark ? 'var(--inactive-icon)' : ACTIVE_ICON_COLOR }}>
          <SunIcon />
        </Box>
        <Box sx={{ color: isDark ? ACTIVE_ICON_COLOR : 'var(--inactive-icon)' }}>
          <MoonIcon />
        </Box>
      </Box>
    </Box>
  );
};
