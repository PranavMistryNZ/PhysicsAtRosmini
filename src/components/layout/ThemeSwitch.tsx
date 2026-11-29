import Box from '@mui/material/Box';
import Switch from '@mui/material/Switch';
import { useColorScheme } from '@mui/material/styles';

/** Light or dark for this visit. Follows the system until the student picks one. */
export const ThemeSwitch = () => {
  const { colorScheme, setMode } = useColorScheme();

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontSize: 12, color: 'text.secondary', whiteSpace: 'nowrap' }}>
      <span aria-hidden="true">Dark</span>
      <Switch
        checked={colorScheme === 'light'}
        onChange={(_event, isLight) => setMode(isLight ? 'light' : 'dark')}
        slotProps={{ input: { 'aria-label': 'Use light mode' } }}
      />
      <span aria-hidden="true">Light</span>
    </Box>
  );
};
