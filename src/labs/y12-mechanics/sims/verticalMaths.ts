/** Air resistance constant in kg m^-1: F_air = K v^2. */
export const AIR_K = 0.02;
export const EGG_MASS = 0.06;
export const HEAVY_MASS = 5;
export const LIGHT_MASS = 0.1;
const STEP = 0.001;
const SAMPLE_EVERY = 10;
const MAX_TIME = 60;
const TOLERANCE = 0.05;

export type Setup = { readonly g: number; readonly height: number; readonly speed: number; readonly mass: number; readonly hasAir: boolean };
export type Sample = { readonly t: number; readonly y: number; readonly v: number; readonly a: number };
export type Flight = {
  readonly pts: readonly Sample[];
  /** Seconds until it lands. */
  readonly T: number;
  readonly top: { readonly t: number; readonly y: number };
  readonly land: number;
  readonly terminalSpeed: number | null;
};

/** Up is positive. Air resistance always opposes the velocity. */
export const accelerationAt = ({ g, mass, hasAir }: Setup, v: number) => -g - (hasAir ? (AIR_K / mass) * v * Math.abs(v) : 0);

export const simulate = (setup: Setup): Flight => {
  const { g, height, speed, mass, hasAir } = setup;
  const terminalSpeed = hasAir ? Math.sqrt((mass * g) / AIR_K) : null;
  const start: Sample = { t: 0, y: height, v: speed, a: accelerationAt(setup, speed) };
  const pts: Sample[] = [start];
  let top = { t: 0, y: height };
  if (height <= 0 && speed <= 0) return { pts, T: 0, top, land: 0, terminalSpeed };
  const acc = (v: number) => accelerationAt(setup, v);
  let t = 0;
  let y = height;
  let v = speed;
  while (t < MAX_TIME) {
    const k1v = acc(v);
    const k2v = acc(v + (k1v * STEP) / 2);
    const k3v = acc(v + (k2v * STEP) / 2);
    const k4v = acc(v + k3v * STEP);
    const k2y = v + (k1v * STEP) / 2;
    const k3y = v + (k2v * STEP) / 2;
    const k4y = v + k3v * STEP;
    const nextV = v + (STEP / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    const nextY = y + (STEP / 6) * (v + 2 * k2y + 2 * k3y + k4y);
    if (nextY <= 0) {
      const fraction = y / (y - nextY);
      t += fraction * STEP;
      v += fraction * (nextV - v);
      y = 0;
      pts.push({ t, y, v, a: acc(v) });
      break;
    }
    t += STEP;
    v = nextV;
    y = nextY;
    if (y > top.y) top = { t, y };
    if (Math.round(t / STEP) % SAMPLE_EVERY === 0) pts.push({ t, y, v, a: acc(v) });
  }

  return { pts, T: t, top, land: v, terminalSpeed };
};

/** Linear interpolation between the stored samples. */
export const sampleAt = (flight: Flight, t: number): Sample => {
  const { pts } = flight;
  const last = pts[pts.length - 1] ?? { t: 0, y: 0, v: 0, a: 0 };
  if (t >= flight.T) return last;
  let low = 0;
  let high = pts.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if ((pts[middle]?.t ?? 0) <= t) low = middle;
    else high = middle;
  }
  const before = pts[low] ?? last;
  const after = pts[high] ?? last;
  const fraction = (t - before.t) / (after.t - before.t || 1);

  return { t, y: before.y + fraction * (after.y - before.y), v: before.v + fraction * (after.v - before.v), a: before.a + fraction * (after.a - before.a) };
};

const num = (value: number, places: number) => (Math.abs(value) < 0.5 * 10 ** -places ? 0 : value).toFixed(places);
const bracketed = (value: number, places: number) => (value < 0 ? `(${num(value, places)})` : num(value, places));

