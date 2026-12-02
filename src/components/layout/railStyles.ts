import type { Theme } from '@mui/material/styles';

/** The sizes the Home menu and the lab menus share, so the menu stays put when a lab opens. */
export const RAIL_WIDTH = '150px';
export const RAIL_GAP = 1;
export const FRAME_COLUMN_GAP = 1.5;
export const TOP_BAR_HEIGHT = 18;

export const tabTextSx = { fontSize: 13, fontWeight: 700, letterSpacing: '.06em', lineHeight: 1.2 };

export const railCodeSx = { fontSize: 22, letterSpacing: '.02em', lineHeight: 1 };

export const RAIL_CORNER_HEIGHT = 96;
/** On phones the Home corner and the menu below it share this width. */
export const PHONE_CORNER_WIDTH = 92;

/** Starts the menu one gap below the Home corner, which sits outside the menu. */
export const railTopSx = (theme: Theme) => ({ mt: `calc(${RAIL_CORNER_HEIGHT}px + ${theme.spacing(RAIL_GAP)})`, [theme.breakpoints.down('md')]: { mt: 0 } });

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
