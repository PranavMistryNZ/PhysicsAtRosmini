export type SineSpan = { readonly left: number; readonly right: number; readonly wavelength: number; readonly mid: number; readonly amplitude: number };

const POINT_STEP_PX = 4;

/** Points of a sine wave that starts at the rest line and rises, for an SVG polyline. */
export const sinePoints = ({ left, right, wavelength, mid, amplitude }: SineSpan) => {
  const points: string[] = [];
  for (let x = left; x <= right; x += POINT_STEP_PX) points.push(`${x},${mid - amplitude * Math.sin(((x - left) / wavelength) * 2 * Math.PI)}`);

  return points.join(' ');
};

export type Hyperbola = {
  /** Path difference in wavelengths: whole for an antinodal line, half-odd for a nodal line. */
  readonly order: number;
  readonly side: 1 | -1;
  readonly wavelength: number;
  readonly separation: number;
  readonly centreX: number;
  readonly sourceY: number;
  readonly topY: number;
};

/** x of the line where the path difference is order * wavelength, at height y. */
export const hyperbolaX = ({ order, side, wavelength, separation, centreX, sourceY }: Hyperbola, y: number) => {
  const a = (order * wavelength) / 2;
  const b = Math.sqrt((separation / 2) ** 2 - a ** 2);

  return centreX + side * a * Math.sqrt(1 + ((sourceY - y) / b) ** 2);
};

const PATH_STEPS = 60;

export const hyperbolaPath = (line: Hyperbola) => {
  const commands: string[] = [];
  for (let step = 0; step <= PATH_STEPS; step++) {
    const y = line.sourceY - (step / PATH_STEPS) * (line.sourceY - line.topY);
    commands.push(`${step ? 'L' : 'M'} ${hyperbolaX(line, y)} ${y}`);
  }

  return commands.join(' ');
};