/** TeX for the acceleration working. While falling the air resistance points up, so its sign flips. */
export const airAccelerationTeX = (mass: number, g: number, v: number, a: number) => {
  const isFalling = v < 0;
  const force = isFalling ? '-mg + F_{\\text{air}}' : '-mg - F_{\\text{air}}';

  return `a = \\dfrac{${force}}{m} = -${g.toFixed(1)} ${isFalling ? '+' : '-'} \\dfrac{${AIR_K} \\times ${num(Math.abs(v), 1)}^{2}}{${mass.toFixed(2)}} = \\mathbf{${num(a, 2)}\\,\\mathrm{m\\,s^{-2}}}`;
};

const METRES_PER_SECOND = '\\,\\mathrm{m\\,s^{-1}}';

/** The four live substitutions for constant acceleration (no air resistance). `drop` is the height lost so far. */
export const gravityTeX = (g: number, u: number, t: number, mass: number, drop: number, isHidden: boolean) => {
  const base = 'mg\\Delta h = \\tfrac{1}{2}mv_{f}^{2} - \\tfrac{1}{2}mv_{i}^{2}';

  return {
    a: `a = -g = -${g.toFixed(1)}\\,\\mathrm{m\\,s^{-2}}`,
    v: `v_{f} = v_{i} + at = ${bracketed(u, 1)} + ${bracketed(-g, 1)} \\times ${t.toFixed(2)} = \\mathbf{${num(u - g * t, 2)}${METRES_PER_SECOND}}`,
    d: `d = v_{i}t + \\tfrac{1}{2}at^{2} = ${bracketed(u, 1)} \\times ${t.toFixed(2)} + \\tfrac{1}{2} \\times ${bracketed(-g, 1)} \\times ${t.toFixed(2)}^{2} = \\mathbf{${num(u * t - 0.5 * g * t * t, 2)}\\,\\mathrm{m}}`,
    e: isHidden ? base : `${base}:\\quad ${mass.toFixed(3)} \\times ${g.toFixed(1)} \\times ${bracketed(drop, 2)} = \\mathbf{${num(mass * g * drop, 2)}\\,\\mathrm{J}}`,
  };
};

export type ChallengeKind = 'time' | 'speed' | 'height' | 'energy';

export const CHALLENGES: readonly (readonly [ChallengeKind, string])[] = [
  ['time', 'Time to reach the ground'],
  ['speed', 'Final impact speed'],
  ['height', 'Unknown release height (given the impact speed)'],
  ['energy', 'Kinetic energy just before impact'],
];

export const UNITS: Readonly<Record<ChallengeKind, string>> = { time: 's', speed: 'm s⁻¹', height: 'm', energy: 'J' };

export const WORKINGS: Readonly<Record<ChallengeKind, string>> = {
  time: 't = \\sqrt{\\dfrac{2h}{g}}',
  speed: 'v_{f} = \\sqrt{2gh}',
  height: 'h = \\dfrac{v_{f}^{2}}{2g}',
  energy: 'E_{k} = mgh = \\tfrac{1}{2}mv_{f}^{2}',
};

export const challengeQuestion = (kind: ChallengeKind, g: number, h: number) => {
  switch (kind) {
    case 'time':
      return `An egg is released from rest at ${h} m. How long until impact?`;
    case 'speed':
      return `An egg is dropped from ${h} m. Calculate its impact speed.`;
    case 'height':
      return `The egg strikes the ground at ${Math.sqrt(2 * g * h).toFixed(2)} m s⁻¹. From what height was it released?`;
    case 'energy':
      return `A 0.060 kg egg is dropped from ${h} m. What is its kinetic energy immediately before impact?`;
  }
};

export const challengeAnswer = (kind: ChallengeKind, flight: Flight, g: number, h: number) => {
  switch (kind) {
    case 'time':
      return flight.T;
    case 'speed':
      return Math.abs(flight.land);
    case 'height':
      return h;
    case 'energy':
      return EGG_MASS * g * h;
  }
};

export const isWithinTolerance = (guess: number, correct: number) => Math.abs(guess - correct) / Math.max(Math.abs(correct), 0.00001) <= TOLERANCE;
