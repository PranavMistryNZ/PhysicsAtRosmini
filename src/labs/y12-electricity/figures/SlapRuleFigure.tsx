import { LabFigure } from '../../../components/content/LabFigure';
import { Arrow } from './Arrow';
import { HandModel } from './HandModel';
import { PanelGrid } from './PanelGrid';
import { screenOffset, SLAP_DIRECTIONS, SLAP_VIEW, type Vector3 } from './slapRule';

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

const VIEW_BOX = '0 0 400 300';
/** The middle of the palm on the drawn hand, where the force comes out. */
const PALM_CENTRE = [250, 195] as const;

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

type ScreenPoint = readonly [number, number];

/** The arrow from `from` along a slap rule direction, `length` long on screen before the view's foreshortening. */
const along = (from: ScreenPoint, direction: Vector3, length: number): ScreenPoint => {
  const [dx, dy] = screenOffset(direction, length);

  return [from[0] + dx, from[1] + dy];
};

const HandPanel = ({ wording }: { readonly wording: Wording }) => {
  const { fingers, thumb, palm } = SLAP_DIRECTIONS;
  const fingersFrom = [225, 262] as const;
  const thumbFrom = [235, 145] as const;

  return (
    <svg viewBox={VIEW_BOX} role="img" aria-label={wording.caption}>
      <text className="t1" x="200" y="16" textAnchor="middle" fontSize="14" fontWeight="700">
        Right-hand slap rule
      </text>
      <HandModel fingers={fingers} thumb={thumb} x={200} y={160} size={240} yaw={SLAP_VIEW.yaw} pitch={SLAP_VIEW.pitch} />

      <Arrow from={fingersFrom} to={along(fingersFrom, fingers, 170)} tone="field" />
      <text className="t1" x="120" y="272" textAnchor="middle" fontSize="12" fontWeight="700">
        {wording.fingers}
      </text>

      <Arrow from={thumbFrom} to={along(thumbFrom, thumb, 70)} tone="motion" />
      <Lines className="t3" lines={wording.thumb} x={226} y={50} anchor="end" />

      <Arrow from={PALM_CENTRE} to={along(PALM_CENTRE, palm, 100)} tone="force" />
      <line className="c2 thin" x1={290} y1={154} x2={PALM_CENTRE[0] + 4} y2={PALM_CENTRE[1] - 4} strokeDasharray="3 3" />
      <Lines className="t2" lines={wording.palm} x={282} y={108} />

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
      <text className="t1" x={bTip[0] + 4} y={bTip[1] - 10} fontSize="13" fontWeight="700">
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
