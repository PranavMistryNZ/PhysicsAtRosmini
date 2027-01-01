import type { ReactNode } from 'react';

export type Point = readonly [number, number];

const HEAD_LENGTH = 8;
const HEAD_HALF_WIDTH = 3.5;
const LABEL_GAP = 12;

/** An arrowhead with its tip at `tip`, pointing away from `from`. */
const Head = ({ from, tip }: { readonly from: Point; readonly tip: Point }) => {
  const angle = Math.atan2(tip[1] - from[1], tip[0] - from[0]);
  const [x, y] = tip;
  const back = (side: number) => `${x - HEAD_LENGTH * Math.cos(angle) + side * HEAD_HALF_WIDTH * Math.sin(angle)},${y - HEAD_LENGTH * Math.sin(angle) - side * HEAD_HALF_WIDTH * Math.cos(angle)}`;

  return <polygon points={`${x},${y} ${back(1)} ${back(-1)}`} fill="currentColor" />;
};

export const Arrow = ({ from, to }: { readonly from: Point; readonly to: Point }) => (
  <>
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="currentColor" strokeWidth={1.6} />
    <Head from={from} tip={to} />
  </>
);

type MeasureProps = { readonly from: Point; readonly to: Point; readonly label: string; readonly side?: 'above' | 'below' | 'left' | 'right' };

const LABEL_OFFSET: Readonly<Record<NonNullable<MeasureProps['side']>, readonly [number, number, 'middle' | 'start' | 'end']>> = {
  above: [0, -LABEL_GAP / 2, 'middle'],
  below: [0, LABEL_GAP + 4, 'middle'],
  left: [-LABEL_GAP / 2, 4, 'end'],
  right: [LABEL_GAP / 2, 4, 'start'],
};

/** A labelled distance, with an arrowhead at each end, as exam diagrams mark L, d and x. */
export const Measure = ({ from, to, label, side = 'above' }: MeasureProps) => {
  const [dx, dy, anchor] = LABEL_OFFSET[side];
  const middle: Point = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];

  return (
    <>
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="currentColor" strokeWidth={1} />
      <Head from={to} tip={from} />
      <Head from={from} tip={to} />
      <Label x={middle[0] + dx} y={middle[1] + dy} anchor={anchor}>
        {label}
      </Label>
    </>
  );
};

type LabelProps = { readonly x: number; readonly y: number; readonly anchor?: 'start' | 'middle' | 'end'; readonly children: ReactNode };

export const Label = ({ x, y, anchor = 'middle', children }: LabelProps) => (
  <text x={x} y={y} textAnchor={anchor} fill="currentColor" fontSize={13}>
    {children}
  </text>
);

/** The SVG frame for a worksheet figure, described for screen readers. */
export const Diagram = ({ width, height, label, children }: { readonly width: number; readonly height: number; readonly label: string; readonly children: ReactNode }) => (
  <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
    {children}
  </svg>
);
