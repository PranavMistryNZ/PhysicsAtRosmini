import type { ReactNode } from 'react';
import { LabFigure } from '../../../components/content/LabFigure';
import { Arrow, ArrowHead, IntoPage, OutOfPage } from './Arrow';
import { CurvedArrow, HALF_HEAD } from './CurvedArrow';
import { PanelGrid } from './PanelGrid';

const CAPTION =
  'Magnetic field lines are closed loops. Left: a bar magnet, N to S outside and S to N inside. Middle: current into the page gives clockwise circles. Right: a solenoid with its N pole on the right.';

const CENTRE_Y = 100;
const WIRE_X = 160;
const CIRCLE_RADII = [22, 46, 74];

/** Mirrors a y coordinate about the horizontal line through the centre of a drawing. */
const mirrorY = (y: number) => 2 * CENTRE_Y - y;

type Point = readonly [number, number];
type Loop = readonly [Point, Point, Point, Point];

const LOOP_SWING = 40;

/** The loop above and its mirror below, leaving the N end at `fromX` and arriving at the S end at `toX`, the top one peaking at `bulgeY`. */
const outsideLoops = (fromX: number, toX: number, bulgeY: number): readonly Loop[] => {
  const outward = Math.sign(fromX - toX);
  const [swingFromX, swingToX] = [fromX + outward * LOOP_SWING, toX - outward * LOOP_SWING];
  const top: Loop = [[fromX, CENTRE_Y], [swingFromX, bulgeY], [swingToX, bulgeY], [toX, CENTRE_Y]];
  const bottom: Loop = [[fromX, CENTRE_Y], [swingFromX, mirrorY(bulgeY)], [swingToX, mirrorY(bulgeY)], [toX, CENTRE_Y]];

  return [top, bottom];
};

type PanelProps = {
  readonly title: string;
  readonly description: string;
  readonly note: string;
  readonly children: ReactNode;
};

const Panel = ({ title, description, note, children }: PanelProps) => (
  <svg viewBox="0 0 320 200" role="img" aria-label={description}>
    <text x="160" y="20" textAnchor="middle" fontSize="14" fontWeight="700" className="t1">
      {title}
    </text>
    {children}
    <text x="160" y="192" textAnchor="middle" className="mu">
      {note}
    </text>
  </svg>
);

const MAGNET = { left: 110, right: 210, top: 82, height: 36 };
const MAGNET_MIDDLE_X = (MAGNET.left + MAGNET.right) / 2;
const MAGNET_LOOP_BULGES = [26, 52];

const BarMagnet = () => (
  <Panel
    title="Bar magnet"
    description="A bar magnet with its N pole on the left. Outside the magnet the field lines are closed loops that run from N to S. Inside the magnet the lines run from S to N."
    note="outside N to S, inside S to N"
  >
    <rect className="f2" opacity="0.4" x={MAGNET.left} y={MAGNET.top} width={MAGNET_MIDDLE_X - MAGNET.left} height={MAGNET.height} />
    <rect className="f1" opacity="0.4" x={MAGNET_MIDDLE_X} y={MAGNET.top} width={MAGNET.right - MAGNET_MIDDLE_X} height={MAGNET.height} />
    <text className="t2" x="135" y="98" textAnchor="middle" fontSize="15" fontWeight="700">
      N
    </text>
    <text className="t1" x="185" y="98" textAnchor="middle" fontSize="15" fontWeight="700">
      S
    </text>
    <Arrow from={[200, 108]} to={[120, 108]} tone="field" />
    {MAGNET_LOOP_BULGES.flatMap((bulgeY) => outsideLoops(MAGNET.left - 2, MAGNET.right + 2, bulgeY).map((points, side) => <CurvedArrow key={`${bulgeY}-${side}`} points={points} tone="field" />))}
  </Panel>
);

/** A circle with arrowheads going clockwise: rightwards at the top, leftwards at the bottom. */
const ClockwiseCircle = ({ radius }: { readonly radius: number }) => (
  <>
    <circle className="c1 thin" cx={WIRE_X} cy={CENTRE_Y} r={radius} />
    <ArrowHead tip={[WIRE_X + HALF_HEAD, CENTRE_Y - radius]} direction={[1, 0]} tone="field" />
    <ArrowHead tip={[WIRE_X - HALF_HEAD, CENTRE_Y + radius]} direction={[-1, 0]} tone="field" />
  </>
);

const Wire = () => (
  <Panel
    title="Straight wire"
    description="Looking along a straight wire with current into the page, marked with a cross. The field lines are circles around the wire and point clockwise. Right-hand grip rule: thumb into the page, fingers curl clockwise."
    note="current into the page: field clockwise"
  >
    {CIRCLE_RADII.map((radius) => (
      <ClockwiseCircle key={radius} radius={radius} />
    ))}
    <IntoPage x={WIRE_X} y={CENTRE_Y} />
  </Panel>
);

const COIL = { left: 90, right: 230, top: 62, bottom: 138 };
const TURN_XS = [105, 135, 165, 195, 215];
const INSIDE_YS = [84, 100, 116];
const COIL_LOOP_BULGES = [28];

const Solenoid = () => (
  <Panel
    title="Solenoid"
    description="A solenoid seen from the side. The current is out of the page along the top of the coils and into the page along the bottom. Inside, the field lines are straight, parallel and evenly spaced, pointing right, so the N pole is on the right. Outside the lines are closed loops like a bar magnet."
    note="fingers follow the current, thumb points to N"
  >
    <rect className="guide" x={COIL.left} y={COIL.top} width={COIL.right - COIL.left} height={COIL.bottom - COIL.top} />
    {TURN_XS.map((x) => (
      <g key={x}>
        <OutOfPage x={x} y={COIL.top} />
        <IntoPage x={x} y={COIL.bottom} />
      </g>
    ))}
    {INSIDE_YS.map((y) => (
      <Arrow key={y} from={[COIL.left + 8, y]} to={[COIL.right - 8, y]} tone="field" />
    ))}
    {COIL_LOOP_BULGES.flatMap((bulgeY) => outsideLoops(COIL.right + 2, COIL.left - 2, bulgeY).map((points, side) => <CurvedArrow key={`${bulgeY}-${side}`} points={points} tone="field" />))}
    <text className="t2" x="248" y="105" fontSize="15" fontWeight="700">
      N
    </text>
    <text className="t1" x="63" y="105" fontSize="15" fontWeight="700">
      S
    </text>
  </Panel>
);

export const MagneticFieldLinesFigure = () => (
  <LabFigure caption={CAPTION}>
    <PanelGrid minPanelPx={280}>
      <BarMagnet />
      <Wire />
      <Solenoid />
    </PanelGrid>
  </LabFigure>
);
