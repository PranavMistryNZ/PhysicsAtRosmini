import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Fab from '@mui/material/Fab';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { lazy, Suspense, useRef, useState, type PointerEvent } from 'react';

const SiteCalculator = lazy(() => import('./SiteCalculator').then((module) => ({ default: module.SiteCalculator })));

type Position = { readonly left: number; readonly top: number };
type DragState = {
  readonly startX: number;
  readonly startY: number;
  readonly origLeft: number;
  readonly origTop: number;
  readonly width: number;
  readonly height: number;
};

const FAB_OFFSET = 20;
const PANEL_BOTTOM_OFFSET = 84;
const PANEL_WIDTH = 320;

const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), Math.max(min, max));

const CalculatorIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="2" width="16" height="20" rx="2" />
    <line x1="8" y1="6" x2="16" y2="6" />
    <line x1="8" y1="11" x2="8.01" y2="11" />
    <line x1="12" y1="11" x2="12.01" y2="11" />
    <line x1="16" y1="11" x2="16.01" y2="11" />
    <line x1="8" y1="15" x2="8.01" y2="15" />
    <line x1="12" y1="15" x2="12.01" y2="15" />
    <line x1="16" y1="15" x2="16.01" y2="15" />
    <line x1="8" y1="19" x2="8.01" y2="19" />
    <line x1="12" y1="19" x2="16" y2="19" />
  </svg>
);

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

/** Floating button fixed bottom-right that toggles a non-modal scientific calculator panel. */
export const CalculatorButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const theme = useTheme();
  const isNarrow = useMediaQuery(theme.breakpoints.down('sm'));

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (isNarrow || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest('button')) return;

    const panel = panelRef.current;
    if (!panel) return;
    const rect = panel.getBoundingClientRect();

    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      origLeft: rect.left,
      origTop: rect.top,
      width: rect.width,
      height: rect.height,
    };
    setIsDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;

    const left = clamp(drag.origLeft + (event.clientX - drag.startX), 0, window.innerWidth - drag.width);
    const top = clamp(drag.origTop + (event.clientY - drag.startY), 0, window.innerHeight - drag.height);
    setPosition({ left, top });
  };

  const stopDragging = () => {
    dragRef.current = null;
    setIsDragging(false);
  };

  const desktopPosition =
    position === null ? { right: FAB_OFFSET, bottom: PANEL_BOTTOM_OFFSET } : { left: position.left, top: position.top };

  return (
    <>
      <Fab
        color="primary"
        size="medium"
        aria-label="Open calculator"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        sx={{
          position: 'fixed',
          right: FAB_OFFSET,
          bottom: FAB_OFFSET,
          zIndex: (t) => t.zIndex.modal,
          '@media print': { display: 'none' },
        }}
      >
        <CalculatorIcon />
      </Fab>

      {isOpen && (
        <Paper
          ref={panelRef}
          role="dialog"
          aria-label="Calculator"
          elevation={8}
          sx={{
            position: 'fixed',
            zIndex: (t) => t.zIndex.modal,
            border: 1,
            borderColor: 'divider',
            overflow: 'hidden',
            '@media print': { display: 'none' },
            ...(isNarrow
              ? {
                  left: 0,
                  right: 0,
                  bottom: 0,
                  width: '100%',
                  borderBottomLeftRadius: 0,
                  borderBottomRightRadius: 0,
                }
              : {
                  ...desktopPosition,
                  width: PANEL_WIDTH,
                  maxWidth: 'calc(100vw - 16px)',
                }),
          }}
        >
          <Box
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={stopDragging}
            onPointerCancel={stopDragging}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 1.5,
              py: 0.75,
              borderBottom: 1,
              borderColor: 'divider',
              bgcolor: 'surface.raised',
              userSelect: 'none',
              touchAction: isNarrow ? 'auto' : 'none',
              cursor: isNarrow ? 'default' : isDragging ? 'grabbing' : 'grab',
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              Calculator
            </Typography>
            <IconButton size="small" aria-label="Close calculator" onClick={() => setIsOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>

          <Box sx={{ p: 1.25 }}>
            <Suspense
              fallback={
                <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
                  <CircularProgress aria-label="Loading calculator" size={28} />
                </Box>
              }
            >
              <SiteCalculator />
            </Suspense>
          </Box>
        </Paper>
      )}
    </>
  );
};
