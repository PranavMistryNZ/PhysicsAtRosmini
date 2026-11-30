/** Screen colour of a wavelength with no dimming at the ends. Channels run 0 to 1. */
export const plainWavelengthRgb = (nm: number): readonly [number, number, number] => {
  if (nm < 440) return [((440 - nm) / 60) * 0.6, 0, 1];
  if (nm < 490) return [0, (nm - 440) / 50, 1];
  if (nm < 510) return [0, 1, (510 - nm) / 20];
  if (nm < 580) return [(nm - 510) / 70, 1, 0];
  if (nm < 645) return [1, (645 - nm) / 65, 0];

  return [1, 0, 0];
};

const METRES_PER_NM = 1e-9;
const METRES_PER_MM = 1e-3;
const ORDER_TOLERANCE = 1e-10;

export const gratingSpacing = (linesPerMm: number) => METRES_PER_MM / linesPerMm;

/** Highest order with a real angle, on each side. */
export const gratingMaxOrder = (spacing: number, nm: number) => Math.floor(spacing / (nm * METRES_PER_NM) + ORDER_TOLERANCE);

/** Angle in radians of an order, or null when sin theta would pass 1. */
export const gratingAngle = (spacing: number, nm: number, order: number) => {
  const sine = (order * nm * METRES_PER_NM) / spacing;

  return Math.abs(sine) > 1 ? null : Math.asin(sine);
};

/** Relative intensity of N slits at a path phase beta = pi d sin(theta) / lambda. */
export const slitsIntensity = (slits: number, beta: number) => {
  const denominator = Math.sin(beta);

  return Math.abs(denominator) < 1e-8 ? 1 : (Math.sin(slits * beta) / (slits * denominator)) ** 2;
};

export const gratingIntensityAt = (slits: number, spacing: number, nm: number, theta: number) => slitsIntensity(slits, (Math.PI * spacing * Math.sin(theta)) / (nm * METRES_PER_NM));

export type GratingCheck = {
  readonly degrees: number;
  readonly sine: number;
  readonly pathNm: number;
};

export const gratingCheck = (spacing: number, nm: number, order: number): GratingCheck | null => {
  const theta = gratingAngle(spacing, nm, order);
  if (theta === null) return null;

  return { degrees: (theta * 180) / Math.PI, sine: Math.sin(theta), pathNm: (spacing * Math.sin(theta)) / METRES_PER_NM };
};

/** Distance between adjacent bright fringes, in mm, for the double slit at small angles. */
export const fringeSpacingMm = (nm: number, slitMm: number, screenM: number) => ((nm * METRES_PER_NM * screenM) / (slitMm * METRES_PER_MM)) * 1000;
