import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentType } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { installCanvasBrowser, recordingContext } from '../../../test/browserFakes';
import { theme } from '../../../theme/theme';
import { BridgeLab } from './BridgeLab';
import { BungLab } from './BungLab';
import { CircularLab } from './CircularLab';
import { CollideLab } from './CollideLab';
import { DragLab } from './DragLab';
import { EnergyTrackLab } from './EnergyTrackLab';
import { ForceVectorsLab } from './ForceVectorsLab';
import { ImpulseLab } from './ImpulseLab';
import { LauncherLab } from './LauncherLab';
import { LiftLab } from './LiftLab';
import { MotionGraphsLab } from './MotionGraphsLab';
import { NewtonLab } from './NewtonLab';
import { PowerLab } from './PowerLab';
import { ProjectileLab } from './ProjectileLab';
import { RampLab } from './RampLab';
import { RelativeVelocityLab } from './RelativeVelocityLab';
import { SeesawLab } from './SeesawLab';
import { SpringboardLab } from './SpringboardLab';
import { SpringsLab } from './SpringsLab';
import { StoppingLab } from './StoppingLab';
import { TorqueLab } from './TorqueLab';
import { VectorAdditionLab } from './VectorAdditionLab';
import { VerticalLab } from './VerticalLab';

const LABS: readonly (readonly [string, ComponentType])[] = [
  ['BridgeLab', BridgeLab],
  ['BungLab', BungLab],
  ['CircularLab', CircularLab],
  ['CollideLab', CollideLab],
  ['DragLab', DragLab],
  ['EnergyTrackLab', EnergyTrackLab],
  ['ForceVectorsLab', ForceVectorsLab],
  ['ImpulseLab', ImpulseLab],
  ['LauncherLab', LauncherLab],
  ['LiftLab', LiftLab],
  ['MotionGraphsLab', MotionGraphsLab],
  ['NewtonLab', NewtonLab],
  ['PowerLab', PowerLab],
  ['ProjectileLab', ProjectileLab],
  ['RampLab', RampLab],
  ['RelativeVelocityLab', RelativeVelocityLab],
  ['SeesawLab', SeesawLab],
  ['SpringboardLab', SpringboardLab],
  ['SpringsLab', SpringsLab],
  ['StoppingLab', StoppingLab],
  ['TorqueLab', TorqueLab],
  ['VectorAdditionLab', VectorAdditionLab],
  ['VerticalLab', VerticalLab],
];

beforeEach(() => {
  installCanvasBrowser();
  // A recording context lets the draw code run, so the exam-style drawing is exercised too.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(recordingContext([]));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test.for(LABS)('%s teaching switch starts on and turns off to the exam style', ([, Lab]) => {
  render(
    <ThemeProvider theme={theme} defaultMode="light">
      <Lab />
    </ThemeProvider>,
  );
  const toggle = screen.getByRole('checkbox', { name: /teaching/i });

  expect(toggle).toBeChecked();
  fireEvent.click(toggle);
  expect(toggle).not.toBeChecked();
});
