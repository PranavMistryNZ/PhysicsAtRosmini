import { fitLine } from './plotter';

export type ShapeKind = 'x' | 'x2' | 'sqrt' | 'inv' | 'inv2';

export const SHAPE_KINDS: readonly { readonly kind: ShapeKind; readonly label: string }[] = [
  { kind: 'x', label: 'straight line: y ∝ x' },
  { kind: 'x2', label: 'y ∝ x²' },
  { kind: 'sqrt', label: 'y ∝ √x' },
  { kind: 'inv', label: 'y ∝ 1/x' },
  { kind: 'inv2', label: 'y ∝ 1/x²' },
];

export const SHAPE_EXPLANATION: Readonly<Record<ShapeKind, string>> = {
  x: 'A straight raw graph already shows the relationship.',
  x2: 'Squaring the x-values gives a straight line. The graph curves upwards.',
  sqrt: 'Taking the square root of the x-values gives a straight line. The graph rises steeply, then flattens.',
  inv: 'Plotting 1/x gives a straight line. The graph drops steeply, then flattens.',
  inv2: 'Plotting 1/x² gives a straight line, which is steeper than 1/x.',
};

export const shapeValue = (kind: ShapeKind, x: number) => ({ x, x2: x * x, sqrt: Math.sqrt(x), inv: 1 / x, inv2: 1 / (x * x) })[kind];

/** The gallery of curves and the rule that straightens each. */
export const GALLERY: readonly { readonly title: string; readonly how: string; readonly kind: Exclude<ShapeKind, 'x'> | 'invsqrt' }[] = [
  { title: 'y ∝ x²', how: 'plot y against x²', kind: 'x2' },
  { title: 'y ∝ √x', how: 'plot y against √x', kind: 'sqrt' },
  { title: 'y ∝ 1/x', how: 'plot y against 1/x', kind: 'inv' },
  { title: 'y ∝ 1/x²', how: 'plot y against 1/x²', kind: 'inv2' },
  { title: 'y ∝ 1/√x', how: 'plot y against 1/√x', kind: 'invsqrt' },
];

export const galleryValue = (kind: (typeof GALLERY)[number]['kind'], x: number) => (kind === 'invsqrt' ? 1 / Math.sqrt(x) : shapeValue(kind, x));

/** The shape matcher's sample curve is drawn from this x range. */
export const SHAPE_X_RANGE = [1, 10] as const;
/** The top of the shape matcher's y-axis. */
export const shapeYMax = (kind: ShapeKind) => {
  const [low, high] = SHAPE_X_RANGE;

  return shapeValue(kind, low) * 1.12 > 10 ? 10 : Math.max(shapeValue(kind, low), shapeValue(kind, high)) * 1.15;
};

export const RANGE_X_MAX = 10;
export const RANGE_Y_MAX = 55;
const RANGE_SPACING = 0.5;
const EPSILON = 1e-9;

/** The true law of the range trap: y = 0.5 x^2. */
export const rangeLaw = (x: number) => 0.5 * x * x;

export const rangeData = () => Array.from({ length: Math.round(RANGE_X_MAX / RANGE_SPACING) + 1 }, (_, index) => ({ x: index * RANGE_SPACING, y: rangeLaw(index * RANGE_SPACING) }));

/** The least squares line over the data between the lower and upper limits. */
export const rangeFit = (lower: number, upper: number) => {
  const inRange = rangeData().filter((point) => point.x >= lower - EPSILON && point.x <= upper + EPSILON);

  return fitLine(inRange.map((point) => ({ X: point.x, y: point.y })), false);
};
