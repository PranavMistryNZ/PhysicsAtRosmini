import type { Point } from './Diagram';

/** Half the gap between the two plates of a cell or capacitor symbol. */
export const HALF_GAP = 6;
const PLATE_HALF_LENGTH = 14;
const SHORT_PLATE_HALF_LENGTH = 8;
const RESISTOR_HALF_LENGTH = 25;
const RESISTOR_HALF_HEIGHT = 9;
const COIL_BUMPS = 4;
const COIL_BUMP_WIDTH = 14;

const LINE = { stroke: 'currentColor', strokeWidth: 1.6, fill: 'none' } as const;

export const Wire = ({ points }: { readonly points: readonly Point[] }) => <polyline points={points.map((point) => point.join(',')).join(' ')} {...LINE} />;

/** A cell in a vertical wire: the long plate on top is positive. */
export const CellVertical = ({ x, y }: { readonly x: number; readonly y: number }) => (
  <>
    <line x1={x - PLATE_HALF_LENGTH} y1={y - HALF_GAP} x2={x + PLATE_HALF_LENGTH} y2={y - HALF_GAP} {...LINE} />
    <line x1={x - SHORT_PLATE_HALF_LENGTH} y1={y + HALF_GAP} x2={x + SHORT_PLATE_HALF_LENGTH} y2={y + HALF_GAP} strokeWidth={3.2} stroke="currentColor" />
  </>
);

/** A capacitor in a vertical wire. */
export const PlatesVertical = ({ x, y }: { readonly x: number; readonly y: number }) => (
  <>
    <line x1={x - PLATE_HALF_LENGTH} y1={y - HALF_GAP} x2={x + PLATE_HALF_LENGTH} y2={y - HALF_GAP} {...LINE} />
    <line x1={x - PLATE_HALF_LENGTH} y1={y + HALF_GAP} x2={x + PLATE_HALF_LENGTH} y2={y + HALF_GAP} {...LINE} />
  </>
);

/** A capacitor in a horizontal wire. */
export const PlatesHorizontal = ({ x, y }: { readonly x: number; readonly y: number }) => (
  <>
    <line x1={x - HALF_GAP} y1={y - PLATE_HALF_LENGTH} x2={x - HALF_GAP} y2={y + PLATE_HALF_LENGTH} {...LINE} />
    <line x1={x + HALF_GAP} y1={y - PLATE_HALF_LENGTH} x2={x + HALF_GAP} y2={y + PLATE_HALF_LENGTH} {...LINE} />
  </>
);

/** The wire must stop at `x - RESISTOR_HALF_LENGTH` and start again at `x + RESISTOR_HALF_LENGTH`. */
export const ResistorHorizontal = ({ x, y }: { readonly x: number; readonly y: number }) => (
  <rect x={x - RESISTOR_HALF_LENGTH} y={y - RESISTOR_HALF_HEIGHT} width={2 * RESISTOR_HALF_LENGTH} height={2 * RESISTOR_HALF_HEIGHT} {...LINE} />
);

export const RESISTOR_EDGE = RESISTOR_HALF_LENGTH;

/** Half the length of a horizontal coil of bumps, where the wire meets it. */
export const COIL_EDGE = (COIL_BUMPS * COIL_BUMP_WIDTH) / 2;

/** A horizontal coil drawn as a row of loops. */
export const CoilHorizontal = ({ x, y }: { readonly x: number; readonly y: number }) => {
  const bumps = Array.from({ length: COIL_BUMPS }, () => `a ${COIL_BUMP_WIDTH / 2} ${COIL_BUMP_WIDTH / 2} 0 0 1 ${COIL_BUMP_WIDTH} 0`).join(' ');

  return <path d={`M ${x - COIL_EDGE} ${y} ${bumps}`} {...LINE} />;
};

/** Radius of a lamp or meter circle, where the wire must stop. */
export const METER_RADIUS = 14;
const CROSS_OFFSET = METER_RADIUS * Math.SQRT1_2;
const JUNCTION_RADIUS = 3;

/** A lamp: a circle with a cross. */
export const Lamp = ({ x, y }: { readonly x: number; readonly y: number }) => (
  <>
    <circle cx={x} cy={y} r={METER_RADIUS} {...LINE} />
    <path d={`M ${x - CROSS_OFFSET} ${y - CROSS_OFFSET} L ${x + CROSS_OFFSET} ${y + CROSS_OFFSET} M ${x - CROSS_OFFSET} ${y + CROSS_OFFSET} L ${x + CROSS_OFFSET} ${y - CROSS_OFFSET}`} {...LINE} />
  </>
);

/** An ammeter (A) or voltmeter (V): a circle holding its letter. */
export const Meter = ({ x, y, kind }: { readonly x: number; readonly y: number; readonly kind: 'A' | 'V' }) => (
  <>
    <circle cx={x} cy={y} r={METER_RADIUS} {...LINE} />
    <text x={x} y={y + 5} textAnchor="middle" fill="currentColor" fontSize={14}>
      {kind}
    </text>
  </>
);

/** A filled dot where wires join. */
export const Junction = ({ x, y }: { readonly x: number; readonly y: number }) => <circle cx={x} cy={y} r={JUNCTION_RADIUS} fill="currentColor" />;

/** An AC supply: a circle holding a sine wave. */
export const AcSource = ({ x, y }: { readonly x: number; readonly y: number }) => (
  <>
    <circle cx={x} cy={y} r={16} {...LINE} />
    <path d={`M ${x - 9} ${y} q 4.5 -10 9 0 t 9 0`} {...LINE} />
  </>
);
