import { fixed } from '../../../simulation/format';
import { TAU, withCommas } from './mechCommon';

export const GRAV = 6.67e-11;
export const BODIES = {
  earth: { name: 'Earth', M: 5.97e24, R: 6.37e6, rotation: 86164, color: '#4a8fd4' },
  mars: { name: 'Mars', M: 6.42e23, R: 3.39e6, rotation: 88643, color: '#c8643c' },
  moon: { name: 'Moon', M: 7.35e22, R: 1.737e6, rotation: 2.36e6, color: '#9a9a9a' },
  jupiter: { name: 'Jupiter', M: 1.898e27, R: 6.99e7, rotation: 35730, color: '#c9a27a' },
} as const;
export type BodyId = keyof typeof BODIES;

export const MIN_HEIGHT = 1e5;
export const MAX_HEIGHT = 4e8;
export const ISS_HEIGHT = 4e5;
export const DEFAULT_SLIDER = 0.18;
const LOG_MIN = Math.log10(MIN_HEIGHT);
const LOG_MAX = Math.log10(MAX_HEIGHT);
const MAX_POINTS = 40;
const SHORT_PERIOD = 7200;
const MEDIUM_PERIOD = 172800;
const KILOMETRE = 1e3;
const MEGAMETRE = 1e6;

/** The slider is logarithmic: 0 to 1 covers the minimum to the maximum height. */
export const heightOf = (slider: number) => Math.pow(10, LOG_MIN + slider * (LOG_MAX - LOG_MIN));
export const sliderOf = (height: number) => (Math.log10(height) - LOG_MIN) / (LOG_MAX - LOG_MIN);

export const formatDistance = (metres: number) => (metres >= MEGAMETRE ? `${withCommas(fixed(metres / KILOMETRE, 0))} km` : `${fixed(metres / KILOMETRE, 0)} km`);
export const formatPeriod = (seconds: number) => (seconds < SHORT_PERIOD ? `${fixed(seconds / 60, 0)} min` : seconds < MEDIUM_PERIOD ? `${fixed(seconds / 3600, 1)} h` : `${fixed(seconds / 86400, 1)} days`);

export const orbitOf = (body: BodyId, slider: number) => {
  const b = BODIES[body];
  const r = b.R + heightOf(slider);
  const v = Math.sqrt((GRAV * b.M) / r);

  return { body: b, r, v, T: (TAU * r) / v, g: (GRAV * b.M) / (r * r) };
};

export type OrbitPoint = { readonly x: number; readonly y: number; readonly color: string };

export const pointOf = (body: BodyId, slider: number): OrbitPoint => {
  const k = orbitOf(body, slider);

  return { x: k.r ** 3, y: k.T ** 2, color: k.body.color };
};

export const addPoint = (points: readonly OrbitPoint[], point: OrbitPoint) => [...points, point].slice(-MAX_POINTS);

/** Height above the surface for a satellite whose period is one rotation of the planet. */
export const geostationaryHeight = (body: BodyId) => {
  const b = BODIES[body];
  const r = Math.cbrt((GRAV * b.M * b.rotation * b.rotation) / (4 * Math.PI * Math.PI));

  return Math.max(MIN_HEIGHT, r - b.R);
};
