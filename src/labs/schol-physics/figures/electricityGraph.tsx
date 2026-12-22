import type { ReactNode } from 'react';
import { curve, Tag, type Point, type Tone } from '../papers/diagrams/drawing';

/** A graph axis: its range, the label drawn at its end and the numbered ticks. */
export type Axis = {
  readonly min: number;
  readonly max: number;
  readonly label: ReactNode;
  readonly ticks: readonly { readonly value: number; readonly label: ReactNode }[];
};

export const GRAPH_VIEWBOX = '0 0 420 220';
export const GRAPH_BOX = { left: 64, right: 392, top: 28, bottom: 176 };
const TICK_LENGTH = 4;

export const mapX = (axis: Axis, value: number) => GRAPH_BOX.left + ((value - axis.min) / (axis.max - axis.min)) * (GRAPH_BOX.right - GRAPH_BOX.left);
export const mapY = (axis: Axis, value: number) => GRAPH_BOX.bottom - ((value - axis.min) / (axis.max - axis.min)) * (GRAPH_BOX.bottom - GRAPH_BOX.top);

/** An SVG path of `f` sampled across `from` to `to` (default the whole x axis). Values outside the y axis are clamped to its edge. */
export const plotPath = (x: Axis, y: Axis, f: (value: number) => number, from = x.min, to = x.max) =>
  curve(mapX(x, from), mapX(x, to), (pixel) => {
    const value = x.min + ((pixel - GRAPH_BOX.left) / (GRAPH_BOX.right - GRAPH_BOX.left)) * (x.max - x.min);

    return mapY(y, Math.min(y.max, Math.max(y.min, f(value))));
  });

export const Axes = ({ x, y }: { readonly x: Axis; readonly y: Axis }) => (
  <g>
    <line className="ax" x1={GRAPH_BOX.left} y1={GRAPH_BOX.bottom} x2={GRAPH_BOX.right + 14} y2={GRAPH_BOX.bottom} />
    <line className="ax" x1={GRAPH_BOX.left} y1={GRAPH_BOX.bottom} x2={GRAPH_BOX.left} y2={GRAPH_BOX.top - 10} />
    {x.ticks.map(({ value, label }) => (
      <g key={value}>
        <line className="ax" x1={mapX(x, value)} y1={GRAPH_BOX.bottom} x2={mapX(x, value)} y2={GRAPH_BOX.bottom + TICK_LENGTH} />
        <Tag x={mapX(x, value)} y={GRAPH_BOX.bottom + 17}>
          {label}
        </Tag>
      </g>
    ))}
    {y.ticks.map(({ value, label }) => (
      <g key={value}>
        <line className="ax" x1={GRAPH_BOX.left - TICK_LENGTH} y1={mapY(y, value)} x2={GRAPH_BOX.left} y2={mapY(y, value)} />
        <Tag x={GRAPH_BOX.left - 8} y={mapY(y, value) + 4} anchor="end">
          {label}
        </Tag>
      </g>
    ))}
    <Tag x={GRAPH_BOX.right + 14} y={GRAPH_BOX.bottom + 36} anchor="end">
      {x.label}
    </Tag>
    <Tag x={GRAPH_BOX.left} y={GRAPH_BOX.top - 18} anchor="start">
      {y.label}
    </Tag>
  </g>
);

/** An SVG arc of the given radius about `centre` between two screen angles in degrees (0 is right, 90 is down), for marking an angle. */
export const arcPath = ([centreX, centreY]: Point, radius: number, fromDegrees: number, toDegrees: number) => {
  const at = (degrees: number) => `${centreX + radius * Math.cos((degrees * Math.PI) / 180)},${centreY + radius * Math.sin((degrees * Math.PI) / 180)}`;

  return `M${at(fromDegrees)} A${radius},${radius} 0 0 ${toDegrees > fromDegrees ? 1 : 0} ${at(toDegrees)}`;
};

/** A curve in one of the LabFigure colours. */
export const Plot = ({ d, tone = 1, dashed = false }: { readonly d: string; readonly tone?: Tone; readonly dashed?: boolean }) => <path d={d} className={`c${tone}${dashed ? ' dash' : ''}`} />;

type MarkerProps = {
  readonly x: Axis;
  readonly y: Axis;
  readonly at: Point;
  readonly label?: ReactNode;
  /** Label position relative to the point. */
  readonly offset?: Point;
  readonly anchor?: 'start' | 'middle' | 'end';
  /** Dashed lines from the point to both axes. */
  readonly guides?: boolean;
};

/** A key point on a graph: a dot, optional guide lines to the axes, and a label. */
export const Marker = ({ x, y, at: [valueX, valueY], label, offset = [8, -8], anchor = 'start', guides = true }: MarkerProps) => {
  const [pixelX, pixelY] = [mapX(x, valueX), mapY(y, valueY)];

  return (
    <g>
      {guides ? (
        <>
          <line className="guide" x1={pixelX} y1={pixelY} x2={pixelX} y2={GRAPH_BOX.bottom} />
          <line className="guide" x1={GRAPH_BOX.left} y1={pixelY} x2={pixelX} y2={pixelY} />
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
export const Level = ({ y, value, label }: { readonly y: Axis; readonly value: number; readonly label?: ReactNode }) => (
  <g>
    <line className="guide" x1={GRAPH_BOX.left} y1={mapY(y, value)} x2={GRAPH_BOX.right} y2={mapY(y, value)} />
    {label === undefined ? null : (
      <Tag x={GRAPH_BOX.right} y={mapY(y, value) - 5} anchor="end">
        {label}
      </Tag>
    )}
  </g>
);
