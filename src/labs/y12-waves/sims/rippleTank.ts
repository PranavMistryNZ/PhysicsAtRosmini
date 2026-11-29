export const TANK_WIDTH_CM = 20;
export const TANK_HEIGHT_CM = 12;
export const GRID_X = 200;
export const GRID_Y = 120;
export const BARRIER_X_CM = 6;
export const SOURCE_X_CM = 3;
const CELL_CM = TANK_WIDTH_CM / GRID_X;
const BARRIER_HALF_THICKNESS_CM = 0.2;
const MIN_SOURCES = 5;
const MAX_SOURCES = 48;
const SOURCES_PER_WAVELENGTH = 6;

export type RippleField = {
  readonly re: Float32Array;
  readonly im: Float32Array;
  readonly wall: Uint8Array;
};

export type Point = readonly [number, number];

export const twoSourcePositions = (separationCm: number): readonly [Point, Point] => [
  [SOURCE_X_CM, TANK_HEIGHT_CM / 2 - separationCm / 2],
  [SOURCE_X_CM, TANK_HEIGHT_CM / 2 + separationCm / 2],
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Scales a field so the cell at index `ref` has amplitude 1. */
const normalise = (field: RippleField, ref: number, isScaled: (cell: number) => boolean) => {
  const scale = Math.hypot(field.re[ref] ?? 0, field.im[ref] ?? 0) || 1;
  for (let cell = 0; cell < GRID_X * GRID_Y; cell++) {
    if (!isScaled(cell)) continue;
    field.re[cell] = (field.re[cell] ?? 0) / scale;
    field.im[cell] = (field.im[cell] ?? 0) / scale;
  }
};

const emptyField = (): RippleField => ({ re: new Float32Array(GRID_X * GRID_Y), im: new Float32Array(GRID_X * GRID_Y), wall: new Uint8Array(GRID_X * GRID_Y) });

const cellCentre = (cell: number): Point => [((cell % GRID_X) + 0.5) * CELL_CM, (Math.floor(cell / GRID_X) + 0.5) * CELL_CM];

/** Straight waves meet a barrier with one gap. Past the gap the field is a row of point sources (Huygens). */
export const gapField = (wavelengthCm: number, gapCm: number): RippleField => {
  const field = emptyField();
  const wavenumber = (2 * Math.PI) / wavelengthCm;
  const sourceCount = clamp(Math.ceil((gapCm / wavelengthCm) * SOURCES_PER_WAVELENGTH), MIN_SOURCES, MAX_SOURCES);
  const sourceYs = Array.from({ length: sourceCount }, (_, j) => TANK_HEIGHT_CM / 2 - gapCm / 2 + (gapCm * (j + 0.5)) / sourceCount);

  for (let cell = 0; cell < GRID_X * GRID_Y; cell++) {
    const [x, y] = cellCentre(cell);

    if (Math.abs(x - BARRIER_X_CM) < BARRIER_HALF_THICKNESS_CM && Math.abs(y - TANK_HEIGHT_CM / 2) > gapCm / 2) {
      field.wall[cell] = 1;
      continue;
    }
    if (x <= BARRIER_X_CM) {
      field.re[cell] = Math.cos(wavenumber * x);
      field.im[cell] = Math.sin(wavenumber * x);
      continue;
    }

    let re = 0;
    let im = 0;
    for (const sourceY of sourceYs) {
      const distance = Math.hypot(x - BARRIER_X_CM, y - sourceY);
      const amplitude = 1 / Math.sqrt(distance + 0.15);
      const phase = wavenumber * (BARRIER_X_CM + distance);
      re += amplitude * Math.cos(phase);
      im += amplitude * Math.sin(phase);
    }
    field.re[cell] = re;
    field.im[cell] = im;
  }

  // The wave just past the gap, on the axis, has amplitude 1.
  const refX = Math.min(GRID_X - 1, Math.round((BARRIER_X_CM + Math.max(1.5, gapCm * 0.6)) / CELL_CM));
  const ref = Math.round(TANK_HEIGHT_CM / 2 / CELL_CM) * GRID_X + refX;
  normalise(field, ref, (cell) => cellCentre(cell)[0] > BARRIER_X_CM + BARRIER_HALF_THICKNESS_CM);

  return field;
};

const REFERENCE_X_CM = 13;

/** Two point sources vibrating in step. */
export const twoSourceField = (wavelengthCm: number, separationCm: number): RippleField => {
  const field = emptyField();
  const wavenumber = (2 * Math.PI) / wavelengthCm;
  const sources = twoSourcePositions(separationCm);

  for (let cell = 0; cell < GRID_X * GRID_Y; cell++) {
    const [x, y] = cellCentre(cell);
    let re = 0;
    let im = 0;
    for (const [sourceX, sourceY] of sources) {
      const distance = Math.hypot(x - sourceX, y - sourceY);
      const amplitude = 1 / Math.sqrt(distance + 0.3);
      re += amplitude * Math.cos(wavenumber * distance);
      im += amplitude * Math.sin(wavenumber * distance);
    }
    field.re[cell] = re;
    field.im[cell] = im;
  }

  const ref = Math.round(TANK_HEIGHT_CM / 2 / CELL_CM) * GRID_X + Math.round(REFERENCE_X_CM / CELL_CM);
  normalise(field, ref, () => true);

  return field;
};

/** Brightness 0 to 1 of a cell: the crest height at an instant, or the strength of the vibration when averaged. */
export const cellBrightness = (field: RippleField, cell: number, omegaT: number, isAverage: boolean) => {
  const re = field.re[cell] ?? 0;
  const im = field.im[cell] ?? 0;

  return isAverage ? clamp(Math.hypot(re, im) / 1.6, 0, 1) : clamp((re * Math.cos(omegaT) + im * Math.sin(omegaT)) * 0.55 + 0.5, 0, 1);
};

export const spreadingLabel = (gapOverWavelength: number) => {
  if (gapOverWavelength <= 1.3) return 'Strong · near-semicircular';
  if (gapOverWavelength <= 3) return 'Moderate';

  return 'Little · mostly straight on';
};

export type PathProbe = {
  readonly d1: number;
  readonly d2: number;
  readonly pathDifference: number;
  readonly wavelengths: number;
  readonly kind: 'antinodal' | 'nodal' | 'between';
};

const WHOLE_TOLERANCE = 0.12;

export const probePoint = (point: Point, separationCm: number, wavelengthCm: number): PathProbe => {
  const [s1, s2] = twoSourcePositions(separationCm);
  const d1 = Math.hypot(point[0] - s1[0], point[1] - s1[1]);
  const d2 = Math.hypot(point[0] - s2[0], point[1] - s2[1]);
  const pathDifference = Math.abs(d1 - d2);
  const wavelengths = pathDifference / wavelengthCm;
  const fraction = wavelengths - Math.floor(wavelengths);
  const kind = fraction < WHOLE_TOLERANCE || fraction > 1 - WHOLE_TOLERANCE ? 'antinodal' : Math.abs(fraction - 0.5) < WHOLE_TOLERANCE ? 'nodal' : 'between';

  return { d1, d2, pathDifference, wavelengths, kind };
};
