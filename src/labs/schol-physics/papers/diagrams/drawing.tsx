import type { ReactNode } from 'react';
import { LabFigure } from '../../../../components/content/LabFigure';

/** Colour families of the LabFigure drawing classes: 1 topic, 2 red, 3 yellow, 4 cyan, 5 orange. */
export type Tone = 1 | 2 | 3 | 4 | 5;
export type Point = readonly [x: number, y: number];

const TONE_CLASSES: Readonly<Record<Tone, { readonly line: string; readonly fill: string; readonly text: string }>> = {
  1: { line: 'c1', fill: 'f1', text: 't1' },
  2: { line: 'c2', fill: 'f2', text: 't2' },
  3: { line: 'c3', fill: 'f3b', text: 't3' },
  4: { line: 'c4', fill: 'f4', text: 't4' },
  5: { line: 'c5', fill: 'f5', text: 't5' },
};
const HEAD_LENGTH = 10;
const HEAD_HALF_WIDTH = 4.5;
const DEFAULT_LABEL_OFFSET: Point = [6, -6];

const CURVE_SAMPLES = 80;

/** A path through `y(x)` sampled evenly from `startX` to `endX`, for waves and graphs. */
export const curve = (startX: number, endX: number, y: (x: number) => number) =>
  Array.from({ length: CURVE_SAMPLES + 1 }, (_, index) => {
    const x = startX + ((endX - startX) * index) / CURVE_SAMPLES;

    return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y(x).toFixed(1)}`;
  }).join(' ');

/** An SVG arc of the given radius about `centre` between two screen angles in degrees (0 is right, 90 is down), for marking an angle. */
export const arcPath = ([centreX, centreY]: Point, radius: number, fromDegrees: number, toDegrees: number) => {
  const at = (degrees: number) => `${centreX + radius * Math.cos((degrees * Math.PI) / 180)},${centreY + radius * Math.sin((degrees * Math.PI) / 180)}`;

  return `M${at(fromDegrees)} A${radius},${radius} 0 0 ${toDegrees > fromDegrees ? 1 : 0} ${at(toDegrees)}`;
};

type SketchProps ={ readonly caption: string; readonly viewBox: string; readonly children: ReactNode };

/** A LabFigure holding one SVG. The caption holds TeX, so screen readers get it from the typeset figcaption, not the SVG. */
export const Sketch = ({ caption, viewBox, children }: SketchProps) => (
  <LabFigure caption={caption}>
    <svg viewBox={viewBox} fill="currentColor" aria-hidden="true">
      {children}
    </svg>
  </LabFigure>
);

type TagProps = {
  readonly x: number;
  readonly y: number;
  readonly tone?: Tone;
  readonly anchor?: 'start' | 'middle' | 'end';
  readonly bold?: boolean;
  readonly children: ReactNode;
};

export const Tag = ({ x, y, tone, anchor = 'middle', bold = false, children }: TagProps) => (
  <text x={x} y={y} textAnchor={anchor} fontWeight={bold ? 700 : undefined} className={tone === undefined ? undefined : TONE_CLASSES[tone].text}>
    {children}
  </text>
);

/** A symbol with a subscript, such as `F` and `B` for F_B. */
export const Sym = ({ main, sub }: { readonly main: string; readonly sub: string }) => (
  <>
    {main}
    <tspan baselineShift="sub" fontSize="9">
      {sub}
    </tspan>
  </>
);

type ArrowProps = {
  readonly from: Point;
  readonly to: Point;
  readonly tone?: Tone;
  readonly label?: ReactNode;
  /** Label position relative to the arrow tip. */
  readonly labelOffset?: Point;
  readonly anchor?: TagProps['anchor'];
  readonly dashed?: boolean;
};

/** An arrowhead with its tip at (tipX, tipY) pointing along the unit vector, and the middle of its base where the shaft should end. */
const arrowHead = (tipX: number, tipY: number, unitX: number, unitY: number) => {
  const baseX = tipX - unitX * HEAD_LENGTH;
  const baseY = tipY - unitY * HEAD_LENGTH;
  const points = `${tipX},${tipY} ${baseX - unitY * HEAD_HALF_WIDTH},${baseY + unitX * HEAD_HALF_WIDTH} ${baseX + unitY * HEAD_HALF_WIDTH},${baseY - unitX * HEAD_HALF_WIDTH}`;

  return { baseX, baseY, points };
};

/** A line from `from` to a filled arrowhead at `to`. Without a tone it is a neutral dimension or axis arrow. */
export const Arrow = ({ from: [fromX, fromY], to: [toX, toY], tone, label, labelOffset = DEFAULT_LABEL_OFFSET, anchor = 'start', dashed = false }: ArrowProps) => {
  const length = Math.hypot(toX - fromX, toY - fromY);
  const { baseX, baseY, points } = arrowHead(toX, toY, (toX - fromX) / length, (toY - fromY) / length);
  const classes = tone === undefined ? undefined : TONE_CLASSES[tone];

  return (
    <g>
      <line x1={fromX} y1={fromY} x2={baseX} y2={baseY} className={`${classes?.line ?? 'ax'} thin${dashed ? ' dash' : ''}`} />
      <polygon points={points} className={classes?.fill} />
      {label === undefined ? null : (
        <Tag x={toX + labelOffset[0]} y={toY + labelOffset[1]} tone={tone} anchor={anchor}>
          {label}
        </Tag>
      )}
    </g>
  );
};

type RotationProps = {
  readonly centre: Point;
  readonly radius: number;
  /** Screen angles in degrees (0 is right, 90 is down). The arc runs from `startDegrees` to `endDegrees`: clockwise when the end is larger. */
  readonly startDegrees: number;
  readonly endDegrees: number;
  readonly tone?: Tone;
  readonly label?: ReactNode;
  /** Label position relative to the arc centre. */
  readonly labelOffset?: Point;
};

/** A circular arc with an arrowhead at its end, for angular velocity, rotation and orbit direction. */
export const Rotation = ({ centre: [centreX, centreY], radius, startDegrees, endDegrees, tone, label, labelOffset = [0, 0] }: RotationProps) => {
  const at = (degrees: number): Point => [centreX + radius * Math.cos((degrees * Math.PI) / 180), centreY + radius * Math.sin((degrees * Math.PI) / 180)];
  const isClockwise = endDegrees > startDegrees;
  const turn = isClockwise ? 1 : -1;
  const endRadians = (endDegrees * Math.PI) / 180;
  const [tipX, tipY] = at(endDegrees);
  const { baseX, baseY, points } = arrowHead(tipX, tipY, -turn * Math.sin(endRadians), turn * Math.cos(endRadians));
  const [startX, startY] = at(startDegrees);
  const classes = tone === undefined ? undefined : TONE_CLASSES[tone];
  const isLarge = Math.abs(endDegrees - startDegrees) > 180 ? 1 : 0;

  return (
    <g>
      <path d={`M${startX},${startY} A${radius},${radius} 0 ${isLarge} ${isClockwise ? 1 : 0} ${baseX},${baseY}`} className={`${classes?.line ?? 'ax'} thin`} />
      <polygon points={points} className={classes?.fill} />
      {label === undefined ? null : (
        <Tag x={centreX + labelOffset[0]} y={centreY + labelOffset[1]} tone={tone}>
          {label}
        </Tag>
      )}
    </g>
  );
};

const SPRING_LEAD = 14;
const SPRING_WIDTH = 7;

/** A zigzag spring from one point to another, with straight leads at both ends. */
export const Spring = ({ from: [fromX, fromY], to: [toX, toY], coils = 8, tone }: { readonly from: Point; readonly to: Point; readonly coils?: number; readonly tone?: Tone }) => {
  const length = Math.hypot(toX - fromX, toY - fromY);
  const unitX = (toX - fromX) / length;
  const unitY = (toY - fromY) / length;
  const coilLength = length - 2 * SPRING_LEAD;
  const at = (along: number, side: number) => `${fromX + unitX * along - unitY * side},${fromY + unitY * along + unitX * side}`;
  const zigzag = Array.from({ length: 2 * coils }, (_, index) => `L${at(SPRING_LEAD + (coilLength * (index + 0.5)) / (2 * coils), index % 2 === 0 ? SPRING_WIDTH : -SPRING_WIDTH)}`).join(' ');

  return <path d={`M${fromX},${fromY} L${at(SPRING_LEAD, 0)} ${zigzag} L${at(length - SPRING_LEAD, 0)} L${toX},${toY}`} className={`${tone === undefined ? 'ax' : TONE_CLASSES[tone].line} thin`} strokeLinejoin="round" />;
};

type DimensionProps ={ readonly from: Point; readonly to: Point; readonly label: ReactNode; readonly labelOffset?: Point };

/** A two-headed dimension arrow with its label at the middle. */
export const Dimension = ({ from, to, label, labelOffset = [0, -6] }: DimensionProps) => {
  const middle: Point = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];

  return (
    <g>
      <Arrow from={middle} to={from} />
      <Arrow from={middle} to={to} />
      <Tag x={middle[0] + labelOffset[0]} y={middle[1] + labelOffset[1]}>
        {label}
      </Tag>
    </g>
  );
};

/** The "into the page" cross and "out of the page" dot used for fields and currents seen end-on. */
export const PageMark = ({ x, y, into }: { readonly x: number; readonly y: number; readonly into: boolean }) => (
  <g className="mu">
    <circle cx={x} cy={y} r={5.5} className="ring" />
    {into ? <path d={`M${x - 3.5},${y - 3.5} L${x + 3.5},${y + 3.5} M${x - 3.5},${y + 3.5} L${x + 3.5},${y - 3.5}`} stroke="currentColor" strokeWidth={1.4} /> : <circle cx={x} cy={y} r={1.8} />}
  </g>
);
