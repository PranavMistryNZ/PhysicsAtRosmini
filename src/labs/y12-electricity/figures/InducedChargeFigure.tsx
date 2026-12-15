import { LabFigure } from '../../../components/content/LabFigure';
import { Arrow, IntoPage } from './Arrow';
import { PanelGrid } from './PanelGrid';
import { PositiveCharge } from './PositiveCharge';
import { SlapHandPanel } from './SlapHandPanel';

const CAPTION =
  'Left: a metal rod moves right at velocity v through a field B into the page. Imagine the rod is full of positive charges moving with it. Each feels a force up the rod, so positive charge piles up at the top: the top end is +, the bottom end is −. Right: the right-hand slap rule. Fingers into the page along B, thumb right along the rod\'s velocity v: the palm faces up, the way the positive charges are pushed.';

const ROD_X = 200;
const ROD_HALF_WIDTH = 15;
const ROD_TOP = 30;
const ROD_BOTTOM = 230;
const PILED_YS = [46, 64, 82];
const MOVING_CHARGE_Y = 160;
const FIELD_XS = [45, 105, 315, 370];
const FIELD_YS = [85, 145, 205];

const RodPanel = () => (
  <svg viewBox="0 0 400 260" role="img" aria-label="A metal rod moving right through a field into the page. Positive charges in the rod are pushed up, so they pile up at the top end, which becomes positive. The bottom end is negative.">
    {FIELD_YS.flatMap((y) => FIELD_XS.map((x) => <IntoPage key={`${x}-${y}`} x={x} y={y} className="mark" />))}
    <text className="t4" x="392" y="15" textAnchor="end" fontSize="12" fontWeight="700">
      B into the page
    </text>

    <rect x={ROD_X - ROD_HALF_WIDTH} y={ROD_TOP} width={ROD_HALF_WIDTH * 2} height={ROD_BOTTOM - ROD_TOP} rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
    <text className="t2" x={ROD_X} y={ROD_TOP - 6} textAnchor="middle" fontSize="24" fontWeight="700">
      +
    </text>
    <text className="mu" x={ROD_X} y={ROD_BOTTOM + 24} textAnchor="middle" fontSize="26" fontWeight="700">
      −
    </text>
    {PILED_YS.map((y) => (
      <PositiveCharge key={y} at={[ROD_X, y]} radius={7} />
    ))}
    <PositiveCharge at={[ROD_X, MOVING_CHARGE_Y]} radius={7} />

    <Arrow from={[ROD_X - 35, MOVING_CHARGE_Y + 20]} to={[ROD_X - 35, MOVING_CHARGE_Y - 50]} tone="force" />
    <text className="t2" x={ROD_X - 43} y={MOVING_CHARGE_Y - 12} textAnchor="end" fontSize="13" fontWeight="700">
      F on +
    </text>
    <Arrow from={[ROD_X + 25, 120]} to={[ROD_X + 90, 120]} tone="motion" />
    <text className="t3" x={ROD_X + 55} y="110" textAnchor="middle" fontSize="13" fontWeight="700" fontStyle="italic">
      v
    </text>

    <text className="t2" x={ROD_X + 25} y="58" fontSize="12" fontWeight="700">
      + charges pile up here
    </text>
    <text className="mu" x={ROD_X + 25} y={ROD_BOTTOM - 4} fontSize="12" fontWeight="700">
      this end is left −
    </text>
  </svg>
);

/** Why the top of a moving rod becomes positive: imagined positive charges pushed along the rod, and the slap rule that finds the way. */
export const InducedChargeFigure = () => (
  <LabFigure caption={CAPTION}>
    <PanelGrid minPanelPx={300}>
      <RodPanel />
      <SlapHandPanel
        thumb="Thumb: v"
        palm="Palm: + charges go up"
        note="Thumb along the rod's velocity. The palm points to the + end."
        label="The right-hand slap rule for the rod. Fingers point into the page along B, the thumb points right along the rod's velocity, and the palm faces up: positive charges are pushed to the top of the rod."
      />
    </PanelGrid>
  </LabFigure>
);
