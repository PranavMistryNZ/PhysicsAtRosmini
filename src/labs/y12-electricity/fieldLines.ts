import type { Point } from '../../simulation/drawing';

/** A point charge with its sign as 1 or -1. Positions are a fraction of the canvas in a set, canvas pixels in the functions below. */
export type PointCharge = { readonly x: number; readonly y: number; readonly sign: 1 | -1 };

export type ChargeSet = 'dipole' | 'pos2' | 'neg2' | 'pos1' | 'neg1';

export const CHARGE_SETS: Readonly<Record<ChargeSet, readonly PointCharge[]>> = {
  dipole: [
    { x: 0.32, y: 0.5, sign: 1 },
    { x: 0.68, y: 0.5, sign: -1 },
  ],
  pos2: [
    { x: 0.32, y: 0.5, sign: 1 },
    { x: 0.68, y: 0.5, sign: 1 },
  ],
  neg2: [
    { x: 0.32, y: 0.5, sign: -1 },
    { x: 0.68, y: 0.5, sign: -1 },
  ],
  pos1: [{ x: 0.5, y: 0.5, sign: 1 }],
  neg1: [{ x: 0.5, y: 0.5, sign: -1 }],
};

export const CHARGE_SET_OPTIONS: readonly { readonly value: ChargeSet; readonly label: string }[] = [
  { value: 'dipole', label: '+ and −' },
  { value: 'pos2', label: '+ and +' },
  { value: 'neg2', label: '− and −' },
  { value: 'pos1', label: 'One +' },
  { value: 'neg1', label: 'One −' },
];

export const isChargeSet = (value: string): value is ChargeSet => value in CHARGE_SETS;

export const CHARGE_RADIUS_PX = 15;
const STEP_PX = 4;
const MAX_STEPS = 900;
const PAD_PX = 60;
const START_RADIUS_PX = 16;
const STOP_RADIUS_PX = 15;
const ZERO_FIELD = 1e-12;
const SOFTENING = 1e-6;

/** Field direction and size (arbitrary units) at a canvas position, summed over the charges. */
export const fieldAt = (charges: readonly PointCharge[], x: number, y: number): Point => {
  let fieldX = 0;
  let fieldY = 0;

  for (const charge of charges) {
    const dx = x - charge.x;
    const dy = y - charge.y;
    const distance = Math.hypot(dx, dy) + SOFTENING;
    fieldX += (charge.sign * dx) / distance ** 3;
    fieldY += (charge.sign * dy) / distance ** 3;
  }

  return [fieldX, fieldY];
};

export type TraceOptions = {
  /** How far past the canvas edge a line may run before it stops. */
  readonly padPx?: number;
  readonly maxSteps?: number;
};

/** Follows the field from a point near a charge until it leaves the canvas or reaches another charge. */
export const traceFieldLine = (
  charges: readonly PointCharge[],
  origin: PointCharge,
  angle: number,
  width: number,
  height: number,
  direction: 1 | -1,
  { padPx = PAD_PX, maxSteps = MAX_STEPS }: TraceOptions = {},
): Point[] => {
  let x = origin.x + Math.cos(angle) * START_RADIUS_PX;
  let y = origin.y + Math.sin(angle) * START_RADIUS_PX;
  const points: Point[] = [[x, y]];

  for (let step = 0; step < maxSteps; step++) {
    const [fieldX, fieldY] = fieldAt(charges, x, y);
    const size = Math.hypot(fieldX, fieldY);
    if (size < ZERO_FIELD) break;

    x += ((direction * fieldX) / size) * STEP_PX;
    y += ((direction * fieldY) / size) * STEP_PX;
    points.push([x, y]);

    const isOffCanvas = x < -padPx || x > width + padPx || y < -padPx || y > height + padPx;
    const reachedOther = charges.some((other) => other !== origin && Math.hypot(x - other.x, y - other.y) < STOP_RADIUS_PX);
    if (isOffCanvas || reachedOther) break;
  }

  return points;
};
