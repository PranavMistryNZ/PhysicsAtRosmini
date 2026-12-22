import type { ReactNode } from 'react';

/** Symbols the shared circuit set lacks, drawn like it: horizontal, centred on (x, y), 60 wide with leads; `vertical` turns them a quarter turn. */
type Place = { readonly x: number; readonly y: number; readonly vertical?: boolean };

const REACH = 30;
const PLATE_GAP = 4;
const PLATE_HALF_LENGTH = 13;
const COIL_LOOPS = 4;
const COIL_RADIUS = 6;
const SOURCE_RADIUS = 15;
const STROKE = { stroke: 'currentColor', strokeWidth: 1.5, fill: 'none' } as const;

const Oriented = ({ x, y, vertical = false, children }: Place & { readonly children: ReactNode }) => (
  <g transform={`translate(${x} ${y})${vertical ? ' rotate(90)' : ''}`} {...STROKE}>
    {children}
  </g>
);

export const Capacitor = (place: Place) => (
  <Oriented {...place}>
    <line x1={-REACH} y1={0} x2={-PLATE_GAP} y2={0} />
    <line x1={-PLATE_GAP} y1={-PLATE_HALF_LENGTH} x2={-PLATE_GAP} y2={PLATE_HALF_LENGTH} strokeWidth={3} />
    <line x1={PLATE_GAP} y1={-PLATE_HALF_LENGTH} x2={PLATE_GAP} y2={PLATE_HALF_LENGTH} strokeWidth={3} />
    <line x1={PLATE_GAP} y1={0} x2={REACH} y2={0} />
  </Oriented>
);

/** Loops of a coil: four half circles bulging upward. */
export const Inductor = (place: Place) => {
  const coilLeft = -COIL_LOOPS * COIL_RADIUS;
  const loop = `a${COIL_RADIUS},${COIL_RADIUS} 0 0 1 ${2 * COIL_RADIUS},0`;
  const loops = Array<string>(COIL_LOOPS).fill(loop).join(' ');

  return (
    <Oriented {...place}>
      <line x1={-REACH} y1={0} x2={coilLeft} y2={0} />
      <path d={`M${coilLeft},0 ${loops}`} />
      <line x1={-coilLeft} y1={0} x2={REACH} y2={0} />
    </Oriented>
  );
};

/** A switch with the blade open (raised) or closed (flat). */
export const Switch = ({ isClosed, ...place }: Place & { readonly isClosed: boolean }) => (
  <Oriented {...place}>
    <line x1={-REACH} y1={0} x2={-14} y2={0} />
    <line x1={-14} y1={0} x2={12} y2={isClosed ? 0 : -16} />
    <line x1={14} y1={0} x2={REACH} y2={0} />
    <circle cx={-14} cy={0} r={2} fill="currentColor" />
    <circle cx={14} cy={0} r={2} fill="currentColor" />
  </Oriented>
);

export const AcSource = (place: Place) => (
  <Oriented {...place}>
    <line x1={-REACH} y1={0} x2={-SOURCE_RADIUS} y2={0} />
    <circle r={SOURCE_RADIUS} />
    <path d="M-8,0 C-5,-9 -2,-9 0,0 C2,9 5,9 8,0" />
    <line x1={SOURCE_RADIUS} y1={0} x2={REACH} y2={0} />
  </Oriented>
);
