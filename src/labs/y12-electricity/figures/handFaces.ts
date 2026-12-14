import { HAND_NAILS, HAND_TRIANGLES, HAND_VERTICES } from './handMesh';
import { cross, turnView, type Vector3 } from './slapRule';

/** A triangle of the hand facing the viewer, in view coordinates (x right, y up, z towards the viewer), where the hand's longest side is 1. */
export type HandFace = {
  readonly corners: readonly [Vector3, Vector3, Vector3];
  readonly fill: string;
};

/** Light from the upper left, in front of the screen. */
const LIGHT: Vector3 = [-0.45, 0.6, 0.66];
const SKIN_RGB = [200, 160, 125] as const;
const NAIL_RGB = [250, 248, 244] as const;
const AMBIENT = 0.45;
const NAILS = new Set(HAND_NAILS);

const shade = ([nx, ny, nz]: Vector3, colour: readonly number[]) => {
  const length = Math.hypot(nx, ny, nz);
  const lit = Math.max(0, (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / length);
  const [r, g, b] = colour.map((channel) => Math.round(channel * (AMBIENT + (1 - AMBIENT) * lit)));

  return `rgb(${r} ${g} ${b})`;
};

/** The middle of the palm surface in the mesh frame, read off the mesh: between the wrist and the knuckles, across the palm's width. */
const PALM_CENTRE: Vector3 = [-0.2, 0.113, -0.13];

/** Maps a point of the mesh frame (fingers, palm, thumb) into view coordinates for the hand posed and seen as given. */
const meshToView = (fingers: Vector3, thumb: Vector3, yaw: number, pitch: number) => {
  // palm = thumb x fingers for a right hand.
  const palm = cross(thumb, fingers);

  return ([hx, hy, hz]: Vector3) =>
    turnView([fingers[0] * hx + palm[0] * hy + thumb[0] * hz, fingers[1] * hx + palm[1] * hy + thumb[1] * hz, fingers[2] * hx + palm[2] * hy + thumb[2] * hz], yaw, pitch);
};

/** Where the middle of the palm is drawn, in the same view coordinates as `handFaces`: the start of the force arrow. */
export const palmCentre = (fingers: Vector3, thumb: Vector3, yaw: number, pitch: number) => meshToView(fingers, thumb, yaw, pitch)(PALM_CENTRE);

/**
 * The shaded right hand from a 3D scan, posed by the slap rule (fingers along B, thumb along the movement of positive charge, palm along the force),
 * seen through `turnView`. Only faces towards the viewer, sorted back to front, so drawing them in order hides the far side.
 * `fingers` and `thumb` must be unit vectors at right angles.
 */
export const handFaces = (fingers: Vector3, thumb: Vector3, yaw: number, pitch: number): readonly HandFace[] => {
  const points = HAND_VERTICES.map(meshToView(fingers, thumb, yaw, pitch));

  const faces = HAND_TRIANGLES.flatMap(([first, second, third], triangle) => {
    const [a, b, c] = [points[first]!, points[second]!, points[third]!];
    const normal = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
    if (normal[2] <= 0) return [];

    const colour = NAILS.has(triangle) ? NAIL_RGB : SKIN_RGB;
    return [{ corners: [a, b, c] as const, depth: a[2] + b[2] + c[2], fill: shade(normal, colour) }];
  });

  return faces.toSorted((back, front) => back.depth - front.depth);
};
