import { GRAVITY } from './signed';

export type Launch = {
  readonly angle: number;
  readonly speed: number;
  readonly height: number;
  readonly vx: number;
  readonly vy: number;
  /** Time of flight. */
  readonly flight: number;
  readonly range: number;
  /** Time to the apex, 0 when the launch is not upwards. */
  readonly apexTime: number;
  readonly maxHeight: number;
  readonly landingSpeed: number;
};

export const launchOf = (angleDegrees: number, speed: number, height: number): Launch => {
  const angle = (angleDegrees * Math.PI) / 180;
  const vx = speed * Math.cos(angle);
  const vy = speed * Math.sin(angle);
  const flight = (vy + Math.sqrt(vy * vy + 2 * GRAVITY * height)) / GRAVITY;
  const apexTime = vy > 0 ? vy / GRAVITY : 0;

  return {
    angle,
    speed,
    height,
    vx,
    vy,
    flight,
    range: vx * flight,
    apexTime,
    maxHeight: height + (vy > 0 ? (vy * vy) / (2 * GRAVITY) : 0),
    landingSpeed: Math.hypot(vx, vy - GRAVITY * flight),
  };
};

export const xAt = (launch: Launch, t: number) => launch.vx * t;
export const yAt = (launch: Launch, t: number) => launch.height + launch.vy * t - 0.5 * GRAVITY * t * t;
export const vyAt = (launch: Launch, t: number) => launch.vy - GRAVITY * t;

/** Launch, three ascent markers, apex, three descent markers and landing. A launch with no apex spreads nine markers over the flight. */
export const markerTimes = (launch: Launch) => {
  const { apexTime, flight } = launch;
  if (apexTime > 0.000001 && flight - apexTime > 0.000001) {
    return [...Array.from({ length: 5 }, (_, i) => (apexTime * i) / 4), ...Array.from({ length: 4 }, (_, i) => apexTime + ((flight - apexTime) * (i + 1)) / 4)];
  }

  return Array.from({ length: 9 }, (_, i) => (flight * i) / 8);
};

/** Half the height of the band, in metres, around the target mark that counts as a hit. */
export const TARGET_TOLERANCE = 0.2;

export type TargetCall = {
  /** Time at which the ball is at the target's horizontal distance: t = x / vx. */
  readonly time: number;
  /** Ball height above the ground at that time. */
  readonly height: number;
  /** `short` when the ball lands before reaching the target. */
  readonly kind: 'over' | 'under' | 'hit' | 'short';
};

export const targetCall = (launch: Launch, distance: number, targetHeight: number): TargetCall => {
  const time = distance / launch.vx;
  const height = yAt(launch, time);
  const miss = height - targetHeight;
  if (time > launch.flight) return { time, height, kind: 'short' };
  if (Math.abs(miss) <= TARGET_TOLERANCE) return { time, height, kind: 'hit' };

  return { time, height, kind: miss > 0 ? 'over' : 'under' };
};

export const ON_TARGET_PERCENT = 5;

export const predictionError = (guess: number, range: number) => (Math.abs(guess - range) / range) * 100;
