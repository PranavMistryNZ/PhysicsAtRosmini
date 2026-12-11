import Box from '@mui/material/Box';
import type { ReactNode } from 'react';
import { MathText } from '../../../components/content/MathText';
import { palette } from '../../../simulation/palette';
import { SIMULATION_RADIUS_PX } from '../../../simulation/SimulationCanvas';
import { WIDE_LABEL_ROOM, WIDE_LEVELS_FRACTION } from './energyLevelsDrawing';
import { lowerLevel, seriesOf, type Jump } from './hydrogen';
import { rydbergWorking } from './rydbergWorking';

/** Below this container width the working sits under the canvas, not in the space right of the levels. */
const BESIDE_MIN_WIDTH_PX = 960;
/** Level with n = 2 on the wide canvas, where the space right of the levels starts to be empty. */
const BESIDE_TOP_PX = 130;
const BESIDE_RIGHT_PX = 16;

const besideLeft = `calc(${WIDE_LEVELS_FRACTION * 100}% + ${WIDE_LABEL_ROOM}px)`;

const Panel = ({ children }: { readonly children: ReactNode }) => (
  <Box
    sx={{
      mt: 1,
      px: 2,
      py: 1,
      display: 'flex',
      flexDirection: 'column',
      gap: 1,
      fontSize: '0.9rem',
      lineHeight: 1.3,
      color: palette.ink,
      background: palette.background,
      border: `1px solid ${palette.frameBorder}`,
      borderRadius: `${SIMULATION_RADIUS_PX}px`,
      [`@container (width >= ${BESIDE_MIN_WIDTH_PX}px)`]: { position: 'absolute', top: BESIDE_TOP_PX, left: besideLeft, right: BESIDE_RIGHT_PX, m: 0, p: 0, border: 'none', pointerEvents: 'none' },
    }}
  >
    {children}
  </Box>
);

/** The Rydberg working for one jump, over the empty right of a wide canvas or under a narrow one. Lay it out inside a container that holds the canvas. */
export const RydbergWorkingPanel =({ jump }: { readonly jump: Jump | undefined }) => {
  if (!jump) {
    return (
      <Panel>
        <Box sx={{ color: palette.muted }}>Make a jump to see the Rydberg working here.</Box>
      </Panel>
    );
  }

  const { title, lines } = rydbergWorking(jump);

  return (
    <Panel>
      <Box sx={{ color: seriesOf(lowerLevel(jump)).color, fontWeight: 600 }}>
        <MathText>{title}</MathText>
      </Box>
      {lines.map((line) => (
        <div key={line}>
          <MathText>{line}</MathText>
        </div>
      ))}
    </Panel>
  );
};
