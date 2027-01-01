import { createTheme } from '@mui/material/styles';

type Surfaces = {
  /** Intro steps and cards, one step above the pane. */
  readonly raised: string;
  /** Readouts and control bars, one step below the pane. */
  readonly inset: string;
  /** Tabs that are not selected. */
  readonly tab: string;
  readonly tabText: string;
};

/** Grade colours for cards and ratings. */
type Tones = {
  readonly achieved: string;
  readonly merit: string;
  readonly excellence: string;
  readonly warning: string;
};

declare module '@mui/material/styles' {
  interface CssThemeVariables {
    enabled: true;
  }
  interface Palette {
    surface: Surfaces;
    tone: Tones;
  }
  interface PaletteOptions {
    surface?: Surfaces;
    tone?: Tones;
  }
}

/** Text on a topic colour: the topic colours are bright in dark mode and deep in light mode. */
export const TOPIC_CONTRAST = { dark: '#1a1505', light: '#ffffff' };

export const PHONE_BREAKPOINT = 700;

const FONT_FAMILY = "Georgia, 'Times New Roman', serif";
const FOCUS_OUTLINE_WIDTH = 3;

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    dark: {
      palette: {
        mode: 'dark',
        primary: { main: '#a99be4', contrastText: '#0d0c17' },
        secondary: { main: '#f0a66a' },
        info: { main: '#87bbec' },
        background: { default: '#05060b', paper: '#121526' },
        text: { primary: '#f3edf5', secondary: '#c2bed4' },
        divider: '#41445b',
        surface: { raised: '#1c2238', inset: '#080d1b', tab: '#3b3850', tabText: '#ffffff' },
        tone: { achieved: '#87bbec', merit: '#f2c35b', excellence: '#5fd39a', warning: '#f07a7a' },
      },
    },
    light: {
      palette: {
        mode: 'light',
        primary: { main: '#5b4cb3', contrastText: '#ffffff' },
        secondary: { main: '#a8541a' },
        info: { main: '#214f88' },
        background: { default: '#eef2f7', paper: '#ffffff' },
        text: { primary: '#1b2430', secondary: '#536274' },
        divider: '#c6d0db',
        surface: { raised: '#f5f8fc', inset: '#eef3f8', tab: '#d7dee8', tabText: '#24303d' },
        tone: { achieved: '#2d5f99', merit: '#a8741a', excellence: '#2d7a4f', warning: '#b0325a' },
      },
    },
  },
  shape: { borderRadius: 4 },
  typography: { fontFamily: FONT_FAMILY, body1: { lineHeight: 1.48 } },
  breakpoints: { values: { xs: 0, sm: 600, md: PHONE_BREAKPOINT + 1, lg: 1000, xl: 1400 } },
  components: {
    MuiButtonBase: {
      defaultProps: { disableRipple: true },
      styleOverrides: {
        root: ({ theme: t }) => ({
          '&.Mui-focusVisible': { outline: `${FOCUS_OUTLINE_WIDTH}px solid ${t.vars.palette.text.primary}`, outlineOffset: 3 },
        }),
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        // Georgia draws old-style numbers by default, which sit lower and smaller than capitals.
        // Form controls take their font from the browser, not the body, so they are set too.
        'body, button, input, select, textarea': { fontVariantNumeric: 'lining-nums' },
        body: { overflowX: 'hidden' },
        // The block a simulation shows full screen: the simulation (which grows) above its controls.
        ':fullscreen': { display: 'flex', flexDirection: 'column', gap: 6, padding: 12, overflow: 'auto', backgroundColor: 'var(--mui-palette-background-paper)' },
        'a:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible, summary:focus-visible': {
          outline: `${FOCUS_OUTLINE_WIDTH}px solid currentColor`,
          outlineOffset: 3,
        },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
});
