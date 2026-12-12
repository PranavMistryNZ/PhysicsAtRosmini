import { gratingAngle, gratingMaxOrder } from './gratingMaths';

const METRES_PER_NM = 1e-9;
const ORDER_TOLERANCE = 1e-10;
const SHORTEST_NM = 400;
const LONGEST_NM = 700;
const FIRST_OVERLAPPING_ORDER = 2;

export type ScreenCount = {
  /** floor(d / lambda): the order the equation allows, even when it sits exactly on 90 degrees. */
  readonly maxOrder: number;
  readonly isMaxOrderAtNinety: boolean;
  /** Highest order that lands on a screen, so it is below 90 degrees. */
  readonly lastOrderOnScreen: number;
  readonly spots: number;
};

export const screenCount = (spacing: number, nm: number): ScreenCount => {
  const maxOrder = gratingMaxOrder(spacing, nm);
  const isMaxOrderAtNinety = maxOrder > 0 && Math.abs(spacing / (nm * METRES_PER_NM) - maxOrder) < ORDER_TOLERANCE;
  const lastOrderOnScreen = isMaxOrderAtNinety ? maxOrder - 1 : maxOrder;

  return { maxOrder, isMaxOrderAtNinety, lastOrderOnScreen, spots: 2 * lastOrderOnScreen + 1 };
};

/** Spot position along a flat screen: x = L tan(theta). Same units as the distance. */
export const flatScreenPosition = (distance: number, theta: number) => distance * Math.tan(theta);

/** Small-angle estimate x = n lambda L / d. */
export const smallAnglePosition = (distance: number, spacing: number, nm: number, order: number) => (order * nm * METRES_PER_NM * distance) / spacing;

/** How far the small-angle estimate is from the exact position, as a percentage of the exact one. Null when the order has no angle. */
export const smallAngleErrorPercent = (distance: number, spacing: number, nm: number, order: number) => {
  const theta = gratingAngle(spacing, nm, order);
  if (theta === null) return null;

  const exact = flatScreenPosition(distance, theta);

  return (Math.abs(smallAnglePosition(distance, spacing, nm, order) - exact) / Math.abs(exact)) * 100;
};

/** Orders whose whole spectrum (violet to red) lands on a screen, on each side. */
export const completeSpectra = (spacing: number) => screenCount(spacing, LONGEST_NM).lastOrderOnScreen;

/** Red of order 2 passes violet of order 3 once that violet order exists. */
export const spectraOverlap = (spacing: number) => spacing / (SHORTEST_NM * METRES_PER_NM) > FIRST_OVERLAPPING_ORDER + 1;
