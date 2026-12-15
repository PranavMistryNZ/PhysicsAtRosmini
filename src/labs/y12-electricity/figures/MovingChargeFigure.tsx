import type { ReactNode } from 'react';
import { LabFigure } from '../../../components/content/LabFigure';
import { Arrow, IntoPage, OutOfPage } from './Arrow';
import { PanelGrid } from './PanelGrid';
import { PositiveCharge } from './PositiveCharge';
import { SlapHandPanel } from './SlapHandPanel';

const CAPTION =
  'Left: a positive charge q enters a magnetic field B (into the page, the shaded region) with velocity v. It feels a force F = Bqv at right angles to v, so its path (the yellow line) bends into a circle. Middle: the right-hand slap rule finds the direction. Fingers into the page along B, thumb right along v (the movement of positive charge): the palm faces up, so F is up the page. Right: why. The moving charge makes its own field, out of the page above its path and into the page below. Above, the two fields cancel and the field is weaker; below, they add and the field is stronger. The charge is pushed from the stronger field towards the weaker field: up the page.';

const VIEW_BOX = '0 0 400 260';

type ScreenPoint = readonly [number, number];

/** The field region of the first panel, and the circle the charge follows once inside it. */
const FIELD_LEFT = 130;
const ENTRY: ScreenPoint = [FIELD_LEFT, 210];
const PATH_RADIUS = 110;
const PATH_CENTRE: ScreenPoint = [ENTRY[0], ENTRY[1] - PATH_RADIUS];
const ENTERING_XS = [160, 220, 280, 340, 380];
const ENTERING_YS = [35, 90, 145, 200, 245];

/** A point on the charge's circle at `angle` from straight down, measured round towards the right. */
const onPath = (angle: number): ScreenPoint => [PATH_CENTRE[0] + PATH_RADIUS * Math.sin(angle), PATH_CENTRE[1] + PATH_RADIUS * Math.cos(angle)];

/** The force arrow at `angle` round the path, pointing at the centre of the circle. */
const centreward = (angle: number, length: number): readonly [ScreenPoint, ScreenPoint] => {
  const from = onPath(angle);

  return [from, [from[0] - Math.sin(angle) * length, from[1] - Math.cos(angle) * length]];
};

const PATH_END_ANGLE = Math.PI * 0.8;
const PATH = `M20 ${ENTRY[1]}H${ENTRY[0]}A${PATH_RADIUS} ${PATH_RADIUS} 0 0 0 ${onPath(PATH_END_ANGLE).join(' ')}`;
const [entryForceFrom, entryForceTo] = centreward(0, 55);
const [laterForceFrom, laterForceTo] = centreward(Math.PI / 4, 55);

const START: ScreenPoint = [60, ENTRY[1]];

/** Runs once along the path, rests at the end, then starts again. */
const TRIP_SECONDS = 5;
const TRIP_SHARE_MOVING = 0.8;

/** Shows the still copy instead of the moving one when the reader asks for less motion. */
const MOTION_CSS = `.entering-still{display:none}@media (prefers-reduced-motion: reduce){.entering-moving{display:none}.entering-still{display:inline}}`;

const VelocityArrow = () => <Arrow from={[15, 0]} to={[50, 0]} tone="motion" />;

/** Carries its children along the path; `isTurning` also turns them to face the way the charge moves. */
const AlongPath = ({ isTurning, children }: { readonly isTurning: boolean; readonly children: ReactNode }) => (
  <g>
    {children}
    <animateMotion
      path={PATH}
      dur={`${TRIP_SECONDS}s`}
      repeatCount="indefinite"
      rotate={isTurning ? 'auto' : '0'}
      keyPoints="0;1;1"
      keyTimes={`0;${TRIP_SHARE_MOVING};1`}
      calcMode="linear"
    />
  </g>
);

