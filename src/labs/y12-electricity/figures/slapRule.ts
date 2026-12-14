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

/** Turns a direction about the vertical, then the horizontal, screen axis (radians); the result's z is depth towards the viewer. */
export const turnView = ([x, y, z]: Vector3, yaw: number, pitch: number): Vector3 => {
  const [yawedX, yawedZ] = [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)];

  return [yawedX, y * Math.cos(pitch) - yawedZ * Math.sin(pitch), y * Math.sin(pitch) + yawedZ * Math.cos(pitch)];
};

/** The slap rule seen from above and to the right, so out of the page is drawn down and to the left. */
export const SLAP_VIEW = { yaw: -0.5, pitch: 0.35 } as const;

/** Screen offset (x right, y down) of `direction` drawn `length` long in the slap rule view. */
export const screenOffset = (direction: Vector3, length: number): readonly [number, number] => {
  const [x, y] = turnView(direction, SLAP_VIEW.yaw, SLAP_VIEW.pitch);

  return [x * length, -y * length];
};
