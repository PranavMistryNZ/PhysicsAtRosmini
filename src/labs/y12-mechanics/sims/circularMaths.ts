import { fmt } from '../../../simulation/format';
import { clamp, GRAVITY } from './signed';

export const EARTH_GM = 3.986e14;
export const EARTH_RADIUS = 6.371e6;
const TYRE_GRIP = 0.6;
const ORBIT_TOLERANCE = 0.02;

export type Context = 'string' | 'car' | 'sat';
type Range = readonly [number, number];
type Setup = {
  readonly m: Range;
  readonly r: Range;
  readonly v: Range;
  readonly start: { readonly m: number; readonly r: number; readonly v: number };
  readonly by: string;
  /** Scales the on-screen turning rate. */
  readonly spin: number;
  readonly isLogRadius: boolean;
};
export type Quantity = 'm' | 'r' | 'v';
export type Fractions = Readonly<Record<Quantity, number>>;

export const CONTEXTS: Readonly<Record<Context, Setup>> = {
  string: { m: [0.1, 2], r: [0.2, 2], v: [1, 8], start: { m: 0.5, r: 0.8, v: 4 }, by: 'Tension', spin: 1, isLogRadius: false },
  car: { m: [600, 2000], r: [20, 100], v: [5, 30], start: { m: 1100, r: 50, v: 17.3 }, by: 'Friction', spin: 2.5, isLogRadius: false },
  sat: { m: [100, 5000], r: [6.6e6, 4.22e7], v: [2000, 9000], start: { m: 500, r: 6.78e6, v: 7660 }, by: 'Gravity', spin: 700, isLogRadius: true },
};

/** The slider holds a fraction from 0 to 1. Satellite radius runs on a log scale. */
export const valueOf = (context: Context, quantity: Quantity, fraction: number) => {
  const setup = CONTEXTS[context];
  const [low, high] = setup[quantity];

  return quantity === 'r' && setup.isLogRadius ? low * Math.pow(high / low, fraction) : low + fraction * (high - low);
};

export const fractionOf = (context: Context, quantity: Quantity, value: number) => {
  const setup = CONTEXTS[context];
  const [low, high] = setup[quantity];

  return quantity === 'r' && setup.isLogRadius ? Math.log(value / low) / Math.log(high / low) : (value - low) / (high - low);
};

export const startFractions = (context: Context): Fractions => {
  const { start } = CONTEXTS[context];

  return { m: fractionOf(context, 'm', start.m), r: fractionOf(context, 'r', start.r), v: fractionOf(context, 'v', start.v) };
};

export const orbitalSpeedFraction = (fractions: Fractions) => clamp(fractionOf('sat', 'v', Math.sqrt(EARTH_GM / valueOf('sat', 'r', fractions.r))), 0, 1);

export const circularFigures = (mass: number, radius: number, speed: number) => {
  const acceleration = (speed * speed) / radius;

  return { acceleration, force: mass * acceleration, period: (2 * Math.PI * radius) / speed };
};

export const periodText = (seconds: number) => (seconds < 120 ? `${fmt(seconds, 2)} s` : seconds < 7200 ? `${fmt(seconds / 60, 3)} min` : `${fmt(seconds / 3600, 3)} h`);

export const sliderTexts = (context: Context, mass: number, radius: number, speed: number) => {
  if (context === 'string') return { m: `${mass.toFixed(2)} kg`, r: `${radius.toFixed(2)} m`, v: `${speed.toFixed(1)} m s⁻¹` };
  if (context === 'car') return { m: `${Math.round(mass / 10) * 10} kg`, r: `${Math.round(radius)} m`, v: `${speed.toFixed(1)} m s⁻¹ (${Math.round(speed * 3.6)} km h⁻¹)` };

  return { m: `${Math.round(mass / 10) * 10} kg`, r: `${fmt(radius / 1000)} km`, v: `${(speed / 1000).toFixed(2)} km s⁻¹` };
};

