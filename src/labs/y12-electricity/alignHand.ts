import { cross, turnView, type Vector3 } from './figures/slapRule';

/** The six directions an exam diagram uses: x to the right, y up the page, z out of the page. */
export const PAGE_DIRECTIONS = {
  right: [1, 0, 0],
  left: [-1, 0, 0],
  up: [0, 1, 0],
  down: [0, -1, 0],
  out: [0, 0, 1],
  in: [0, 0, -1],
} as const satisfies Record<string, Vector3>;

export type PageDirection = keyof typeof PAGE_DIRECTIONS;

export const DIRECTIONS: readonly PageDirection[] = ['right', 'left', 'up', 'down', 'out', 'in'];

export const DIRECTION_NAMES: Record<PageDirection, string> = {
  right: 'to the right',
  left: 'to the left',
  up: 'up the page',
  down: 'down the page',
  out: 'out of the page',
  in: 'into the page',
};

/** Where the fingers and thumb point: unit vectors at right angles. The palm faces thumb x fingers. */
export type HandPose = { readonly fingers: Vector3; readonly thumb: Vector3 };

/** Fingers go along the field, the thumb along the current. */
export type AlignQuestion = { readonly field: PageDirection; readonly current: PageDirection };

export type View = { readonly yaw: number; readonly pitch: number };

/** How far the hand turns for each pixel of drag. */
export const RADIANS_PER_PX = 0.01;

const dot = (a: Vector3, b: Vector3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a: Vector3, b: Vector3): Vector3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (v: Vector3, factor: number): Vector3 => [v[0] * factor, v[1] * factor, v[2] * factor];
const normalize = (v: Vector3) => scale(v, 1 / Math.hypot(...v));

const isPerpendicular = (a: PageDirection, b: PageDirection) => dot(PAGE_DIRECTIONS[a], PAGE_DIRECTIONS[b]) === 0;

export const nearestDirection = (v: Vector3, among: readonly PageDirection[] = DIRECTIONS) =>
  among.reduce((best, direction) => (dot(v, PAGE_DIRECTIONS[direction]) > dot(v, PAGE_DIRECTIONS[best]) ? direction : best));

/** Turns `v` by `angle` radians about the unit vector `axis`, anticlockwise seen from the tip of `axis`. */
export const rotateAbout = (v: Vector3, axis: Vector3, angle: number): Vector3 => {
  const along = scale(axis, dot(axis, v) * (1 - Math.cos(angle)));

  return add(add(scale(v, Math.cos(angle)), scale(cross(axis, v), Math.sin(angle))), along);
};

export const turnPose = ({ fingers, thumb }: HandPose, axis: Vector3, angle: number): HandPose => {
  const turnedFingers = normalize(rotateAbout(fingers, axis, angle));
  const turnedThumb = rotateAbout(thumb, axis, angle);
  // Many small turns add rounding errors, so the thumb is put back at right angles to the fingers.
  const squaredThumb = normalize(add(turnedThumb, scale(turnedFingers, -dot(turnedFingers, turnedThumb))));

  return { fingers: turnedFingers, thumb: squaredThumb };
};

/** The page direction of a direction in the view: undoes turnView. */
const fromView = (v: Vector3, { yaw, pitch }: View) => turnView(turnView(v, 0, -pitch), -yaw, 0);

/** Turns the hand for a drag of (dx, dy) screen pixels (y down) as if rolling a ball under the pointer. */
export const dragPose = (pose: HandPose, dx: number, dy: number, view: View) => {
  const distance = Math.hypot(dx, dy);
  if (distance === 0) return pose;

  const screenAxis: Vector3 = [dy / distance, dx / distance, 0];
  return turnPose(pose, fromView(screenAxis, view), distance * RADIANS_PER_PX);
};

/** The page directions nearest the fingers and thumb, kept at right angles. */
export const poseDirections = ({ fingers, thumb }: HandPose) => {
  const fingersDirection = nearestDirection(fingers);
  const thumbDirection = nearestDirection(
    thumb,
    DIRECTIONS.filter((direction) => isPerpendicular(direction, fingersDirection)),
  );

  return { fingers: fingersDirection, thumb: thumbDirection };
};

export const poseAlong = (fingers: PageDirection, thumb: PageDirection): HandPose => ({ fingers: PAGE_DIRECTIONS[fingers], thumb: PAGE_DIRECTIONS[thumb] });

/** The nearest pose with the fingers and thumb along page directions. */
export const snapPose = (pose: HandPose) => {
  const { fingers, thumb } = poseDirections(pose);

  return poseAlong(fingers, thumb);
};

/** F = I L x B, so the palm faces current x field. */
export const forceDirection = ({ field, current }: AlignQuestion) => nearestDirection(cross(PAGE_DIRECTIONS[current], PAGE_DIRECTIONS[field]));
