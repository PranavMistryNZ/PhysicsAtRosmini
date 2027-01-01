import { ELECTRON_CHARGE_C } from './plates';

export const GRAVITY = 9.8;
export const MAX_DROP_VOLTS = 2000;
export const MIN_DROP_GAP_MM = 5;
export const MAX_DROP_GAP_MM = 20;
export const MIN_ELECTRONS = 1;
export const MAX_ELECTRONS = 10;
export const MIN_DROP_MASS = 1;
export const MAX_DROP_MASS = 3;

const MM_PER_M = 1000;
export const MASS_UNIT_KG = 1e-15;
/** The drop mass the lab starts with, in units of MASS_UNIT_KG. */
export const DEFAULT_DROP_MASS = 1.6;
/** The drop counts as balanced when the electric force is within this fraction of its weight. */
const BALANCE_TOLERANCE = 0.012;

export type BalanceState = 'balanced' | 'rises' | 'falls';

/** ratio is the electric force over the weight. */
export const balanceState = (ratio: number): BalanceState => {
  if (Math.abs(ratio - 1) < BALANCE_TOLERANCE) return 'balanced';

  return ratio > 1 ? 'rises' : 'falls';
};

/** The drop mass is in units of 1e-15 kg, as on the slider. */
export const dropReadings = (volts: number, gapMm: number, electrons: number, massUnits: number) => {
  const gap = gapMm / MM_PER_M;
  const charge = electrons * ELECTRON_CHARGE_C;
  const field = volts / gap;
  const electricForce = field * charge;
  const weight = massUnits * MASS_UNIT_KG * GRAVITY;
  const ratio = electricForce / weight;

  return { gap, charge, field, electricForce, weight, ratio, balanceVolts: (weight * gap) / charge, isBalanced: balanceState(ratio) === 'balanced' };
};

/** One animation step of the drop's height as a fraction between the plates: it rises when the electric force beats the weight. */
export const nextDropHeight = (height: number, ratio: number, seconds: number) => {
  const speed = Math.min(0.9, Math.max(-0.9, (ratio - 1) * 0.35));

  return Math.min(0.95, Math.max(0.05, height + speed * seconds));
};
