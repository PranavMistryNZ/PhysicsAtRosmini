import { clamp } from './canvasKit';

export type Vec = readonly [number, number];

/** `index` is for crown glass, CROWN_GLASS_INDEX for green. */
export type SpectrumColour = { readonly name: string; readonly color: string; readonly index: number };

export const RED: SpectrumColour = { name: 'red', color: '#e0313b', index: 1.51 };
export const VIOLET: SpectrumColour = { name: 'violet', color: '#8a3ffc', index: 1.535 };

export const SPECTRUM: readonly SpectrumColour[] = [
  RED,
  { name: 'orange', color: '#f08a24', index: 1.513 },
  { name: 'yellow', color: '#f4d03f', index: 1.516 },
  { name: 'green', color: '#2db35a', index: 1.52 },
  { name: 'blue', color: '#2d7ff0', index: 1.527 },
  VIOLET,
];

/** Refractive index of the prism for green light, the middle of the spectrum. */
export const CROWN_GLASS_INDEX = 1.52;
export const MIN_INDEX = 1.3;
export const MAX_INDEX = 1.9;

/** Each colour keeps its share of n - 1, so a higher-index glass also spreads the colours more, as real glasses do. */
export const indexFor =(colour: SpectrumColour, greenIndex: number) => 1 + ((colour.index - 1) * (greenIndex - 1)) / (CROWN_GLASS_INDEX - 1);

export const MIN_ANGLE_DEG = 10;
export const MAX_ANGLE_DEG = 70;

/** Equilateral prism of side 1, centred on the origin, y pointing down. */
const HEIGHT = Math.sqrt(3) / 2;
const BASE_Y = HEIGHT / 2;
export const PRISM_VERTICES: readonly [Vec, Vec, Vec] = [
  [-0.5, BASE_Y],
  [0.5, BASE_Y],
  [0, -BASE_Y],
];
const [V1, V2, V3] = PRISM_VERTICES;
export const FACE1_MID: Vec = [(V1[0] + V3[0]) / 2, (V1[1] + V3[1]) / 2];
export const FACE2_MID: Vec = [(V2[0] + V3[0]) / 2, (V2[1] + V3[1]) / 2];
export const FACE1_NORMAL: Vec = [-HEIGHT, -0.5];
export const FACE2_NORMAL: Vec = [HEIGHT, -0.5];
export const FACE1_TANGENT: Vec = (() => {
  const length = Math.hypot(V3[0] - V1[0], V3[1] - V1[1]);

  return [(V3[0] - V1[0]) / length, (V3[1] - V1[1]) / length];
})();
export const BEAM_LENGTH = 0.4;

const dotProduct = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1];

const rotate = ([x, y]: Vec, angle: number): Vec => [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)];

/** Vector form of Snell's law: `normal` points towards the incident side and eta = n1 / n2. Undefined under total internal reflection. */
const refractVector = (direction: Vec, normal: Vec, eta: number): Vec | undefined => {
  const cosine = -dotProduct(direction, normal);
  const discriminant = 1 - eta * eta * (1 - cosine * cosine);
  if (discriminant < 0) return undefined;

  const factor = eta * cosine - Math.sqrt(discriminant);

  return [eta * direction[0] + factor * normal[0], eta * direction[1] + factor * normal[1]];
};

/** Degrees between two unit vectors. */
const angleBetween = (a: Vec, b: Vec) => (Math.acos(clamp(dotProduct(a, b), -1, 1)) * 180) / Math.PI;

/** Angles in degrees, each measured from the normal to the face, as students are taught to measure them. */
export type FaceAngles = {
  /** Inside the glass after the first face. */
  readonly refraction: number;
  /** Inside the glass, arriving at the second face. */
  readonly exitIncidence: number;
  /** Outside the glass after the second face; undefined under total internal reflection. */
  readonly emergence: number | undefined;
};

export type ColourPath = {
  readonly colour: SpectrumColour;
  readonly inside: Vec;
  /** Unit direction of the ray inside the glass. */
  readonly inner: Vec;
  /** Where the ray meets the second face. */
  readonly exit: Vec;
  readonly emerging: Vec | undefined;
  /** Degrees between the incident and emerging rays. */
  readonly deviation: number | undefined;
  readonly angles: FaceAngles;
};

export type Dispersion = { readonly incoming: Vec; readonly start: Vec; readonly paths: readonly ColourPath[] };

export const disperse = (angleDeg: number, greenIndex = CROWN_GLASS_INDEX): Dispersion => {
  const incoming = rotate([-FACE1_NORMAL[0], -FACE1_NORMAL[1]], (-angleDeg * Math.PI) / 180);
  const start: Vec = [FACE1_MID[0] - incoming[0] * BEAM_LENGTH, FACE1_MID[1] - incoming[1] * BEAM_LENGTH];
  const paths = SPECTRUM.flatMap((colour): ColourPath[] => {
    const index = indexFor(colour, greenIndex);
    const inner = refractVector(incoming, FACE1_NORMAL, 1 / index);
    if (!inner) return [];

    const along = dotProduct([FACE2_MID[0] - FACE1_MID[0], FACE2_MID[1] - FACE1_MID[1]], FACE2_NORMAL) / dotProduct(inner, FACE2_NORMAL);
    const exit: Vec = [FACE1_MID[0] + along * inner[0], FACE1_MID[1] + along * inner[1]];
    const emerging = refractVector(inner, [-FACE2_NORMAL[0], -FACE2_NORMAL[1]], index);
    const deviation = emerging ? angleBetween(incoming, emerging) : undefined;
    const angles: FaceAngles = {
      refraction: angleBetween(inner, [-FACE1_NORMAL[0], -FACE1_NORMAL[1]]),
      exitIncidence: angleBetween(inner, FACE2_NORMAL),
      emergence: emerging && angleBetween(emerging, FACE2_NORMAL),
    };

    return [{ colour, inside: FACE1_MID, inner, exit, emerging, deviation, angles }];
  });

  return { incoming, start, paths };
};

export const countTrapped = ({ paths }: Dispersion) => paths.filter(({ deviation }) => deviation === undefined).length;

export const dispersionNote = (trapped: number) => {
  const trappedText = `At this angle the light is totally internally reflected at the second face for ${trapped} colour(s): no light leaves that face. Try a larger angle. `;

  return `${trapped ? trappedText : ''}Each colour has a slightly different refractive index ($n$) in glass, so each colour bends by a different amount (dispersion). Violet has the highest $n$, so it bends the most: **blue bends best**. Deviation is the angle between the incident and emerging rays, and each face bends the light.`;
};

/** Angle of incidence in degrees for a beam start dragged to `offset` from the first face's midpoint, clamped to the slider range. */
export const angleFromOffset = (offset: Vec): number => {
  const degrees = (Math.atan2(-dotProduct(offset, FACE1_TANGENT), dotProduct(offset, FACE1_NORMAL)) * 180) / Math.PI;

  return Math.round(clamp(degrees, MIN_ANGLE_DEG, MAX_ANGLE_DEG));
};
