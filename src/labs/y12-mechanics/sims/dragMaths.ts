import { GRAVITY } from './signed';

const STEP = 0.002;
const MAX_STEPS = 200000;
const POINT_EVERY = 10;
const MIN_ANGLE = 5;
const MAX_ANGLE = 85;

export type DragFlight = {
  readonly points: readonly (readonly [number, number])[];
  readonly range: number;
  readonly maxHeight: number;
  readonly timeUp: number;
  readonly timeDown: number;
  readonly landingSpeed: number;
};

/** Steps `a = g - (k/m) v v` forward in time; `kOverMass` of 0 is the NCEA case. */
export const runDrag = (speed: number, angleDegrees: number, kOverMass: number): DragFlight => {
  let x = 0;
  let y = 0;
  let vx = speed * Math.cos((angleDegrees * Math.PI) / 180);
  let vy = speed * Math.sin((angleDegrees * Math.PI) / 180);
  let t = 0;
  let top = 0;
  let timeTop = 0;
  const points: [number, number][] = [[0, 0]];

  for (let i = 0; i < MAX_STEPS; i++) {
    const v = Math.hypot(vx, vy);
    const ax = -kOverMass * v * vx;
    const ay = -GRAVITY - kOverMass * v * vy;
    const nextX = x + vx * STEP + 0.5 * ax * STEP * STEP;
    const nextY = y + vy * STEP + 0.5 * ay * STEP * STEP;
    vx += ax * STEP;
    vy += ay * STEP;
    t += STEP;
    if (nextY > top) {
      top = nextY;
      timeTop = t;
    }
    if (nextY < 0 && t > 0.01) {
      const fraction = y / (y - nextY);
      x += fraction * (nextX - x);
      t -= STEP * (1 - fraction);
      points.push([x, 0]);
      break;
    }
    x = nextX;
    y = nextY;
    if (i % POINT_EVERY === 0) points.push([x, y]);
  }

  return { points, range: x, maxHeight: top, timeUp: timeTop, timeDown: t - timeTop, landingSpeed: Math.hypot(vx, vy) };
};

export const bestAngle = (speed: number, kOverMass: number) => {
  let best = 45;
  let bestRange = 0;
  for (let angle = MIN_ANGLE; angle <= MAX_ANGLE; angle++) {
    const { range } = runDrag(speed, angle, kOverMass);
    if (range > bestRange) {
      bestRange = range;
      best = angle;
    }
  }

  return best;
};
