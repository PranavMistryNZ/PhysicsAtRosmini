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

export const ON_TARGET_PERCENT = 5;

export const predictionError = (guess: number, range: number) => (Math.abs(guess - range) / range) * 100;
