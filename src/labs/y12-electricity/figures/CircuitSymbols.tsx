import type { ReactNode } from 'react';
import { CELL_LONG_PLATE_PX, CELL_PLATE_OFFSET_PX, CELL_PLATE_THICKNESS_PX, CELL_SHORT_PLATE_PX, JUNCTION_RADIUS_PX, METER_LETTER_PX, METER_RADIUS_PX, RESISTOR_LENGTH_PX, STROKE_PX, resistorThicknessPx } from '../circuitStyle';

/** Each symbol is drawn horizontally, centred on (x, y), 60 wide including its leads; `vertical` turns it a quarter turn. */
type Place = { readonly x: number; readonly y: number; readonly vertical?: boolean };

const LEAD_REACH = RESISTOR_LENGTH_PX / 2;
const LAMP_CROSS = METER_RADIUS_PX * Math.SQRT1_2;
const STROKE = { stroke: 'currentColor', strokeWidth: STROKE_PX, fill: 'none' } as const;
const METER_LETTER_BASELINE_PX = METER_LETTER_PX * 0.35;

const Oriented = ({ x, y, vertical = false, children }: Place & { readonly children: ReactNode }) => (
  <g transform={`translate(${x} ${y})${vertical ? ' rotate(90)' : ''}`} {...STROKE}>
    {children}
  </g>
);

/** A wire through the given "x,y x,y ..." points. */
export const Wire = ({ points }: { readonly points: string }) => <polyline points={points} {...STROKE} strokeLinejoin="miter" strokeLinecap="butt" />;

export const Junction = ({ x, y }: Pick<Place, 'x' | 'y'>) => <circle cx={x} cy={y} r={JUNCTION_RADIUS_PX} fill="currentColor" />;

/** Long plate is the + terminal: left when horizontal, top when vertical. The base drawing carries no + or - marks. */
export const Cell = (place: Place) => (
  <Oriented {...place}>
    <line x1={-LEAD_REACH} y1={0} x2={-CELL_PLATE_OFFSET_PX} y2={0} />
    <line x1={-CELL_PLATE_OFFSET_PX} y1={-CELL_LONG_PLATE_PX / 2} x2={-CELL_PLATE_OFFSET_PX} y2={CELL_LONG_PLATE_PX / 2} strokeWidth={CELL_PLATE_THICKNESS_PX} />
    <line x1={CELL_PLATE_OFFSET_PX} y1={-CELL_SHORT_PLATE_PX / 2} x2={CELL_PLATE_OFFSET_PX} y2={CELL_SHORT_PLATE_PX / 2} strokeWidth={CELL_PLATE_THICKNESS_PX} />
    <line x1={CELL_PLATE_OFFSET_PX} y1={0} x2={LEAD_REACH} y2={0} />
  </Oriented>
);

export const Resistor = (place: Place) => {
  const thickness = resistorThicknessPx(RESISTOR_LENGTH_PX);

  return (
    <Oriented {...place}>
      <rect x={-LEAD_REACH} y={-thickness / 2} width={RESISTOR_LENGTH_PX} height={thickness} />
    </Oriented>
  );
};

export const Lamp = (place: Place) => (
  <Oriented {...place}>
    <line x1={-LEAD_REACH} y1={0} x2={-METER_RADIUS_PX} y2={0} />
    <circle r={METER_RADIUS_PX} />
    <line x1={-LAMP_CROSS} y1={-LAMP_CROSS} x2={LAMP_CROSS} y2={LAMP_CROSS} />
    <line x1={-LAMP_CROSS} y1={LAMP_CROSS} x2={LAMP_CROSS} y2={-LAMP_CROSS} />
    <line x1={METER_RADIUS_PX} y1={0} x2={LEAD_REACH} y2={0} />
  </Oriented>
);

/** A circle with its upright letter, "A" for an ammeter or "V" for a voltmeter. */
export const Meter = ({ letter, ...place }: Place & { readonly letter: 'A' | 'V' }) => (
  <>
    <Oriented {...place}>
      <line x1={-LEAD_REACH} y1={0} x2={-METER_RADIUS_PX} y2={0} />
      <circle r={METER_RADIUS_PX} />
      <line x1={METER_RADIUS_PX} y1={0} x2={LEAD_REACH} y2={0} />
    </Oriented>
    <text x={place.x} y={place.y + METER_LETTER_BASELINE_PX} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize={METER_LETTER_PX} fill="currentColor">
      {letter}
    </text>
  </>
);
