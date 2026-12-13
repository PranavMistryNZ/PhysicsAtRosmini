import type { RadiationType } from './radiation';

/** A place, as shares of the canvas width and height. */
export type Spot = { readonly x: number; readonly y: number };

/** Where something is at a moment of the scene. */
export type Key = readonly [seconds: number, x: number, y: number];

/** What a freed electron ends up orbiting: an atom by index, or the radiation particle once it has stopped. */
export type Captor = number | 'particle';

export type FreedElectron = {
  readonly atom: number;
  readonly releasedAt: number;
  /** Where on its orbit the electron leaves the atom, in radians from the right, clockwise on screen. */
  readonly releaseAngle: number;
  readonly path: readonly Key[];
  readonly capturedBy?: Captor;
};

export type IonMark = { readonly atom: number; readonly at: number; readonly sign: '+' | '−' };

export type CloseUp = {
  readonly seconds: number;
  readonly particle: readonly Key[];
  /** Share of the starting kinetic energy left from each particle key on. */
  readonly energy: readonly number[];
  /** The atom that captures the particle once it has stopped. */
  readonly capturedBy?: number;
  readonly freed: readonly FreedElectron[];
  readonly ions: readonly IonMark[];
  /** What is happening, from each time on. */
  readonly steps: readonly (readonly [number, string])[];
};

export const ATOMS: readonly [Spot, Spot] = [
  { x: 0.33, y: 0.6 },
  { x: 0.62, y: 0.6 },
];

const PATH_Y = 0.32;
const ALPHA_STOP: Spot = { x: 0.82, y: PATH_Y };
const CAPTURE_GAP = 0.03;

export const CLOSE_UPS: Readonly<Record<RadiationType, CloseUp>> = {
  a: {
    seconds: 7.5,
    particle: [
      [0, 0.04, PATH_Y],
      [1.2, 0.33, PATH_Y],
      [2.8, 0.62, PATH_Y],
      [4.4, ALPHA_STOP.x, ALPHA_STOP.y],
    ],
    energy: [1, 0.6, 0.25, 0],
    freed: [
      { atom: 0, releasedAt: 1.2, releaseAngle: -Math.PI / 2, path: [[2.2, 0.36, 0.46], [4.6, 0.36, 0.46], [5.8, ALPHA_STOP.x - CAPTURE_GAP, PATH_Y]], capturedBy: 'particle' },
      { atom: 1, releasedAt: 2.8, releaseAngle: -Math.PI / 2, path: [[3.7, 0.65, 0.46], [4.6, 0.65, 0.46], [5.8, ALPHA_STOP.x + CAPTURE_GAP, PATH_Y]], capturedBy: 'particle' },
    ],
    ions: [
      { atom: 0, at: 1.2, sign: '+' },
      { atom: 1, at: 2.8, sign: '+' },
    ],
    steps: [
      [0, 'An alpha particle (charge +2e) flies past atoms of the air. Each atom is neutral: its electrons balance its nucleus.'],
      [1.2, 'The alpha attracts an electron and pulls it out of the atom. The atom is now a positive ion, and with the freed electron it makes an ion pair. The energy needed to free the electron comes from the kinetic energy of the alpha, so the alpha slows down.'],
      [2.8, 'Another ionisation, another loss of kinetic energy. The slower the alpha goes, the longer it spends near each atom, so it ionises even more strongly.'],
      [4.4, 'All its kinetic energy has gone into ionising atoms, so the alpha stops. This is why alpha has a short range.'],
      [4.6, 'The slow alpha attracts two free electrons and captures them. It is now a neutral helium atom.'],
    ],
  },
  b: {
    seconds: 5,
    particle: [
      [0, 0.04, PATH_Y],
      [0.7, 0.33, PATH_Y],
      [1.6, 0.52, 0.4],
      [2.6, 0.62, 0.45],
    ],
    energy: [1, 0.7, 0.2, 0],
    capturedBy: 1,
    freed: [{ atom: 0, releasedAt: 0.7, releaseAngle: Math.PI / 2, path: [[1.6, 0.27, 0.9]] }],
    ions: [
      { atom: 0, at: 0.7, sign: '+' },
      { atom: 1, at: 2.6, sign: '−' },
    ],
    steps: [
      [0, 'A beta particle (a fast electron, charge −e) flies past atoms of the air.'],
      [0.7, 'The beta repels an electron and pushes it out of the atom, leaving a positive ion: an ion pair. That energy comes from the kinetic energy of the beta, so it slows down, and being light it is knocked off course.'],
      [1.6, 'Each ionisation takes more of its kinetic energy, so it keeps slowing down.'],
      [2.6, 'An atom captures the slow beta electron and becomes a negative ion.'],
    ],
  },
  g: {
    seconds: 4,
    particle: [
      [0, 0.04, 0.6],
      [1.2, 0.3, 0.6],
    ],
    energy: [1, 0],
    freed: [{ atom: 0, releasedAt: 1.2, releaseAngle: Math.PI, path: [[2.1, 0.66, 0.3], [2.8, 0.98, 0.15]] }],
    ions: [{ atom: 0, at: 1.2, sign: '+' }],
    steps: [
      [0, 'A gamma photon has no charge, so it does not pull or push on electrons as it passes. It goes by most atoms without any effect.'],
      [1.2, 'Now and then it hits an electron directly. The photon is absorbed and gives all its energy to the electron, which is released fast, leaving a positive ion.'],
      [2.1, 'The fast electron then ionises other atoms, just like a beta particle.'],
    ],
  },
};

/** Where a path is at `seconds`, moving in straight lines between keys; undefined before it starts, the last place after it ends. */
export const placeAt = (keys: readonly Key[], seconds: number): Spot | undefined => {
  const nextIndex = keys.findIndex(([at]) => at > seconds);
  const last = keys.at(-1);
  if (nextIndex === 0 || !last) return undefined;
  if (nextIndex === -1) return { x: last[1], y: last[2] };

  const [startAt, startX, startY] = keys[nextIndex - 1] ?? last;
  const [endAt, endX, endY] = keys[nextIndex] ?? last;
  const share = (seconds - startAt) / (endAt - startAt);

  return { x: startX + share * (endX - startX), y: startY + share * (endY - startY) };
};

/** The latest entry whose time has come, or the first one before any has. */
const latest = <T>(times: readonly number[], values: readonly T[], seconds: number): T | undefined => {
  const index = times.findLastIndex((at) => at <= seconds);

  return values[Math.max(0, index)];
};

export const energyAt = ({ particle, energy }: CloseUp, seconds: number) =>
  latest(
    particle.map(([at]) => at),
    energy,
    seconds,
  ) ?? 1;

export const stepAt = ({ steps }: CloseUp, seconds: number) =>
  latest(
    steps.map(([at]) => at),
    steps.map(([, text]) => text),
    seconds,
  ) ?? '';
