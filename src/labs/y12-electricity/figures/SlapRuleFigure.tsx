import { useId } from 'react';
import { LabFigure } from '../../../components/content/LabFigure';
import { Arrow, OutOfPage } from './Arrow';
import { PanelGrid } from './PanelGrid';
import { screenOffset, SLAP_DIRECTIONS } from './slapRule';

type Variant = 'motor' | 'induction';

type Wording = {
  readonly caption: string;
  readonly fingers: string;
  readonly thumb: readonly string[];
  readonly palm: readonly string[];
  /** Label of the thumb direction on the axes. */
  readonly axisThumb: string;
  readonly axesNote: string;
};

const WORDING: Record<Variant, Wording> = {
  motor: {
    caption:
      'Right hand, palm towards you. Fingers point left along the field B. Thumb points up the page along the movement of positive charge (conventional current I). The force F comes out of the palm, out of the page towards you.',
    fingers: 'Fingers: field B',
    thumb: ['Thumb: movement of', 'positive charge', '(conventional', 'current I)'],
    palm: ['Palm: force F', '(out of the page,', 'the way you slap)'],
    axisThumb: 'I (up the page)',
    axesNote: 'F, I and B are all at right angles to each other.',
  },
  induction: {
    caption:
      'Right hand, palm towards you. Fingers point left along the field B. Thumb points up the page along the movement of positive charge: the + charges move with the rod, velocity v. The force on the + charges comes out of the palm, out of the page, so the induced current flows this way.',
    fingers: 'Fingers: field B',
    thumb: ['Thumb: movement of', 'positive charge (the', '+ charges move with', 'the rod, velocity v)'],
    palm: ['Palm: force on the', '+ charges, so the', 'induced current', 'flows this way'],
    axisThumb: 'v (up the page)',
    axesNote: 'F, v and B are all at right angles to each other.',
  },
};

const ELECTRON_NOTE = 'For electrons (negative charge) the force is the opposite way.';

const SKIN_LIGHT = '#f8dabc';
const SKIN_DARK = '#e8b48a';
const SKIN_OUTLINE = '#8a4b2a';
const PALM_MARK_COLOUR = '#3a1d0c';

const VIEW_BOX = '0 0 400 300';
/** The hand is drawn fingers right, thumb down, then turned half a turn about this point so the fingers point left and the thumb up. */
const [HAND_X, HAND_Y] = [335, 304];
const PALM_CENTRE = [96, 118] as const;

type Finger = { readonly top: number; readonly bottom: number; readonly tipX: number };

/** From the little finger at the top to the index finger at the bottom: the middle finger is longest, the little finger shortest and thinnest. */
const FINGERS: readonly Finger[] = [
  { top: 72, bottom: 89, tipX: 236 },
  { top: 93, bottom: 114, tipX: 262 },
  { top: 118, bottom: 140, tipX: 272 },
  { top: 144, bottom: 163, tipX: 254 },
];
const KNUCKLE_X = 150;
const NOTCH_X = 160;
const TIP_TAPER = 1.5;
const JOINT_FRACTIONS = [0.4, 0.7];

/** A finger's outline from the top of its base, round the tip, back to the notch between it and the next finger. */
const fingerOutline = ({ top, bottom, tipX }: Finger) => {
  const height = bottom - top;
  const radius = height / 2;
  const tipStart = tipX - radius;

  return `L${NOTCH_X} ${top}L${tipStart} ${top + TIP_TAPER}C${tipX - radius * 0.4} ${top + TIP_TAPER} ${tipX} ${top + height * 0.2} ${tipX} ${top + radius}C${tipX} ${bottom - height * 0.2} ${tipX - radius * 0.4} ${bottom - TIP_TAPER} ${tipStart} ${bottom - TIP_TAPER}L${NOTCH_X} ${bottom}`;
};

const FINGERS_BOTTOM = Math.max(...FINGERS.map(({ bottom }) => bottom));

