import { LabFigure } from '../../../components/content/LabFigure';
import { PanelGrid } from './PanelGrid';
import { SlapHandPanel } from './SlapHandPanel';

const CAPTION =
  'Use the slap rule twice. Left: the rod moves right, so with the thumb along v the palm faces up: the induced current I flows up the rod. Right: that current is now in the field, so put the thumb along I (up the rod). The palm faces left: the force F = BIL on the rod points left, opposite to v. The induced current slows the rod down.';

const UP = [0, 1, 0] as const;

/** The slap rule used twice on a rod moving right: first for the induced current, then for the force on that current. */
export const LenzForceFigure = () => (
  <LabFigure caption={CAPTION}>
    <PanelGrid minPanelPx={300}>
      <SlapHandPanel
        thumb="1. Thumb: v"
        palm="Palm up: I up the rod"
        note="Step 1: which way does the induced current flow?"
        label="Step 1. Fingers into the page along B, thumb right along the rod's velocity v. The palm faces up, so the induced current flows up the rod."
      />
      <SlapHandPanel
        thumb="2. Thumb: I"
        palm="Palm left: F = BIL"
        note="Step 2: F points left, against v. The rod slows down."
        label="Step 2. Fingers into the page along B, thumb up along the induced current I. The palm faces left, so the force F = BIL on the rod points left, opposite to its velocity."
        thumbDirection={UP}
        thumbTone="current"
      />
    </PanelGrid>
  </LabFigure>
);
