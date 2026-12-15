import { LabFigure } from '../../../components/content/LabFigure';
import { Arrow, IntoPage } from './Arrow';
import { palmCentre, SLAP_HAND } from './handFaces';
import { HandModel } from './HandModel';
import { cross, turnView, type Vector3 } from './slapRule';

const CAPTION =
  'A wire carrying current to the right in a field into the page. Right: your right hand seen from behind and above, with the arrows drawn from the middle of the palm. Fingers point into the screen (B), thumb points right along the movement of positive charge (conventional current I), and the palm faces up, so the force F = BIL is up the page.';
const WIRE_Y = 125;
const FIELD_XS = [70, 140, 210, 280, 350];
const FIELD_YS = [25, 60, 190, 225];

const FINGERS: Vector3 = [0, 0, -1];
const THUMB: Vector3 = [1, 0, 0];
/** Seen from behind, above and a little to the right, so B, I and F fan out on screen instead of all pointing up. */
const VIEW = { yaw: 0.6, pitch: 0.5 } as const;
/** Puts the middle of the palm under the panel title. */
const HAND_X = 540;
const HAND_Y = 125;
const HAND_SIZE = 160;

type ScreenPoint = readonly [number, number];

const [palmX, palmY] = palmCentre(FINGERS, THUMB, VIEW.yaw, VIEW.pitch);
const PALM: ScreenPoint = [HAND_X + palmX * HAND_SIZE, HAND_Y - palmY * HAND_SIZE];

/** The screen point `length` along `direction` from the middle of the palm. */
const fromPalm = (direction: Vector3, length: number): ScreenPoint => {
  const [x, y] = turnView(direction, VIEW.yaw, VIEW.pitch);

  return [PALM[0] + x * length, PALM[1] - y * length];
};

const FINGERS_TIP = fromPalm(FINGERS, 110);
const THUMB_TIP = fromPalm(THUMB, 80);
const FORCE_TIP = fromPalm(cross(THUMB, FINGERS), 85);

/** The hand from Example 1 turned so the fingers point into the screen, with B, I and F drawn from the middle of the palm. */
const TurnedHand = () => (
  <>
    <text className="t1" x="525" y="22" textAnchor="middle" fontSize="14" fontWeight="700">
      Your hand, from behind and above
    </text>

    <HandModel hand={SLAP_HAND} fingers={FINGERS} thumb={THUMB} x={HAND_X} y={HAND_Y} size={HAND_SIZE} yaw={VIEW.yaw} pitch={VIEW.pitch} />

    <Arrow from={PALM} to={FINGERS_TIP} tone="field" />
    <text className="t4" x="405" y={FINGERS_TIP[1] - 24} fontSize="12" fontWeight="700">
      <tspan>Fingers: B,</tspan>
      <tspan x="405" dy="14">
        into the screen
      </tspan>
    </text>

    <Arrow from={PALM} to={FORCE_TIP} tone="force" />
    <text className="t2" x={FORCE_TIP[0] + 8} y={FORCE_TIP[1] + 10} fontSize="12" fontWeight="700">
      Palm faces up: F
    </text>

    <Arrow from={PALM} to={THUMB_TIP} tone="motion" />
    <text className="t3" x={THUMB_TIP[0]} y={THUMB_TIP[1] - 10} textAnchor="middle" fontSize="12" fontWeight="700">
      Thumb: I, right
    </text>

    <text className="mu" x="525" y="232" textAnchor="middle">
      Reverse I or B and F reverses.
    </text>
  </>
);

export const WireForceFigure = () => (
  <LabFigure caption={CAPTION}>
    <svg viewBox="0 0 640 240" role="img" aria-label={CAPTION}>
      <rect className="guide" x="30" y="8" width="360" height="228" />
      {FIELD_YS.flatMap((y) => FIELD_XS.map((x) => <IntoPage key={`${x}-${y}`} x={x} y={y} className="mark" />))}
      <line x1="45" y1={WIRE_Y} x2="375" y2={WIRE_Y} stroke="currentColor" strokeWidth="6" strokeLinecap="round" />

      <Arrow from={[120, 150]} to={[260, 150]} tone="motion" />
      <text className="t3" x="195" y="172" textAnchor="middle" fontSize="14" fontWeight="700" fontStyle="italic">I</text>
      <Arrow from={[175, 113]} to={[175, 72]} tone="force" />
      <text className="t2" x="185" y="95" fontSize="14" fontWeight="700">F = BIL</text>

      <TurnedHand />
    </svg>
  </LabFigure>
);
