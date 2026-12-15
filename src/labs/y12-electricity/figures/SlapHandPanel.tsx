import { Arrow } from './Arrow';
import { palmCentre, SLAP_HAND } from './handFaces';
import { HandModel } from './HandModel';
import { cross, turnView, type Vector3 } from './slapRule';

/** Fingers into the page along B in every pose; the thumb sets which way the palm faces. */
const FINGERS: Vector3 = [0, 0, -1];
const THUMB_RIGHT: Vector3 = [1, 0, 0];
/** Seen from behind, above and a little to the right, so the three directions fan out on screen. */
const VIEW = { yaw: 0.6, pitch: 0.5 } as const;
const HAND_X = 215;
const HAND_Y = 165;
const HAND_SIZE = 200;
const LABEL_GAP = 8;

type ScreenPoint = readonly [number, number];

type SlapHandPanelProps = {
  /** Short label at the thumb tip, such as `Thumb: v`. */
  readonly thumb: string;
  /** Label at the palm arrow. */
  readonly palm: string;
  /** One line under the hand. */
  readonly note: string;
  readonly label: string;
  /** Page direction of the thumb: right by default. */
  readonly thumbDirection?: Vector3;
  /** `current` draws the thumb in the current colour, for a thumb along I rather than v. */
  readonly thumbTone?: 'motion' | 'current';
};

/** A 400 by 260 panel: the right hand with fingers into the page (B), the thumb along `thumbDirection` and the palm arrow, each labelled. */
export const SlapHandPanel = ({ thumb, palm, note, label, thumbDirection = THUMB_RIGHT, thumbTone = 'motion' }: SlapHandPanelProps) => {
  const [palmX, palmY] = palmCentre(FINGERS, thumbDirection, VIEW.yaw, VIEW.pitch);
  const palmPoint: ScreenPoint = [HAND_X + palmX * HAND_SIZE, HAND_Y - palmY * HAND_SIZE];
  const fromPalm = (direction: Vector3, length: number): ScreenPoint => {
    const [x, y] = turnView(direction, VIEW.yaw, VIEW.pitch);

    return [palmPoint[0] + x * length, palmPoint[1] - y * length];
  };

  const fingersTip = fromPalm(FINGERS, 115);
  const thumbTip = fromPalm(thumbDirection, 130);
  const palmTip = fromPalm(cross(thumbDirection, FINGERS), 90);
  const isPalmLeft = palmTip[0] < palmPoint[0];
  /** A left palm ends low in the panel, so its label goes above the tip to clear the note. */
  const palmLabelY = isPalmLeft ? palmTip[1] - LABEL_GAP : palmTip[1] + 10;
  const thumbClass = thumbTone === 'current' ? 't5' : 't3';

  return (
    <svg viewBox="0 0 400 260" role="img" aria-label={label}>
      <text className="t1" x="200" y="16" textAnchor="middle" fontSize="14" fontWeight="700">
        Right-hand slap rule
      </text>
      <HandModel hand={SLAP_HAND} fingers={FINGERS} thumb={thumbDirection} x={HAND_X} y={HAND_Y} size={HAND_SIZE} yaw={VIEW.yaw} pitch={VIEW.pitch} />

      <Arrow from={palmPoint} to={fingersTip} tone="field" />
      <text className="t4" x={fingersTip[0] - LABEL_GAP} y={fingersTip[1] - 4} textAnchor="end" fontSize="12" fontWeight="700">
        <tspan>Fingers: B,</tspan>
        <tspan x={fingersTip[0] - LABEL_GAP} dy="14">
          into the page
        </tspan>
      </text>

      <Arrow from={palmPoint} to={thumbTip} tone={thumbTone} />
      <text className={thumbClass} x={thumbTip[0] + 6} y={thumbTip[1] + 4} fontSize="12" fontWeight="700">
        {thumb}
      </text>

      <Arrow from={palmPoint} to={palmTip} tone="force" />
      <text className="t2" x={palmTip[0] + (isPalmLeft ? -LABEL_GAP : LABEL_GAP)} y={palmLabelY} textAnchor={isPalmLeft ? 'end' : 'start'} fontSize="12" fontWeight="700">
        {palm}
      </text>

      <text className="mu" x="200" y="254" textAnchor="middle" fontSize="11">
        {note}
      </text>
    </svg>
  );
};