const EnteringPanel = () => (
  <svg viewBox={VIEW_BOX} role="img" aria-label="A positive charge moving right enters a field into the page. The force on it is up, at right angles to its velocity, so its path curves up into a circle.">
    <style>{MOTION_CSS}</style>
    <rect x={FIELD_LEFT} y="15" width={395 - FIELD_LEFT} height="240" className="f4" opacity="0.1" />
    {ENTERING_YS.flatMap((y) => ENTERING_XS.map((x) => <IntoPage key={`${x}-${y}`} x={x} y={y} className="mark" />))}
    <text className="t4" x="392" y="15" textAnchor="end" fontSize="12" fontWeight="700">
      B into the page
    </text>

    <path className="c3 thin" d={PATH} opacity="0.4" />
    <text className="mu" x={START[0] - 12} y={START[1] + 28} fontSize="13" fontWeight="700" fontStyle="italic">
      +q
    </text>
    <text className="t3" x="90" y={ENTRY[1] - 10} fontSize="13" fontWeight="700" fontStyle="italic">
      v
    </text>
    {/* The plus sign stays upright so it never looks like a field cross; only the velocity arrow turns. */}
    <g className="entering-moving">
      <AlongPath isTurning>
        <VelocityArrow />
      </AlongPath>
      <AlongPath isTurning={false}>
        <PositiveCharge at={[0, 0]} />
      </AlongPath>
    </g>
    <g className="entering-still" transform={`translate(${START.join(' ')})`}>
      <PositiveCharge at={[0, 0]} />
      <VelocityArrow />
    </g>

    <Arrow from={entryForceFrom} to={entryForceTo} tone="force" />
    <text className="t2" x={entryForceTo[0] + 8} y={entryForceTo[1] + 12} fontSize="13" fontWeight="700">
      F = Bqv
    </text>
    <Arrow from={laterForceFrom} to={laterForceTo} tone="force" />
  </svg>
);

const CHARGE: ScreenPoint = [200, 135];
const OWN_FIELD_XS = [140, 260];
const MAGNET_XS = [30, 80, 320, 370];
const MAGNET_YS = [35, 95, 175, 235];

const WhyPanel = () => (
  <svg
    viewBox={VIEW_BOX}
    role="img"
    aria-label="The moving charge's own field points out of the page above its path and into the page below. Above, it cancels the magnet's field into the page; below, it adds to it. The force pushes the charge up, from the stronger field to the weaker field."
  >
    {MAGNET_YS.flatMap((y) => MAGNET_XS.map((x) => <IntoPage key={`${x}-${y}`} x={x} y={y} className="mark" />))}

    <text className="mu" x="200" y="38" textAnchor="middle" fontSize="12" fontWeight="700">
      Above: fields cancel, weaker
    </text>
    {OWN_FIELD_XS.map((x) => (
      <OutOfPage key={x} x={x} y={CHARGE[1] - 50} className="c4 thin" />
    ))}

    <PositiveCharge at={CHARGE} label="+q" />
    <Arrow from={[CHARGE[0] + 15, CHARGE[1]]} to={[CHARGE[0] + 75, CHARGE[1]]} tone="motion" />
    <text className="t3" x={CHARGE[0] + 45} y={CHARGE[1] + 18} fontSize="13" fontWeight="700" fontStyle="italic">
      v
    </text>
    <Arrow from={[CHARGE[0], CHARGE[1] - 15]} to={[CHARGE[0], CHARGE[1] - 70]} tone="force" />
    <text className="t2" x={CHARGE[0] + 8} y={CHARGE[1] - 62} fontSize="13" fontWeight="700">
      F
    </text>

    {OWN_FIELD_XS.map((x) => (
      <IntoPage key={x} x={x} y={CHARGE[1] + 50} className="c4 thin" />
    ))}
    <text className="mu" x="200" y="222" textAnchor="middle" fontSize="12" fontWeight="700">
      Below: fields add, stronger
    </text>
    <text className="mu" x="200" y="254" textAnchor="middle" fontSize="11">
      Faint: the magnet's field B. Bold: the charge's own field.
    </text>
  </svg>
);

/** A positive charge entering a magnetic field, and why it feels a force: its own field adds on one side and cancels on the other. */
export const MovingChargeFigure = () => (
  <LabFigure caption={CAPTION}>
    <PanelGrid minPanelPx={300}>
      <EnteringPanel />
      <SlapHandPanel
        thumb="Thumb: v"
        palm="Palm faces up: F"
        note="The thumb follows the positive charge. For an electron, F is down."
        label="The right-hand slap rule for the charge. Fingers point into the page along B, the thumb points right along v, and the palm faces up: the force F is up the page."
      />
      <WhyPanel />
    </PanelGrid>
  </LabFigure>
);
