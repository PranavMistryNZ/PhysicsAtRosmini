import type { Point } from '../../../simulation/drawing';
import { distanceToLine, isMirror, isOnOutSide, marks, objectTip, snap, type DiagramCase, type Optic, type Ray } from './rayDrawing';

/** What a ruler can lock onto: a line through a marked point, or a direction such as parallel to the principal axis. */
export type Lock = { readonly kind: 'point'; readonly point: Point; readonly label: string } | { readonly kind: 'direction'; readonly direction: Point; readonly label: string };

/** A line being drawn: from `from` through `to`, and what the ruler locked onto. */
export type Aim = { readonly from: Point; readonly to: Point; readonly lock: Lock | undefined };

type Ruler = { readonly direction: Point; readonly lock: Lock | undefined };

const PARALLEL: Lock = { kind: 'direction', direction: [1, 0], label: 'parallel' };

/** A drag shorter than this, in squares, has no direction yet. */
const MIN_LENGTH = 0.25;

const minus = ([x1, y1]: Point, [x2, y2]: Point): Point => [x1 - x2, y1 - y2];
const plus = ([x1, y1]: Point, [x2, y2]: Point, times = 1): Point => [x1 + x2 * times, y1 + y2 * times];
const dot = ([x1, y1]: Point, [x2, y2]: Point) => x1 * x2 + y1 * y2;
const length = ([x, y]: Point) => Math.hypot(x, y);
const unit = (vector: Point): Point => plus([0, 0], vector, 1 / length(vector));
const snapPoint = ([x, y]: Point): Point => [snap(x), snap(y)];

/** F, C and 2F on the axis, the pole or optical centre, and parallel to the axis. A plane mirror has only parallel. */
const opticLocks = (optic: Optic): readonly Lock[] => {
  const points = marks(optic).map(({ x, label }): Lock => ({ kind: 'point', point: [x, 0], label }));
  if (points.length === 0) return [PARALLEL];

  const centre: Lock = { kind: 'point', point: [0, 0], label: isMirror(optic) ? 'pole' : 'optical centre' };
  return [...points, centre, PARALLEL];
};

/** How far, in squares, the ruler from `pivot` towards `pointer` is from lining up with `lock`. */
const missOf = (lock: Lock, pivot: Point, pointer: Point) => {
  if (lock.kind === 'point') return distanceToLine(lock.point, pivot, pointer);

  return distanceToLine(pointer, pivot, plus(pivot, lock.direction));
};

/**
 * A ruler pivoting on `pivot` and turned towards `pointer`. Within `reach` squares of lining up with a lock it snaps onto
 * the nearest one, so a ray aimed near F goes exactly through F.
 */
const aimRuler = (pivot: Point, pointer: Point, locks: readonly Lock[], reach: number): Ruler | undefined => {
  const offset = minus(pointer, pivot);
  if (length(offset) < MIN_LENGTH) return undefined;

  const usable = locks.filter((lock) => lock.kind === 'direction' || length(minus(lock.point, pivot)) >= MIN_LENGTH);
  const close = usable.map((lock) => ({ lock, miss: missOf(lock, pivot, pointer) })).filter(({ miss }) => miss < reach);
  const nearest = close.toSorted((first, second) => first.miss - second.miss)[0];
  if (nearest === undefined) return { direction: unit(offset), lock: undefined };

  const { lock } = nearest;
  const lockDirection = unit(lock.kind === 'point' ? minus(lock.point, pivot) : lock.direction);
  // The ruler keeps pointing the way the pointer went, even past the point it locked onto.
  const way = dot(lockDirection, offset) < 0 ? -1 : 1;

  return { direction: plus([0, 0], lockDirection, way), lock };
};

/** The incoming ray: a ruler on the object's tip, turned towards `pointer`, meets the mirror or lens line at the hit point. */
export const aimIncoming = (diagram: DiagramCase, pointer: Point, reach: number): Aim | undefined => {
  const tip = objectTip(diagram);
  const ruler = aimRuler(tip, pointer, opticLocks(diagram.optic), reach);
  if (ruler === undefined) return undefined;

  const [dx, dy] = ruler.direction;
  if (dx === 0) return undefined;

  const heightAtLine = tip[1] - (tip[0] * dy) / dx;
  const hit: Point = [0, ruler.lock ? heightAtLine : snap(heightAtLine)];
  return { from: tip, to: hit, lock: ruler.lock };
};

/**
 * The outgoing ray from `hit`, always on the side the light leaves, whichever way the ruler is turned. Unlocked, it
 * follows the pointer exactly: a grid point near the hit would only allow coarse angles.
 */
export const aimOutgoing = (diagram: DiagramCase, hit: Point, pointer: Point, reach: number): Aim | undefined => {
  // A lock on the mirror or lens line would lay the ruler along it.
  const locks = opticLocks(diagram.optic).filter((lock) => lock.kind === 'direction' || lock.point[0] !== 0);
  const ruler = aimRuler(hit, pointer, locks, reach);
  if (ruler === undefined) return undefined;

  const ahead = plus(hit, ruler.direction);
  const through = isOnOutSide(diagram.optic, ahead) ? ahead : minus(plus(hit, hit), ahead);
  if (!isOnOutSide(diagram.optic, through)) return undefined;

  return { from: hit, to: through, lock: ruler.lock };
};

/** Where a dashed line starts: a ray's hit point or a marked point within `reach`, else the nearest grid point. */
export const dashStart = (diagram: DiagramCase, rays: readonly Ray[], pointer: Point, reach: number): Point => {
  const anchors = [...rays.map(({ hit }) => hit), ...marks(diagram.optic).map(({ x }): Point => [x, 0])];
  const nearest = anchors.toSorted((first, second) => length(minus(first, pointer)) - length(minus(second, pointer)))[0];
  if (nearest !== undefined && length(minus(nearest, pointer)) < reach) return nearest;

  return snapPoint(pointer);
};

/** A dashed line from `start`, which locks onto the line of a ray passing through `start` so it extends that ray exactly. */
export const aimDash = (diagram: DiagramCase, rays: readonly Ray[], start: Point, pointer: Point, reach: number): Aim | undefined => {
  const tip = objectTip(diagram);
  const rayLocks = rays.flatMap((ray, index): Lock[] => {
    if (distanceToLine(start, ray.hit, ray.through) >= reach) return [];

    const label = `along ray ${index + 1}`;
    return [
      { kind: 'direction', direction: minus(ray.through, ray.hit), label },
      { kind: 'direction', direction: minus(ray.hit, tip), label },
    ];
  });
  const ruler = aimRuler(start, pointer, [...rayLocks, ...opticLocks(diagram.optic)], reach);
  if (ruler === undefined) return undefined;

  const end = ruler.lock ? plus(start, ruler.direction, dot(minus(pointer, start), ruler.direction)) : snapPoint(pointer);
  if (length(minus(end, start)) < MIN_LENGTH) return undefined;

  return { from: start, to: end, lock: ruler.lock };
};
