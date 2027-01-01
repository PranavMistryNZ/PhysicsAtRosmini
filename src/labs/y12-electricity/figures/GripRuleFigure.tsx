import { LabFigure } from '../../../components/content/LabFigure';
import { ArrowHead } from './Arrow';
import { GRIP_HAND_NAILS, GRIP_HAND_TONES, GRIP_HAND_TRIANGLES, GRIP_HAND_VERTICES, GRIP_HAND_WIRE_POINT } from './gripHandMesh';
import { meshToView, type HandMesh } from './handFaces';
import { HandModel } from './HandModel';
import { turnView, type Vector3 } from './slapRule';

const CAPTION =
  'Right-hand grip rule. Grip the wire with your right hand, thumb along the conventional current I, here up the page. Your fingers curl the way the magnetic field B goes round the wire: anticlockwise seen from above, looking down at the thumb. Reverse the current and the field reverses.';

const GRIP_HAND: HandMesh = { vertices: GRIP_HAND_VERTICES, triangles: GRIP_HAND_TRIANGLES, nails: new Set(GRIP_HAND_NAILS), tones: GRIP_HAND_TONES };

/** Thumb up the page along the current; the knuckles point left, so the curled fingertips face the viewer. */
const THUMB: Vector3 = [0, 1, 0];
const FINGERS: Vector3 = [-1, 0, 0];
/** Seen from a little above and to the right, so the field circles open out into ellipses. */
const VIEW = { yaw: -0.4, pitch: 0.35 } as const;
const HAND_X = 200;
const HAND_Y = 175;
const HAND_SIZE = 190;

/** Half the drawn wire's length, and where the field circles sit along it, in page units of HAND_SIZE. */
const WIRE_HALF_LENGTH = 0.75;
const RING_HEIGHTS = [0.48, -0.5] as const;
const RING_RADIUS = 0.3;
const RING_STEPS = 48;

type ScreenPoint = readonly [number, number];

const toScreen = ([x, y]: Vector3): ScreenPoint => [HAND_X + x * HAND_SIZE, HAND_Y - y * HAND_SIZE];

/** The wire's point inside the fist, in page coordinates before the view turns. */
const WIRE_POINT = meshToView(FINGERS, THUMB, 0, 0)(GRIP_HAND_WIRE_POINT);

const onWire = (height: number, around: Vector3 = [0, 0, 0]): ScreenPoint =>
  toScreen(turnView([WIRE_POINT[0] + around[0], WIRE_POINT[1] + height + around[1], WIRE_POINT[2] + around[2]], VIEW.yaw, VIEW.pitch));

/** How close to the wire, in mesh units, the hand counts as touching it. */
const WIRE_RADIUS = 0.08;
const [wireX, wireY, wireAlong] = GRIP_HAND_WIRE_POINT;
const touchingWire = GRIP_HAND_VERTICES.filter(([x, y]) => Math.hypot(x - wireX, y - wireY) < WIRE_RADIUS);
/** Height above the wire point where the wire comes out of the top of the fist: above it the wire is drawn over the hand. */
const FIST_TOP = Math.max(...touchingWire.map(([, , along]) => along)) - wireAlong;

const WIRE_TOP = onWire(WIRE_HALF_LENGTH);
const WIRE_BOTTOM = onWire(-WIRE_HALF_LENGTH);
const WIRE_EXIT = onWire(FIST_TOP);
/** The right-hand end of the lower field circle, where its label starts. */
const [FIELD_LABEL_X, FIELD_LABEL_Y] = onWire(RING_HEIGHTS[1], [RING_RADIUS, 0, 0]);

/** Screen direction of a page direction, as a unit vector with y down. */
const screenDirection = (direction: Vector3): ScreenPoint => {
  const [x, y] = turnView(direction, VIEW.yaw, VIEW.pitch);
  const length = Math.hypot(x, y);

  return [x / length, -y / length];
};

/** Half of a field circle round the wire at `height`: the far half (behind the wire) or the near half. */
const ringPath = (height: number, isNear: boolean) => {
  const angles = Array.from({ length: RING_STEPS / 2 + 1 }, (_, step) => (Math.PI * step) / (RING_STEPS / 2) - (isNear ? 0 : Math.PI));
  const points = angles.map((angle) => onWire(height, [RING_RADIUS * Math.cos(angle), 0, RING_RADIUS * Math.sin(angle)]));

  return points.map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
};

/** B = I x r: with I up, the field points right at the front of each circle (towards the viewer) and left at the back. */
const FieldRing = ({ height, isNear }: { readonly height: number; readonly isNear: boolean }) => {
  const front = isNear ? 1 : -1;

  return (
    <>
      <path className="c4 thin" fill="none" d={ringPath(height, isNear)} />
      <ArrowHead tip={onWire(height, [0, 0, front * RING_RADIUS])} direction={screenDirection([front, 0, 0])} tone="field" />
    </>
  );
};

/** A right hand gripping a wire with the thumb along the current, and the field circles its fingers curl along. */
export const GripRuleFigure = () => (
  <LabFigure caption={CAPTION}>
    <svg viewBox="0 0 400 330" role="img" aria-label={CAPTION}>
      <text className="t1" x="200" y="18" textAnchor="middle" fontSize="14" fontWeight="700">
        Right-hand grip rule
      </text>

      {RING_HEIGHTS.map((height) => (
        <FieldRing key={height} height={height} isNear={false} />
      ))}
      <line x1={WIRE_BOTTOM[0]} y1={WIRE_BOTTOM[1]} x2={WIRE_TOP[0]} y2={WIRE_TOP[1]} stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <HandModel hand={GRIP_HAND} fingers={FINGERS} thumb={THUMB} x={HAND_X} y={HAND_Y} size={HAND_SIZE} yaw={VIEW.yaw} pitch={VIEW.pitch} />
      <line x1={WIRE_EXIT[0]} y1={WIRE_EXIT[1]} x2={WIRE_TOP[0]} y2={WIRE_TOP[1]} stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <ArrowHead tip={onWire(WIRE_HALF_LENGTH + 0.08)} direction={screenDirection(THUMB)} tone="motion" />
      {RING_HEIGHTS.map((height) => (
        <FieldRing key={height} height={height} isNear />
      ))}

      <text className="t3" x={WIRE_TOP[0] + 14} y={WIRE_TOP[1] + 4} fontSize="12" fontWeight="700">
        Thumb: current I
      </text>
      <text className="t4" x={FIELD_LABEL_X + 10} y={FIELD_LABEL_Y} fontSize="12" fontWeight="700">
        <tspan>Fingers curl the way</tspan>
        <tspan x={FIELD_LABEL_X + 10} dy="14">
          the field B goes
        </tspan>
      </text>
    </svg>
  </LabFigure>
);