/** The note under the readings, and the warning shown on the canvas. */
export const circularNote = (context: Context, mass: number, radius: number, speed: number) => {
  const { acceleration, force } = circularFigures(mass, radius, speed);
  if (context === 'string') return { text: `The string's tension is the centripetal force: ${fmt(force)} N towards the centre. Press RELEASE to cut the string.`, warning: null };
  if (context === 'car') {
    const grip = TYRE_GRIP * mass * GRAVITY;
    if (force > grip) {
      return { text: `Skid risk: this bend needs ${fmt(force)} N towards the centre, but dry tyres can only supply about ${fmt(grip)} N (roughly 0.6 × weight). The rover would slide towards the outside of the bend.`, warning: 'WARNING · NOT ENOUGH FRICTION' };
    }

    return { text: `Sideways friction between the tyres and the road provides ${fmt(force)} N towards the centre. Dry tyres can supply up to about ${fmt(grip)} N, so this speed is safe.`, warning: null };
  }
  const gravity = EARTH_GM / (radius * radius);
  const orbital = Math.sqrt(EARTH_GM / radius);
  if (Math.abs(acceleration - gravity) / gravity < ORBIT_TOLERANCE) {
    return { text: `Gravity at this radius is ${fmt(gravity)} m s⁻², exactly the $\\frac{v^{2}}{r}$ needed, so this is a stable circular orbit. Gravity is weaker this far from Earth's centre.`, warning: null };
  }
  const warning = 'WARNING · ORBIT UNSTABLE';
  if (acceleration > gravity) {
    return { text: `Too fast: $\\frac{v^{2}}{r} = ${fmt(acceleration)}\\,\\mathrm{m\\,s^{-2}}$ but gravity only supplies ${fmt(gravity)} m s⁻² here, so it cannot pull the satellite round this circle and it would drift outwards. Orbital speed at this radius: ${fmt(orbital / 1000)} km s⁻¹.`, warning };
  }

  return { text: `Too slow: gravity (${fmt(gravity)} m s⁻²) is more than the $\\frac{v^{2}}{r}$ needed (${fmt(acceleration)} m s⁻²), so the satellite would fall into a lower path. Orbital speed at this radius: ${fmt(orbital / 1000)} km s⁻¹.`, warning };
};

/** Where the released object is, moving off along the tangent from the angle it left at. */
export const releasedPosition = (centreX: number, centreY: number, radiusPx: number, angle: number, speedPx: number, seconds: number) => ({
  x: centreX + radiusPx * Math.cos(angle) - Math.sin(angle) * speedPx * seconds,
  y: centreY - radiusPx * Math.sin(angle) - Math.cos(angle) * speedPx * seconds,
});

/** Newtons the centripetal arrow is scaled against. */
export const maxForce = (context: Context) => {
  const { m, v, r } = CONTEXTS[context];

  return (m[1] * v[1] * v[1]) / r[0];
};

/** Turning rate on screen, in radians a second. */
export const turnRate = (context: Context, radius: number, speed: number) => clamp((speed / radius) * CONTEXTS[context].spin, 0.25, 4.5);

/** Speed from the period, then acceleration and force. Null until all three entries are positive numbers. */
export const orbitCalculation = (mass: string, radius: string, period: string) => {
  const [m, r, T] = [mass, radius, period].map(parseFloat);
  if (!(m !== undefined && r !== undefined && T !== undefined && m > 0 && r > 0 && T > 0)) return null;
  const speed = (2 * Math.PI * r) / T;
  const acceleration = (speed * speed) / r;

  return { speed, acceleration, force: m * acceleration };
};

/** The change in velocity between two points a short angle apart, and its average rate. */
export const deriveFigures = (angleDegrees: number, speed: number, radius: number) => {
  const angle = (angleDegrees * Math.PI) / 180;
  const seconds = (radius * angle) / speed;
  const change = 2 * speed * Math.sin(angle / 2);

  return { seconds, change, average: change / seconds, exact: (speed * speed) / radius };
};
