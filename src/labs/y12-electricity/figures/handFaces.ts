import { HAND_NAILS, HAND_PALM_CENTRE, HAND_TONES, HAND_TRIANGLES, HAND_VERTICES } from './handMesh';
import { cross, turnView, type Vector3 } from './slapRule';

/** A triangle of the hand facing the viewer, in view coordinates (x right, y up, z towards the viewer), where the hand's longest side is 1. */
export type HandFace = {
  readonly corners: readonly [Vector3, Vector3, Vector3];
  readonly fill: string;
};

/** A hand mesh in its own frame (x toward the fingertips or knuckles, y out of the palm, z toward the thumb), longest side 1. */
export type HandMesh = {
  readonly vertices: readonly (readonly [number, number, number])[];
  /** Corners as indices into `vertices`, counter-clockwise seen from outside. */
  readonly triangles: readonly (readonly [number, number, number])[];
  /** Indices into `triangles` drawn as fingernails. */
  readonly nails: ReadonlySet<number>;
  /** Per triangle: 1 faces the palm side, -1 the back of the hand, 0 in between. */
  readonly tones: readonly number[];
};

/** The flat right hand of the slap rule, from the teacher's own scan. */
export const SLAP_HAND: HandMesh = { vertices: HAND_VERTICES, triangles: HAND_TRIANGLES, nails: new Set(HAND_NAILS), tones: HAND_TONES };

/** Light from the upper left, in front of the screen. */
const LIGHT: Vector3 = [-0.45, 0.6, 0.66];
const SKIN_RGB = [236, 196, 168] as const;
const NAIL_RGB = [250, 248, 244] as const;
const AMBIENT = 0.45;

// The palm is pinker and the back of the hand darker, so the two sides are easy to tell apart.
const PALM_PINK_RGB = [240, 160, 160] as const;
const PALM_MIX = 0.35;
const BACK_DARKEN = 0.32;

/** Skin colour of a triangle whose tone is 1 on the palm, -1 on the back of the hand and 0 in between (`HAND_TONES`). */
const skin = (tone: number) => {
  if (tone > 0) return SKIN_RGB.map((channel, index) => channel + (PALM_PINK_RGB[index]! - channel) * PALM_MIX * tone);

  return SKIN_RGB.map((channel) => channel * (1 + BACK_DARKEN * tone));
};

const shade = ([nx, ny, nz]: Vector3, colour: readonly number[]) => {
  const length = Math.hypot(nx, ny, nz);
  const lit = Math.max(0, (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / length);
  const [r, g, b] = colour.map((channel) => Math.round(channel * (AMBIENT + (1 - AMBIENT) * lit)));

  return `rgb(${r} ${g} ${b})`;
};

/** Maps a point of the mesh frame (fingers, palm, thumb) into view coordinates for the hand posed and seen as given. */
export const meshToView = (fingers: Vector3, thumb: Vector3, yaw: number, pitch: number) => {
  // palm = thumb x fingers for a right hand.
  const palm = cross(thumb, fingers);

  return ([hx, hy, hz]: Vector3) =>
    turnView([fingers[0] * hx + palm[0] * hy + thumb[0] * hz, fingers[1] * hx + palm[1] * hy + thumb[1] * hz, fingers[2] * hx + palm[2] * hy + thumb[2] * hz], yaw, pitch);
};

/** Where the middle of the palm is drawn, in the same view coordinates as `handFaces`: the start of the force arrow. */
export const palmCentre = (fingers: Vector3, thumb: Vector3, yaw: number, pitch: number) => meshToView(fingers, thumb, yaw, pitch)(HAND_PALM_CENTRE);

/**
 * The shaded right hand `hand`, posed with its x axis along `fingers` and its z axis along `thumb` (for the slap rule: fingers along B,
 * thumb along the movement of positive charge, palm along the force), seen through `turnView`.
 * Only faces towards the viewer, sorted back to front, so drawing them in order hides the far side.
 * `fingers` and `thumb` must be unit vectors at right angles.
 */
export const handFaces = (hand: HandMesh, fingers: Vector3, thumb: Vector3, yaw: number, pitch: number): readonly HandFace[] => {
  const points = hand.vertices.map(meshToView(fingers, thumb, yaw, pitch));

  const faces = hand.triangles.flatMap(([first, second, third], triangle) => {
    const [a, b, c] = [points[first]!, points[second]!, points[third]!];
    const normal = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
    if (normal[2] <= 0) return [];

    const colour = hand.nails.has(triangle) ? NAIL_RGB : skin(hand.tones[triangle]!);
    return [{ corners: [a, b, c] as const, depth: a[2] + b[2] + c[2], fill: shade(normal, colour) }];
  });

  return faces.toSorted((back, front) => back.depth - front.depth);
};
