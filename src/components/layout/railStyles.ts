import type { Theme } from '@mui/material/styles';

/** The sizes the Home menu and the lab menus share, so the menu stays put when a lab opens. */
export const RAIL_WIDTH = '150px';
export const RAIL_GAP = 1;
export const FRAME_COLUMN_GAP = 1.5;
export const TOP_BAR_HEIGHT = 18;
export const SHORT_TOP_BAR_HEIGHT = 8;

export const tabTextSx = { fontSize: 13, fontWeight: 700, letterSpacing: '.06em', lineHeight: 1.2 };

export const railCodeSx = { fontSize: 22, letterSpacing: '.02em', lineHeight: 1 };

export const RAIL_CORNER_HEIGHT = 96;
/** The corner on a short screen, which holds the Home icon and the compact header. */
export const SHORT_CORNER_HEIGHT = 56;
/** On phones the Home corner and the menu below it share this width. */
export const PHONE_CORNER_WIDTH = 92;

/** A screen this tall or shorter, such as a classroom projector, gets a compact header. Phone layouts keep their own rules. */
export const SHORT_SCREEN_MAX_HEIGHT_PX = 800;
export const shortScreen = (theme: Theme) => `@media (max-height: ${SHORT_SCREEN_MAX_HEIGHT_PX}px) and (min-width: ${theme.breakpoints.values.md}px)`;

/** On a short screen the search icon sits in the corner of the tab row, which keeps this much room free. */
export const SEARCH_BUTTON_SPACE_PX = 44;

/** Starts the menu one gap below the Home corner, which sits outside the menu. */
export const railTopSx = (theme: Theme) => ({
  mt: `calc(${RAIL_CORNER_HEIGHT}px + ${theme.spacing(RAIL_GAP)})`,
  [shortScreen(theme)]: { mt: `calc(${SHORT_CORNER_HEIGHT}px + ${theme.spacing(RAIL_GAP)})` },
  [theme.breakpoints.down('md')]: { mt: 0 },
});

export const railEndSx = (theme: Theme) => ({ flex: 1, minHeight: 40, borderRadius: '0 0 0 46px', [theme.breakpoints.down('md')]: { borderRadius: '0 0 0 20px' } });

export const railLinkSx = (isActive: boolean) => ({
  ...tabTextSx,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-end',
  alignItems: 'flex-end',
  gap: 0.5,
  textAlign: 'right',
  textDecoration: 'none',
  minHeight: 84,
  p: '12px',
  borderRadius: '0 20px 20px 0',
  filter: isActive ? 'none' : 'saturate(.75) brightness(.9)',
  outline: isActive ? '3px solid' : 'none',
  outlineColor: 'text.primary',
  outlineOffset: -6,
  transition: 'transform .15s, filter .15s',
  '&:hover, &:focus-visible': { filter: 'none', transform: 'translateX(3px)' },
});
