export type Point = { readonly x: number; readonly y: number };

export const SLIT_X = 150;
export const CENTRE_Y = 220;
export const SLIT_GAP = 110;
export const SCREEN_X = 630;
export const WAVELENGTH_PX = 20;
export const MAX_OFFSET = 195;
export const FRINGE_TOLERANCE = 0.04;
const BISECTION_STEPS = 60;
const WAVE_AMPLITUDE = 5;
const WAVE_STEP_PX = 1.5;
const MIN_VISIBLE_DIFFERENCE = 1.2;

export const slitOne: Point = { x: SLIT_X, y: CENTRE_Y - SLIT_GAP / 2 };
export const slitTwo: Point = { x: SLIT_X, y: CENTRE_Y + SLIT_GAP / 2 };

const distance = (from: Point, to: Point) => Math.hypot(to.x - from.x, to.y - from.y);

/** Path difference S2P - S1P in drawing units for P this far above the centre line. */
export const pathDifference = (offsetUp: number) => {
  const screenPoint = { x: SCREEN_X, y: CENTRE_Y - offsetUp };

  return distance(slitTwo, screenPoint) - distance(slitOne, screenPoint);
};

/** Offset above the centre where the path difference reaches this many wavelengths. */
export const offsetForFringe = (wavelengths: number) => {
  if (wavelengths <= 0) return 0;

  let low = 0;
  let high = MAX_OFFSET;
  for (let step = 0; step < BISECTION_STEPS; step++) {
    const middle = (low + high) / 2;
    if (pathDifference(middle) / WAVELENGTH_PX < wavelengths) low = middle;
    else high = middle;
  }

  return (low + high) / 2;
};

export const brightness = (wavelengths: number) => Math.cos(Math.PI * wavelengths) ** 2;

export type Construction = {
  readonly point: Point;
  readonly firstLength: number;
  readonly secondLength: number;
  readonly difference: number;
  readonly wavelengths: number;
  /** Slit on the shorter path, where the highlighted segment starts. */
  readonly near: Point;
  /** Slit on the longer path, which the dashed construction line leaves. */
  readonly far: Point;
  readonly nearName: 'S₁' | 'S₂';
  /** Foot of the perpendicular: same distance from P as the nearer slit, on the longer ray. */
  readonly foot: Point;
  readonly isVisible: boolean;
};

export const construct = (offsetUp: number): Construction => {
  const point = { x: SCREEN_X, y: CENTRE_Y - offsetUp };
  const firstLength = distance(slitOne, point);
  const secondLength = distance(slitTwo, point);
  const difference = secondLength - firstLength;
  const isSecondLonger = difference >= 0;
  const far = isSecondLonger ? slitOne : slitTwo;
  const near = isSecondLonger ? slitTwo : slitOne;
  const longLength = isSecondLonger ? firstLength : secondLength;
  const shortLength = isSecondLonger ? secondLength : firstLength;
  const ratio = longLength / shortLength;

  return {
    point,
    firstLength,
    secondLength,
    difference,
    wavelengths: difference / WAVELENGTH_PX,
    near,
    far,
    nearName: isSecondLonger ? 'S₂' : 'S₁',
    foot: { x: point.x + (near.x - point.x) * ratio, y: point.y + (near.y - point.y) * ratio },
    isVisible: Math.abs(difference) > MIN_VISIBLE_DIFFERENCE,
  };
};

/** SVG path of a ray from a slit to P, with the wave drawn along it. */
export const wavyRay = (from: Point, to: Point, phase: number) => {
  const length = distance(from, to);
  const unitX = (to.x - from.x) / length;
  const unitY = (to.y - from.y) / length;
  const steps = Math.ceil(length / WAVE_STEP_PX);

  return Array.from({ length: steps + 1 }, (_, i) => {
    const along = (length * i) / steps;
    const offset = WAVE_AMPLITUDE * Math.sin((2 * Math.PI * (along - length)) / WAVELENGTH_PX + phase);

    return `${i ? 'L' : 'M'}${(from.x + unitX * along - unitY * offset).toFixed(2)},${(from.y + unitY * along + unitX * offset).toFixed(2)}`;
  }).join('');
};

export const patternPath = () =>
  Array.from({ length: 401 }, (_, i) => {
    const offset = -200 + i;

    return `${i ? 'L' : 'M'}${(SCREEN_X - 6 - 62 * brightness(pathDifference(offset) / WAVELENGTH_PX)).toFixed(1)},${(CENTRE_Y - offset).toFixed(1)}`;
  }).join('');

export type Verdict = 'bright' | 'dark' | 'partial';

export const classify = (wavelengths: number): { verdict: Verdict; whole: number } => {
  const size = Math.abs(wavelengths);
  const whole = Math.round(size);
  const half = Math.round(size - 0.5) + 0.5;
  if (Math.abs(size - whole) < FRINGE_TOLERANCE) return { verdict: 'bright', whole };

  return { verdict: Math.abs(size - half) < FRINGE_TOLERANCE ? 'dark' : 'partial', whole };
};
