import type { ReactNode } from 'react';

/** Each symbol is drawn horizontally, centred on (x, y), 60 wide including its leads; `vertical` turns it a quarter turn. */
type Place = { readonly x: number; readonly y: number; readonly vertical?: boolean };

const LEAD_REACH = 30;
const METER_RADIUS = 14;
const LAMP_CROSS = 10;
const STROKE = { stroke: 'currentColor', strokeWidth: 2, fill: 'none' } as const;

const Oriented = ({ x, y, vertical = false, children }: Place & { readonly children: ReactNode }) => (
  <g transform={`translate(${x} ${y})${vertical ? ' rotate(90)' : ''}`} {...STROKE}>
    {children}
  </g>
);

/** A wire through the given "x,y x,y ..." points. */
export const Wire = ({ points }: { readonly points: string }) => <polyline points={points} {...STROKE} strokeLinejoin="round" />;

export const Junction = ({ x, y }: Pick<Place, 'x' | 'y'>) => <circle cx={x} cy={y} r={3.5} fill="currentColor" />;

/** Long thin plate is the + terminal: left when horizontal, top when vertical. */
export const Cell = (place: Place) => (
  <Oriented {...place}>
    <line x1={-LEAD_REACH} y1={0} x2={-3} y2={0} />
    <line x1={-3} y1={-14} x2={-3} y2={14} />
    <line x1={3} y1={0} x2={LEAD_REACH} y2={0} />
    <line x1={3} y1={-7} x2={3} y2={7} strokeWidth={5} />
  </Oriented>
);

export const Resistor = (place: Place) => (
  <Oriented {...place}>
    <line x1={-LEAD_REACH} y1={0} x2={-20} y2={0} />
    <rect x={-20} y={-8} width={40} height={16} />
    <line x1={20} y1={0} x2={LEAD_REACH} y2={0} />
  </Oriented>
);

export const Lamp = (place: Place) => (
  <Oriented {...place}>
    <line x1={-LEAD_REACH} y1={0} x2={-METER_RADIUS} y2={0} />
    <circle r={METER_RADIUS} />
    <line x1={-LAMP_CROSS} y1={-LAMP_CROSS} x2={LAMP_CROSS} y2={LAMP_CROSS} />
    <line x1={-LAMP_CROSS} y1={LAMP_CROSS} x2={LAMP_CROSS} y2={-LAMP_CROSS} />
    <line x1={METER_RADIUS} y1={0} x2={LEAD_REACH} y2={0} />
  </Oriented>
);

/** A circle with its letter, "A" for an ammeter or "V" for a voltmeter. */
export const Meter = ({ letter, ...place }: Place & { readonly letter: 'A' | 'V' }) => (
  <>
    <Oriented {...place}>
      <line x1={-LEAD_REACH} y1={0} x2={-METER_RADIUS} y2={0} />
      <circle r={METER_RADIUS} />
      <line x1={METER_RADIUS} y1={0} x2={LEAD_REACH} y2={0} />
    </Oriented>
    <text x={place.x} y={place.y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="currentColor">
      {letter}
    </text>
  </>
);