/** One outline: forearm, little-finger edge and heel, four fingers, the web, the thumb, the thenar mound. Left open at the forearm so the stroke fades off there; fill closes it. */
const HAND_OUTLINE = [
  'M0 98L40 96C55 92 85 72 ' + KNUCKLE_X + ' 72',
  ...FINGERS.map(fingerOutline),
  `L${KNUCKLE_X} ${FINGERS_BOTTOM + 1}C140 172 136 176 132 182`,
  'C138 200 142 218 137 230C133 242 116 244 112 233C108 220 100 205 90 196C72 200 50 186 42 152L0 150',
].join('');

const jointCreases = ({ top, bottom, tipX }: Finger) =>
  JOINT_FRACTIONS.map((fraction) => {
    const x = NOTCH_X + (tipX - NOTCH_X) * fraction;
    return `M${x} ${top + 4}Q${x + 2} ${(top + bottom) / 2} ${x} ${bottom - 4}`;
  });

const FINGER_CREASES = FINGERS.flatMap(jointCreases);
const PALM_LINES = ['M122 80C132 100 132 120 126 140', 'M128 158C108 152 88 132 80 104', 'M122 168C96 172 72 162 58 140'];
const THUMB_JOINT = 'M110 214C120 219 130 217 138 212';

const Hand = () => {
  const gradientId = useId().replaceAll(':', '');

  return (
    <g transform={`translate(${HAND_X} ${HAND_Y}) rotate(180)`}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor={SKIN_LIGHT} />
          <stop offset="1" stopColor={SKIN_DARK} />
        </linearGradient>
      </defs>
      <path d={HAND_OUTLINE} fill={`url(#${gradientId})`} stroke={SKIN_OUTLINE} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <g fill="none" stroke={SKIN_OUTLINE} strokeLinecap="round">
        <g strokeWidth="1.2" opacity="0.4">
          {FINGER_CREASES.map((crease) => (
            <path key={crease} d={crease} />
          ))}
          <path d={THUMB_JOINT} />
        </g>
        <g strokeWidth="1.5" opacity="0.5">
          {PALM_LINES.map((line) => (
            <path key={line} d={line} />
          ))}
        </g>
      </g>
    </g>
  );
};

type LinesProps = { readonly lines: readonly string[]; readonly x: number; readonly y: number; readonly className: string; readonly anchor?: 'start' | 'end' };

const Lines = ({ lines, x, y, className, anchor = 'start' }: LinesProps) => (
  <text className={className} x={x} y={y} textAnchor={anchor} fontSize="12" fontWeight="700">
    {lines.map((line, index) => (
      <tspan key={line} x={x} dy={index === 0 ? 0 : 14}>
        {line}
      </tspan>
    ))}
  </text>
);

const HandPanel = ({ wording }: { readonly wording: Wording }) => {
  const [markX, markY] = [HAND_X - PALM_CENTRE[0], HAND_Y - PALM_CENTRE[1]];
  const fingersFrom = [190, 250] as const;
  const [fingersDx] = screenOffset(SLAP_DIRECTIONS.fingers, 170);
  const thumbFrom = [172, 138] as const;
  const [, thumbDy] = screenOffset(SLAP_DIRECTIONS.thumb, 60);

  return (
    <svg viewBox={VIEW_BOX} role="img" aria-label={wording.caption}>
      <text className="t1" x="200" y="16" textAnchor="middle" fontSize="14" fontWeight="700">
        Right-hand slap rule
      </text>
      <Hand />

      <Arrow from={fingersFrom} to={[fingersFrom[0] + fingersDx, fingersFrom[1]]} tone="field" />
      <text className="t1" x="105" y="268" textAnchor="middle" fontSize="12" fontWeight="700">
        {wording.fingers}
      </text>

      <Arrow from={thumbFrom} to={[thumbFrom[0], thumbFrom[1] + thumbDy]} tone="motion" />
      <Lines className="t3" lines={wording.thumb} x={162} y={84} anchor="end" />

      <circle className="c2 thin" cx={markX} cy={markY} r="17" fill="rgba(255,255,255,0.75)" />
      <g color={PALM_MARK_COLOUR} transform={`translate(${markX} ${markY}) scale(1.7)`}>
        <OutOfPage x={0} y={0} />
      </g>
      <line className="c2 thin" x1="290" y1={92} x2={markX + 8} y2={markY - 16} strokeDasharray="3 3" />
      <Lines className="t2" lines={wording.palm} x={245} y={38} />

      <text className="mu" x="8" y="294" fontSize="11">
        {ELECTRON_NOTE}
      </text>
    </svg>
  );
};

