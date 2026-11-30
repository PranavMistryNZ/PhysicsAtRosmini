export type Rgb = readonly [number, number, number];

const VIOLET_FADE_START_NM = 380;
const VIOLET_FADE_END_NM = 420;
const RED_FADE_START_NM = 680;
const RED_FADE_END_NM = 700;
const FADE_FLOOR = 0.35;

/** Screen colour of a visible wavelength, dimmed near both ends of the spectrum. Channels run 0 to 1. */
export const wavelengthRgb = (nm: number): Rgb => {
  let red = 0;
  let green = 0;
  let blue = 0;
  if (nm < 440) {
    red = ((440 - nm) / 60) * 0.6;
    blue = 1;
  } else if (nm < 490) {
    green = (nm - 440) / 50;
    blue = 1;
  } else if (nm < 510) {
    green = 1;
    blue = (510 - nm) / 20;
  } else if (nm < 580) {
    red = (nm - 510) / 70;
    green = 1;
  } else if (nm < 645) {
    red = 1;
    green = (645 - nm) / 65;
  } else {
    red = 1;
  }

  let fade = 1;
  if (nm < VIOLET_FADE_END_NM) fade = FADE_FLOOR + ((1 - FADE_FLOOR) * (nm - VIOLET_FADE_START_NM)) / (VIOLET_FADE_END_NM - VIOLET_FADE_START_NM);
  else if (nm > RED_FADE_START_NM) fade = FADE_FLOOR + ((1 - FADE_FLOOR) * (RED_FADE_END_NM - nm)) / (RED_FADE_END_NM - RED_FADE_START_NM);

  return [red * fade, green * fade, blue * fade];
};

export const toCss = ([red, green, blue]: Rgb, gain = 1, alpha = 1) =>
  `rgba(${Math.min(255, Math.round(255 * red * gain))},${Math.min(255, Math.round(255 * green * gain))},${Math.min(255, Math.round(255 * blue * gain))},${alpha})`;

/** Slit spacing used by the N-slit graph, in wavelengths. */
export const SLIT_SPACING_WAVELENGTHS = 4;
/** The graph covers angles from minus to plus this many radians. */
export const GRAPH_HALF_ANGLE = (62 * Math.PI) / 180;

/** Intensity of N ideal slits relative to one slit's peak share, divided by N squared, at path phase pi d sin(theta) / lambda. */
export const normalisedIntensity = (slits: number, phase: number) => {
  const denominator = Math.sin(phase);
  if (Math.abs(denominator) < 1e-9) return 1;

  return (Math.sin(slits * phase) / (slits * denominator)) ** 2;
};

/** N slits at angle theta, in units of the intensity from one slit. */
export const multiSlitIntensity = (slits: number, theta: number) => slits * slits * normalisedIntensity(slits, Math.PI * SLIT_SPACING_WAVELENGTHS * Math.sin(theta));

export type MultiSlitReading = { readonly slits: number; readonly peak: number; readonly versusTwo: number | null; readonly subsidiary: number };

export const multiSlitReading = (slits: number): MultiSlitReading => ({
  slits,
  peak: slits * slits,
  versusTwo: slits > 2 ? +((slits * slits) / 4).toFixed(2) : null,
  subsidiary: slits - 2,
});

const SHORTEST_VISIBLE_NM = 400;
const LONGEST_VISIBLE_NM = 700;
const METRES_PER_NM = 1e-9;
const METRES_PER_MM = 1e-3;

export const slitSpacingMetres = (linesPerMm: number) => METRES_PER_MM / linesPerMm;

/** Angle in degrees of order n for a wavelength, or null when no real angle exists. */
export const orderAngle = (spacing: number, order: number, nm: number) => {
  const sine = (order * nm * METRES_PER_NM) / spacing;

  return Math.abs(sine) <= 1 ? (Math.asin(sine) * 180) / Math.PI : null;
};

export const highestOrder = (spacing: number, nm: number) => Math.floor(spacing / (nm * METRES_PER_NM));

export type WhiteLightReading = {
  readonly firstViolet: number | null;
  readonly firstRed: number | null;
  readonly secondRed: number | null;
  readonly thirdViolet: number | null;
  readonly ordersOverlap: boolean;
  readonly highestComplete: number;
};

export const whiteLightReading = (spacing: number): WhiteLightReading => {
  const firstViolet = orderAngle(spacing, 1, SHORTEST_VISIBLE_NM);
  const firstRed = orderAngle(spacing, 1, LONGEST_VISIBLE_NM);
  const secondRed = orderAngle(spacing, 2, LONGEST_VISIBLE_NM);
  const thirdViolet = orderAngle(spacing, 3, SHORTEST_VISIBLE_NM);

  return {
    firstViolet,
    firstRed,
    secondRed,
    thirdViolet,
    ordersOverlap: secondRed !== null && thirdViolet !== null && secondRed > thirdViolet,
    highestComplete: highestOrder(spacing, LONGEST_VISIBLE_NM),
  };
};

export const formatAngle = (angle: number | null) => (angle === null ? 'not possible' : `${angle.toFixed(1)}°`);

export const VISIBLE_RANGE_NM = [SHORTEST_VISIBLE_NM, LONGEST_VISIBLE_NM] as const;
