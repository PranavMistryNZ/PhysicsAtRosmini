/** A direction in the page: x to the right, y up the page, z out of the page towards the viewer. */
export type Vector3 = readonly [number, number, number];

/** The right hand, palm towards the viewer, as drawn: fingers left, thumb up, force out of the page. */
export const SLAP_DIRECTIONS = {
  /** B (fingers). */
  fingers: [-1, 0, 0],
  /** Movement of positive charge: conventional current I, or velocity v of a positive charge (thumb). */
  thumb: [0, 1, 0],
  /** F (palm). */
  palm: [0, 0, 1],
} as const satisfies Record<string, Vector3>;

export const cross = ([ax, ay, az]: Vector3, [bx, by, bz]: Vector3): Vector3 => [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];

/** How far along the screen diagonal (down and to the left) a unit step out of the page is drawn. */
const OBLIQUE = Math.SQRT1_2;

/** Screen offset (x right, y down) of `direction` drawn `length` long, with out of the page as the down-left diagonal. */
export const screenOffset = ([x, y, z]: Vector3, length: number): readonly [number, number] => [(x - z * OBLIQUE) * length, (-y + z * OBLIQUE) * length];
