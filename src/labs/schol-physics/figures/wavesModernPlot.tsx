import type { ReactNode } from 'react';
import { Arrow, Tag, type Point } from '../papers/diagrams/drawing';

/** Pixel box of a graph and the data range it shows. */
export type PlotFrame = {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly xMin: number;
  readonly xMax: number;
  readonly yMin: number;
  readonly yMax: number;
};

const PATH_SAMPLES = 80;
const AXIS_OVERSHOOT = 8;

/** Maps data values to SVG coordinates (y grows downward on screen). */
export const plotMapper = ({ left, right, top, bottom, xMin, xMax, yMin, yMax }: PlotFrame) => ({
  x: (value: number) => left + ((value - xMin) / (xMax - xMin)) * (right - left),
  y: (value: number) => bottom - ((value - yMin) / (yMax - yMin)) * (bottom - top),
});

/** The points of `y(x)` over `[from, to]` in SVG coordinates. */
export const plotPoints = (frame: PlotFrame, from: number, to: number, y: (x: number) => number, samples = PATH_SAMPLES): Point[] => {
  const map = plotMapper(frame);

  return Array.from({ length: samples + 1 }, (_, index) => {
    const x = from + ((to - from) * index) / samples;

    return [map.x(x), map.y(y(x))];
  });
};

/** The SVG path through `y(x)` over `[from, to]`. */
export const plotPath = (frame: PlotFrame, from: number, to: number, y: (x: number) => number, samples = PATH_SAMPLES) =>
  plotPoints(frame, from, to, y, samples)
    .map(([x, py], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${py.toFixed(1)}`)
    .join(' ');

type Tick = readonly [value: number, text: string];

type AxesProps = {
  readonly frame: PlotFrame;
  readonly xLabel: ReactNode;
  readonly yLabel: ReactNode;
  readonly xTicks: readonly Tick[];
  readonly yTicks: readonly Tick[];
};

/** Labelled axes that cross at the origin when it is in range. */
export const Axes = ({ frame, xLabel, yLabel, xTicks, yTicks }: AxesProps) => {
  const map = plotMapper(frame);
  const originX = map.x(Math.max(frame.xMin, 0));
  const originY = map.y(Math.max(frame.yMin, 0));

  return (
    <g>
      <Arrow from={[originX, frame.bottom + AXIS_OVERSHOOT]} to={[originX, frame.top - AXIS_OVERSHOOT]} />
      <Arrow from={[frame.left - AXIS_OVERSHOOT, originY]} to={[frame.right + AXIS_OVERSHOOT, originY]} />
      <Tag x={originX} y={frame.top - 16}>
        {yLabel}
      </Tag>
      <Tag x={frame.right} y={frame.bottom + 30} anchor="end">
        {xLabel}
      </Tag>
      {xTicks.map(([value, text]) => (
        <Tag key={`x${value}`} x={map.x(value)} y={frame.bottom + 16}>
          {text}
        </Tag>
      ))}
      {yTicks.map(([value, text]) => (
        <Tag key={`y${value}`} x={originX - 7} y={map.y(value) + 4} anchor="end">
          {text}
        </Tag>
      ))}
    </g>
  );
};
