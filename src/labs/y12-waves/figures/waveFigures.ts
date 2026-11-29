export type SineLine = {
  readonly left: number;
  readonly right: number;
  readonly wavelength: number;
  readonly mid: number;
  readonly amplitude: number;
  /** Sideways shift of the wave in pixels. */
  readonly shift?: number;
};

const SAMPLES = 240;

/** SVG path of a sine wave that starts at the rest line and rises, so its first crest is a quarter wavelength in. */
export const sinePath = ({ left, right, wavelength, mid, amplitude, shift = 0 }: SineLine) => {
  const points = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const x = left + ((right - left) * i) / SAMPLES;
    const y = mid - amplitude * Math.sin((2 * Math.PI * (x - left - shift)) / wavelength);
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  });

  return points.join(' ');
};

/** Pixels a wave is shifted for a phase difference in degrees. */
export const phaseShift = (wavelength: number, degrees: number) => (wavelength * degrees) / 360;

export const DEEP_SLOPE = 0.839;
export const SHALLOW_SLOPE = 0.418;
export const BOUNDARY_X = 320;
const FIRST_CROSSING_Y = 3.5;
const CROSSING_SPACING = 96.5;
const LINE_REACH = 400;

export type Segment = { readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number };

/** Wavefronts either side of the boundary. Each meets the boundary at the same point, deep ones leaning left and shallow ones right. */
export const wavefronts = () => {
  const crossings = Array.from({ length: 11 }, (_, k) => FIRST_CROSSING_Y + CROSSING_SPACING * (k - 7));
  const deep: Segment[] = crossings.map((y) => ({ x1: BOUNDARY_X - DEEP_SLOPE * LINE_REACH, y1: y - LINE_REACH, x2: BOUNDARY_X, y2: y }));
  const shallow: Segment[] = crossings.map((y) => ({ x1: BOUNDARY_X, y1: y, x2: BOUNDARY_X + SHALLOW_SLOPE * LINE_REACH, y2: y + LINE_REACH }));

  return { deep, shallow };
};

const HEAD = 10;
const HEAD_SPREAD = 0.45;

/** Open arrowhead with its tip at the end of the segment. */
export const chevronPath = ({ x1, y1, x2, y2 }: Segment) => {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const side = (sign: number) => `${(x2 - HEAD * Math.cos(angle + sign * HEAD_SPREAD)).toFixed(1)} ${(y2 - HEAD * Math.sin(angle + sign * HEAD_SPREAD)).toFixed(1)}`;

  return `M${side(1)} L${x2} ${y2} L${side(-1)}`;
};
