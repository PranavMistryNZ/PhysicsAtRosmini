import IconButton from '@mui/material/IconButton';
import { useSyncExternalStore, type RefObject } from 'react';
import { palette } from './palette';

const subscribeToFullScreen = (onChange: () => void) => {
  document.addEventListener('fullscreenchange', onChange);

  return () => document.removeEventListener('fullscreenchange', onChange);
};

const ENTER_PATH = 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5';
const EXIT_PATH = 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5';

export type FullScreenButtonProps = {
  /** The canvas frame. Its parent holds the simulation and its controls, and that parent goes full screen. */
  readonly frameRef: RefObject<HTMLElement | null>;
};

/** Hidden where the browser cannot show an element full screen, such as iPhone Safari. */
export const FullScreenButton = ({ frameRef }: FullScreenButtonProps) => {
  const isFullScreen = useSyncExternalStore(subscribeToFullScreen, () => document.fullscreenElement === frameRef.current?.parentElement);
  if (!document.fullscreenEnabled) return null;

  const toggle = async () => {
    if (isFullScreen) return document.exitFullscreen();

    await frameRef.current?.parentElement?.requestFullscreen();
  };
  const label = isFullScreen ? 'Exit full screen' : 'Full screen';

  return (
    <IconButton
      aria-label={label}
      title={label}
      size="small"
      onClick={() => void toggle()}
      sx={{
        position: 'absolute',
        top: 6,
        right: 6,
        color: palette.ink,
        bgcolor: 'rgb(7 11 23 / 70%)',
        '&:hover': { bgcolor: 'rgb(7 11 23 / 90%)' },
        '@media print': { display: 'none' },
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={isFullScreen ? EXIT_PATH : ENTER_PATH} />
      </svg>
    </IconButton>
  );
};