const ORIGIN = [230, 170] as const;
const FIELD_LENGTH = 150;
const THUMB_LENGTH = 105;
const FORCE_LENGTH = 100;
const MARK = 15;

const toPoint = ([dx, dy]: readonly [number, number]) => [ORIGIN[0] + dx, ORIGIN[1] + dy] as const;

/** A faint parallelogram marking the right angle between two screen directions at the origin. */
const rightAngle = (first: readonly [number, number], second: readonly [number, number]) => {
  const [a, b] = [toPoint(first), toPoint(second)];
  const corner = [a[0] + second[0], a[1] + second[1]];

  return `M${a[0]} ${a[1]}L${corner[0]} ${corner[1]}L${b[0]} ${b[1]}`;
};

const AxesPanel = ({ wording }: { readonly wording: Wording }) => {
  const { fingers, thumb, palm } = SLAP_DIRECTIONS;
  const [bTip, iTip, fTip] = [toPoint(screenOffset(fingers, FIELD_LENGTH)), toPoint(screenOffset(thumb, THUMB_LENGTH)), toPoint(screenOffset(palm, FORCE_LENGTH))];
  const [bStep, iStep, fStep] = [screenOffset(fingers, MARK), screenOffset(thumb, MARK), screenOffset(palm, MARK)];

  return (
    <svg viewBox={VIEW_BOX} role="img" aria-label="Three axes at right angles. B points to the left, I (or v) points up the page and F points out of the page towards you, drawn as a diagonal down and to the left.">
      <text className="t1" x="200" y="16" textAnchor="middle" fontSize="14" fontWeight="700">
        The three directions
      </text>

      <g className="ring" fill="none">
        <path d={rightAngle(bStep, iStep)} />
        <path d={rightAngle(bStep, fStep)} />
        <path d={rightAngle(iStep, fStep)} />
      </g>

      <Arrow from={ORIGIN} to={bTip} tone="field" />
      <text className="t1" x={bTip[0] + 4} y={ORIGIN[1] - 10} fontSize="13" fontWeight="700">
        B (to the left)
      </text>

      <Arrow from={ORIGIN} to={iTip} tone="motion" />
      <text className="t3" x={ORIGIN[0] + 10} y={iTip[1] + 14} fontSize="13" fontWeight="700">
        {wording.axisThumb}
      </text>

      <Arrow from={ORIGIN} to={fTip} tone="force" />
      <text className="t2" x={fTip[0] + 4} y={fTip[1] + 18} textAnchor="middle" fontSize="13" fontWeight="700">
        F (out of page)
      </text>

      <text className="mu" x="200" y="294" textAnchor="middle" fontSize="11">
        {wording.axesNote}
      </text>
    </svg>
  );
};

/** The right-hand slap rule: a hand with the three directions named, beside the same three directions as axes. */
export const SlapRuleFigure = ({ variant }: { readonly variant: Variant }) => {
  const wording = WORDING[variant];

  return (
    <LabFigure caption={wording.caption}>
      <PanelGrid minPanelPx={300}>
        <HandPanel wording={wording} />
        <AxesPanel wording={wording} />
      </PanelGrid>
    </LabFigure>
  );
};
