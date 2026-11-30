export type Road = 'dry' | 'wet' | 'icy';

/** Deceleration in m s^-2 on each road. */
export const DECELERATION: Readonly<Record<Road, number>> = { dry: 8.0, wet: 5.0, icy: 2.0 };
const KMH_PER_MS = 3.6;

export type Stop = {
  readonly speed: number;
  readonly reaction: number;
  readonly deceleration: number;
  readonly gap: number;
  readonly thinking: number;
  readonly braking: number;
  readonly stopping: number;
  readonly brakingTime: number;
  readonly totalTime: number;
};

/** `kmh` is the slider value; every other number is in SI units. */
export const stopOf = (kmh: number, reaction: number, road: Road, gap: number): Stop => {
  const speed = kmh / KMH_PER_MS;
  const deceleration = DECELERATION[road];
  const thinking = speed * reaction;
  const braking = (speed * speed) / (2 * deceleration);
  const brakingTime = speed / deceleration;

  return { speed, reaction, deceleration, gap, thinking, braking, stopping: thinking + braking, brakingTime, totalTime: reaction + brakingTime };
};

export const distanceAt = (stop: Stop, t: number) => {
  if (t <= stop.reaction) return stop.speed * t;
  const braked = Math.min(t - stop.reaction, stop.brakingTime);

  return stop.thinking + stop.speed * braked - 0.5 * stop.deceleration * braked * braked;
};

export const speedAt = (stop: Stop, t: number) => (t <= stop.reaction ? stop.speed : Math.max(0, stop.speed - stop.deceleration * (t - stop.reaction)));

/** Speed in m s^-1 at the obstacle, 0 when the car stops in time. */
export const hitSpeed = (stop: Stop) => {
  if (stop.gap >= stop.stopping) return 0;
  if (stop.gap <= stop.thinking) return stop.speed;

  return Math.sqrt(Math.max(0, stop.speed * stop.speed - 2 * stop.deceleration * (stop.gap - stop.thinking)));
};

export const toKmh = (metresPerSecond: number) => metresPerSecond * KMH_PER_MS;
