import type { ReactNode } from 'react';
import { Arrow, Tag, type Point } from '../papers/diagrams/drawing';

/** The SVG box every mechanics graph is drawn in. */
export const GRAPH_VIEWBOX = '0 0 380 230';

const LEFT = 56;
const RIGHT = 356;
const TOP = 22;
const BOTTOM = 190;
const SAMPLES = 120;
const TICK = 4;

export type GraphScale = { readonly x: (value: number) => number; readonly y: (value: number) => number };

export type GraphTick = { readonly value: number; readonly label: ReactNode };

/** Maps data values to SVG coordinates inside the plot area. */
export const graphScale = (xMin: number, xMax: number, yMin: number, yMax: number): GraphScale => ({
  x: (value) => LEFT + ((value - xMin) / (xMax - xMin)) * (RIGHT - LEFT),
  y: (value) => BOTTOM - ((value - yMin) / (yMax - yMin)) * (BOTTOM - TOP),
});

/** `count + 1` points of `y(x)` spread evenly from `from` to `to`, in data units. */
export const sampleCurve = (y: (x: number) => number, from: number, to: number, count = SAMPLES): Point[] =>
  Array.from({ length: count + 1 }, (_, index) => {
    const x = from + ((to - from) * index) / count;

    return [x, y(x)];
  });

/** Data points as an SVG path through the scale. */
export const pathOf = (points: readonly Point[], scale: GraphScale) => points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${scale.x(x).toFixed(1)},${scale.y(y).toFixed(1)}`).join(' ');

type AxesProps = {
  readonly scale: GraphScale;
  readonly xLabel: ReactNode;
  readonly yLabel: ReactNode;
  readonly xTicks: readonly GraphTick[];
  readonly yTicks: readonly GraphTick[];
  /** Data value of y where the horizontal axis sits. Defaults to the bottom of the plot. */
  readonly axisAt?: number;
};

/** Axis arrows, tick marks with labels, and the axis titles. */
export const Axes = ({ scale, xLabel, yLabel, xTicks, yTicks, axisAt }: AxesProps) => {
  const axisY = axisAt === undefined ? BOTTOM : scale.y(axisAt);

  return (
    <g>
      <Arrow from={[LEFT, BOTTOM]} to={[LEFT, TOP - 8]} />
      <Arrow from={[LEFT, axisY]} to={[RIGHT + 14, axisY]} />
      <Tag x={LEFT + 8} y={TOP - 8} anchor="start">
        {yLabel}
      </Tag>
      <Tag x={RIGHT + 14} y={BOTTOM + 38} anchor="end">
        {xLabel}
      </Tag>
      {xTicks.map(({ value, label }) => (
        <g key={value}>
          <line x1={scale.x(value)} y1={axisY - TICK} x2={scale.x(value)} y2={axisY + TICK} className="ax" />
          <Tag x={scale.x(value)} y={BOTTOM + 18}>
            {label}
          </Tag>
        </g>
      ))}
      {yTicks.map(({ value, label }) => (
        <g key={value}>
          <line x1={LEFT - TICK} y1={scale.y(value)} x2={LEFT + TICK} y2={scale.y(value)} className="ax" />
          <Tag x={LEFT - 8} y={scale.y(value) + 4} anchor="end">
            {label}
          </Tag>
        </g>
      ))}
    </g>
  );
};

type KeyPointProps = { readonly scale: GraphScale; readonly x: number; readonly y: number };

/** A dot on a curve with dashed guides down to the x axis and across to the y axis. */
export const KeyPoint = ({ scale, x, y }: KeyPointProps) => (
  <g>
    <line x1={scale.x(x)} y1={scale.y(y)} x2={scale.x(x)} y2={BOTTOM} className="guide" />
    <line x1={LEFT} y1={scale.y(y)} x2={scale.x(x)} y2={scale.y(y)} className="guide" />
    <circle cx={scale.x(x)} cy={scale.y(y)} r={4} className="f2" />
  </g>
);
