import type { ReactNode } from 'react';
import { Arrow, Tag, type Point, type Tone } from '../papers/diagrams/drawing';

/** The SVG box a graph made with the default `GRAPH_BOX` is drawn in. */
export const GRAPH_VIEWBOX = '0 0 420 220';

const SAMPLES = 120;
const TICK_LENGTH = 4;
const AXIS_OVERSHOOT = 8;

/** The pixel rectangle that holds the plotted data. */
export type GraphBox = { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };

export const GRAPH_BOX: GraphBox = { left: 64, right: 392, top: 28, bottom: 176 };

export type GraphTick = { readonly value: number; readonly label: ReactNode };

/** A graph axis: its range, the label drawn at its end and the numbered ticks. */
export type GraphAxis = {
  readonly min: number;
  readonly max: number;
  readonly label: ReactNode;
  readonly ticks: readonly GraphTick[];
};

/** Two axes in a pixel box, with `x` and `y` mapping data values to SVG coordinates (y grows downward on screen). */
export type Graph = {
  readonly box: GraphBox;
  readonly xAxis: GraphAxis;
  readonly yAxis: GraphAxis;
  readonly x: (value: number) => number;
  readonly y: (value: number) => number;
};

/** Ticks labelled with their own values. */
export const numberTicks = (values: readonly number[]): GraphTick[] => values.map((value) => ({ value, label: String(value) }));

export const createGraph = (xAxis: GraphAxis, yAxis: GraphAxis, box: GraphBox = GRAPH_BOX): Graph => {
  const { left, right, top, bottom } = box;

  return {
    box,
    xAxis,
    yAxis,
    x: (value) => left + ((value - xAxis.min) / (xAxis.max - xAxis.min)) * (right - left),
    y: (value) => bottom - ((value - yAxis.min) / (yAxis.max - yAxis.min)) * (bottom - top),
  };
};

/** `count + 1` points of `f(x)` spread evenly from `from` to `to`, in data units. */
export const sampleCurve = (f: (x: number) => number, from: number, to: number, count = SAMPLES): Point[] =>
  Array.from({ length: count + 1 }, (_, index) => {
    const x = from + ((to - from) * index) / count;

    return [x, f(x)];
  });

/** An SVG path of `f` sampled across `from` to `to` (default the whole x axis). Values outside the y axis are clamped to its edge. */
export const plotPath = (graph: Graph, f: (value: number) => number, from = graph.xAxis.min, to = graph.xAxis.max, count = SAMPLES) => {
  const { min, max } = graph.yAxis;

  return sampleCurve(f, from, to, count)
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${graph.x(x).toFixed(1)},${graph.y(Math.min(max, Math.max(min, y))).toFixed(1)}`)
    .join(' ');
};

type AxesProps = {
  readonly graph: Graph;
  /** Data point where the axes cross. Defaults to the bottom left corner. */
  readonly crossAt?: Point;
};

/** Axis arrows, tick marks with labels, and the axis titles. */
export const Axes = ({ graph, crossAt = [graph.xAxis.min, graph.yAxis.min] }: AxesProps) => {
  const { box, xAxis, yAxis } = graph;
  const axisX = graph.x(crossAt[0]);
  const axisY = graph.y(crossAt[1]);

  return (
    <g>
      <Arrow from={[axisX, box.bottom]} to={[axisX, box.top - AXIS_OVERSHOOT]} />
      <Arrow from={[box.left, axisY]} to={[box.right + 14, axisY]} />
      <Tag x={axisX + 8} y={box.top - AXIS_OVERSHOOT} anchor="start">
        {yAxis.label}
      </Tag>
      <Tag x={box.right + 14} y={box.bottom + 38} anchor="end">
        {xAxis.label}
      </Tag>
      {xAxis.ticks.map(({ value, label }) => (
        <g key={value}>
          <line x1={graph.x(value)} y1={axisY - TICK_LENGTH} x2={graph.x(value)} y2={axisY + TICK_LENGTH} className="ax" />
          <Tag x={graph.x(value)} y={box.bottom + 18}>
            {label}
          </Tag>
        </g>
      ))}
      {yAxis.ticks.map(({ value, label }) => (
        <g key={value}>
          <line x1={axisX - TICK_LENGTH} y1={graph.y(value)} x2={axisX + TICK_LENGTH} y2={graph.y(value)} className="ax" />
          <Tag x={axisX - 8} y={graph.y(value) + 4} anchor="end">
            {label}
          </Tag>
        </g>
      ))}
    </g>
  );
};

/** A curve in one of the LabFigure colours. */
export const Plot = ({ d, tone = 1, dashed = false }: { readonly d: string; readonly tone?: Tone; readonly dashed?: boolean }) => <path d={d} className={`c${tone}${dashed ? ' dash' : ''}`} />;

type MarkerProps = {
  readonly graph: Graph;
  readonly at: Point;
  readonly label?: ReactNode;
  /** Label position relative to the point. */
  readonly offset?: Point;
  readonly anchor?: 'start' | 'middle' | 'end';
  /** Dashed lines from the point to both axes. */
  readonly guides?: boolean;
};

/** A key point on a graph: a dot, optional guide lines to the axes, and a label. */
export const Marker = ({ graph, at: [valueX, valueY], label, offset = [8, -8], anchor = 'start', guides = true }: MarkerProps) => {
  const [pixelX, pixelY] = [graph.x(valueX), graph.y(valueY)];

  return (
    <g>
      {guides ? (
        <>
          <line className="guide" x1={pixelX} y1={pixelY} x2={pixelX} y2={graph.box.bottom} />
          <line className="guide" x1={graph.box.left} y1={pixelY} x2={pixelX} y2={pixelY} />
        </>
      ) : null}
      <circle cx={pixelX} cy={pixelY} r={4} className="f2" />
      {label === undefined ? null : (
        <Tag x={pixelX + offset[0]} y={pixelY + offset[1]} anchor={anchor}>
          {label}
        </Tag>
      )}
    </g>
  );
};

/** A dashed horizontal level (an asymptote or limit) with its label at the right end. */
export const Level = ({ graph, value, label }: { readonly graph: Graph; readonly value: number; readonly label?: ReactNode }) => (
  <g>
    <line className="guide" x1={graph.box.left} y1={graph.y(value)} x2={graph.box.right} y2={graph.y(value)} />
    {label === undefined ? null : (
      <Tag x={graph.box.right} y={graph.y(value) - 5} anchor="end">
        {label}
      </Tag>
    )}
  </g>
);
