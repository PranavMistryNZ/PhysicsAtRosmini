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

/** One step of the story: it plays from `at` until the next stage starts, then holds. */
export type Stage = { readonly at: number; readonly label: string; readonly text: string };

export type CloseUp = {
  readonly seconds: number;
  readonly particle: readonly Key[];
  /** Share of the starting kinetic energy left from each particle key on. */
  readonly energy: readonly number[];
  /** The atom that captures the particle once it has stopped. */
  readonly capturedBy?: number;
  readonly freed: readonly FreedElectron[];
  readonly ions: readonly IonMark[];
  readonly stages: readonly Stage[];
};

export const ATOMS: readonly [Spot, Spot] = [
  { x: 0.33, y: 0.6 },
  { x: 0.62, y: 0.6 },
];

const PATH_Y = 0.32;
const ALPHA_STOP: Spot = { x: 0.82, y: PATH_Y };
const CAPTURE_GAP = 0.03;
/** A stage holds just before the next one starts, so its last frame shows nothing of the next. */
const HOLD_BEFORE_SECONDS = 0.001;

export const CLOSE_UPS: Readonly<Record<RadiationType, CloseUp>> = {
  a: {
    seconds: 6,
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
    stages: [
      { at: 0, label: 'Approach', text: 'An alpha particle (charge +2e) flies towards atoms of the air. Each atom is neutral: its electrons balance its nucleus.' },
      {
        at: 1.2,
        label: 'Ionise',
        text: 'The alpha attracts an electron and pulls it out of the atom. The atom is now a positive ion, and with the freed electron it makes an ion pair. The energy needed to free the electron comes from the kinetic energy of the alpha, so the alpha slows down.',
      },
      { at: 2.8, label: 'Ionise again', text: 'Another ionisation, another loss of kinetic energy. The slower the alpha goes, the longer it spends near each atom, so it ionises even more strongly.' },
      { at: 4.4, label: 'Stop', text: 'All its kinetic energy has gone into ionising atoms, so the alpha stops. This is why alpha has a short range.' },
      { at: 4.6, label: 'Capture', text: 'The slow alpha attracts two free electrons and captures them. It is now a neutral helium atom.' },
    ],
  },
  b: {
    seconds: 3.6,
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
    stages: [
      { at: 0, label: 'Approach', text: 'A beta particle (a fast electron, charge −e) flies towards atoms of the air.' },
      {
        at: 0.7,
        label: 'Ionise',
        text: 'The beta repels an electron and pushes it out of the atom, leaving a positive ion: an ion pair. That energy comes from the kinetic energy of the beta, so it slows down, and being light it is knocked off course.',
      },
      { at: 1.6, label: 'Slow down', text: 'Each ionisation takes more of its kinetic energy, so it keeps slowing down.' },
      { at: 2.6, label: 'Capture', text: 'An atom captures the slow beta electron and becomes a negative ion.' },
    ],
  },
  g: {
    seconds: 3.2,
    particle: [
      [0, 0.04, 0.6],
      [1.2, 0.3, 0.6],
    ],
    energy: [1, 0],
    freed: [{ atom: 0, releasedAt: 1.2, releaseAngle: Math.PI, path: [[2.1, 0.66, 0.3], [2.8, 0.98, 0.15]] }],
    ions: [{ atom: 0, at: 1.2, sign: '+' }],
    stages: [
      { at: 0, label: 'Approach', text: 'A gamma photon has no charge, so it does not pull or push on electrons as it passes. It goes by most atoms without any effect.' },
      { at: 1.2, label: 'Absorbed', text: 'Now and then it hits an electron directly. The photon is absorbed and gives all its energy to the electron, which is released fast, leaving a positive ion.' },
      { at: 2.1, label: 'Fast electron', text: 'The fast electron then ionises other atoms, just like a beta particle.' },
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

export const energyAt = ({ particle, energy }: CloseUp, seconds: number) => energy[Math.max(0, particle.findLastIndex(([at]) => at <= seconds))] ?? 1;

/** The times a stage plays between: from its start to just before the next stage, or to the end of the scene. */
export const stageSpan = ({ stages, seconds }: CloseUp, index: number) => {
  const next = stages[index + 1];

  return { from: stages[index]?.at ?? 0, to: next ? next.at - HOLD_BEFORE_SECONDS : seconds };
};
