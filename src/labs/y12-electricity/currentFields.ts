import type { Point } from '../../simulation/drawing';

export type Shape = 'wire' | 'solenoid';
export type Core = 'air' | 'iron';

export const SHAPE_OPTIONS: readonly { readonly value: Shape; readonly label: string }[] = [
  { value: 'wire', label: 'Straight wire (end view)' },
  { value: 'solenoid', label: 'Solenoid (side view)' },
];

export const CORE_OPTIONS: readonly { readonly value: Core; readonly label: string }[] = [
  { value: 'air', label: 'Air core' },
  { value: 'iron', label: 'Iron core' },
];

export const isShape = (value: string): value is Shape => SHAPE_OPTIONS.some((option) => option.value === value);
export const isCore = (value: string): value is Core => CORE_OPTIONS.some((option) => option.value === value);

export const MIN_CURRENT_A = -5;
export const MAX_CURRENT_A = 5;
export const MIN_TURNS = 5;
export const MAX_TURNS = 40;

const WIRE_FIELD_CONSTANT = 2e-7;
const MM_PER_M = 1000;
const REFERENCE_CURRENT_TURNS = 20;
const IRON_CORE_FACTOR = 200;
const COMPASS_NORTH_UP: Point = [0, -1];

/** Compass direction and field strength at an offset from a wire seen end-on. Positive current is out of the page. */
export const wireField = (amps: number, offsetX: number, offsetY: number) => {
  const distance = Math.hypot(offsetX, offsetY) || 1;
  const sign = amps > 0 ? 1 : -1;
  const direction: Point = amps === 0 ? COMPASS_NORTH_UP : [(sign * offsetY) / distance, (-sign * offsetX) / distance];

  return { distance, direction, tesla: (WIRE_FIELD_CONSTANT * Math.abs(amps)) / (distance / MM_PER_M) };
};

/** Strength relative to a 1 A, 20 turn coil with an air core. */
export const solenoidStrength = (amps: number, turns: number, core: Core) => (Math.abs(amps) * turns * (core === 'iron' ? IRON_CORE_FACTOR : 1)) / REFERENCE_CURRENT_TURNS;
