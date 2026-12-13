import type { Random } from '../../simulation/random';

export type RadiationType = 'a' | 'b' | 'g';

export type SourceChoice = RadiationType | 'x';

export type Absorber = 'none' | 'paper' | 'al' | 'pb';

export const BACKGROUND_PER_MINUTE = 30;

/** What the mystery source can be, one at random. */
export const MYSTERY_MIXES: readonly (readonly RadiationType[])[] = [['a', 'g'], ['b'], ['b', 'g'], ['a', 'b'], ['g']];

/** The fraction of each radiation an absorber stops. */
export const STOPPED: Readonly<Record<Absorber, Readonly<Record<RadiationType, number>>>> = {
  none: { a: 0, b: 0, g: 0 },
  paper: { a: 1, b: 0.02, g: 0 },
  al: { a: 1, b: 0.98, g: 0.05 },
  pb: { a: 1, b: 1, g: 0.75 },
};

const COUNT_RATE: Readonly<Record<RadiationType, number>> = { a: 600, b: 640, g: 420 };

/** The fraction that still reaches the counter with the magnetic field on. */
const REACHES_WITH_FIELD: Readonly<Record<RadiationType, number>> = { a: 0.8, b: 0.03, g: 1 };

export const ABSORBER_NAMES: Readonly<Record<Absorber, string>> = { none: 'No absorber', paper: 'Paper', al: 'Aluminium, 3 mm', pb: 'Lead, 2 cm' };

export const RADIATION_NAMES: Readonly<Record<RadiationType, string>> = { a: 'alpha', b: 'beta', g: 'gamma' };

export type RadiationFacts = {
  /** What the radiation is made of. */
  readonly nature: string;
  readonly charge: string;
  /** Mass in kg. Gamma is a wave, so it has none. */
  readonly massKg: number;
  readonly massText: string;
  /** Ion pairs made per cm of air. */
  readonly ionPairsPerCm: number;
  /** How far it goes in air before it has lost all its energy. */
  readonly rangeCm: number;
  readonly rangeText: string;
  /** Whether a sealed detector case stops it. */
  readonly isStoppedByCase: boolean;
};

export const RADIATION_FACTS: Readonly<Record<RadiationType, RadiationFacts>> = {
  a: { nature: 'A helium nucleus: 2 protons and 2 neutrons, with no electrons', charge: '+2e', massKg: 6.64e-27, massText: '6.64 × 10⁻²⁷ kg', ionPairsPerCm: 10000, rangeCm: 5, rangeText: 'about 5 cm', isStoppedByCase: true },
  b: { nature: 'A fast electron, made in the nucleus when a neutron turns into a proton', charge: '−e', massKg: 9.11e-31, massText: '9.11 × 10⁻³¹ kg', ionPairsPerCm: 100, rangeCm: 100, rangeText: 'about 1 m', isStoppedByCase: false },
  g: { nature: 'A high-energy photon: electromagnetic radiation given out by the nucleus', charge: '0', massKg: 0, massText: '0', ionPairsPerCm: 1, rangeCm: 1000, rangeText: 'many metres', isStoppedByCase: false },
};

export type Point = { readonly x: number; readonly y: number };

/** An ion pair, `cm` along the track from the source. */
export type Ion = Point & { readonly cm: number };

/** Points of `path` are PATH_STEP_CM apart along the track. */
export type Track = { readonly path: readonly Point[]; readonly ions: readonly Ion[] };

/** Starting speed of a track's head on screen, in cm per second. Alpha is drawn slow so that its slowing down can be seen. */
const HEAD_SPEED_CM_PER_S: Readonly<Record<RadiationType, number>> = { a: 6, b: 30, g: 60 };

/**
 * How far the head of a track has got after `seconds`, and the share of its kinetic energy it still has.
 * Each ionisation takes about the same energy, so the energy falls steadily with distance and is gone at the range.
 */
export const headAfter = (type: RadiationType, seconds: number) => {
  const { rangeCm } = RADIATION_FACTS[type];
  const speedShare = Math.max(0, 1 - (HEAD_SPEED_CM_PER_S[type] * seconds) / (2 * rangeCm));
  const energyLeft = speedShare ** 2;

  return { cm: rangeCm * (1 - energyLeft), energyLeft };
};

/** Ions drawn per cm: the real figures differ by factors too big to draw, so only their order is kept. */
const DRAWN_IONS_PER_CM: Readonly<Record<RadiationType, number>> = { a: 24, b: 5, g: 0.4 };
export const PATH_STEP_CM = 0.25;
/** Most a beta particle turns in one step, in radians: it is light, so it is knocked about. */
const BETA_MAX_TURN = 0.3;

/**
 * One track from the origin, in cm, ending at the radiation's range or the far edge of a chamber `chamberCm` long.
 * Alpha is heavy and goes straight, beta wanders, gamma leaves only the odd ion along its line.
 */
export const makeTrack = (type: RadiationType, angle: number, chamberCm: number, random: Random = Math.random): Track => {
  const { rangeCm } = RADIATION_FACTS[type];
  const path: Point[] = [{ x: 0, y: 0 }];
  let tip = path[0] ?? { x: 0, y: 0 };
  let heading = angle;

  for (let travelled = 0; travelled < rangeCm && tip.x < chamberCm; travelled += PATH_STEP_CM) {
    if (type === 'b') heading += (random() - 0.5) * 2 * BETA_MAX_TURN;
    tip = { x: tip.x + Math.cos(heading) * PATH_STEP_CM, y: tip.y + Math.sin(heading) * PATH_STEP_CM };
    path.push(tip);
  }

  const ionsPerStep = DRAWN_IONS_PER_CM[type] * PATH_STEP_CM;
  const ionsAt = (point: Point, step: number) => {
    const count = Math.floor(ionsPerStep) + (random() < ionsPerStep % 1 ? 1 : 0);

    return Array.from({ length: count }, () => ({ ...point, cm: (step + 1) * PATH_STEP_CM }));
  };
  const ions = path.slice(1).flatMap(ionsAt);

  return { path, ions };
};

export type HalfLifeChoice = 'short' | 'long';

/** Half-lives in years. Short is about a month; long is that of americium-241. */
export const DETECTOR_HALF_LIFE_YEARS: Readonly<Record<HalfLifeChoice, number>> = { short: 1 / 12, long: 432 };

/** A new detector with a clean alpha source reads 100 on the dial; the alarm sounds below this. */
export const ALARM_LEVEL = 70;
const GAP_CM = 1;
/** Fraction of the ionisation that full smoke removes. */
const SMOKE_EFFECT = 0.5;
const DIAL_PER_ION_PAIR = 100 / (RADIATION_FACTS.a.ionPairsPerCm * GAP_CM);

export type DetectorSetup = { readonly type: RadiationType; readonly halfLife: HalfLifeChoice; readonly years: number; readonly smoke: number };

export type DetectorReading = { readonly current: number; readonly isAlarm: boolean; readonly isSafe: boolean };

/** Share of the starting activity left after `years`. */
export const sourceActivity = ({ halfLife, years }: DetectorSetup) => 0.5 ** (years / DETECTOR_HALF_LIFE_YEARS[halfLife]);

/** Share of the ions that smoke particles take up before they reach a plate. */
export const capturedShare = ({ smoke }: DetectorSetup) => SMOKE_EFFECT * smoke;

/** The dial reading: ionisation across the gap, less what decay has taken from the source and what smoke removes. */
export const detectorReading = (setup: DetectorSetup): DetectorReading => {
  const { ionPairsPerCm, isStoppedByCase } = RADIATION_FACTS[setup.type];
  const current = ionPairsPerCm * GAP_CM * DIAL_PER_ION_PAIR * sourceActivity(setup) * (1 - capturedShare(setup));

  return { current, isAlarm: current < ALARM_LEVEL, isSafe: isStoppedByCase };
};

export const BADGE_WINDOWS: readonly (readonly [Absorber, string])[] = [
  ['none', 'Open window'],
  ['paper', 'Thin plastic'],
  ['al', 'Aluminium'],
  ['pb', 'Lead'],
];

/** Low enough that a window reached by two radiations is clearly darker than one reached by a single radiation. */
const DARKENING_GAIN = 1.2;

/** How dark one badge window goes, 0 clear to 1 black. Radiation a window stops cannot reach the film. */
export const badgeDarkness = (received: readonly RadiationType[], window: Absorber) =>
  1 - Math.exp(-DARKENING_GAIN * received.reduce((sum, type) => sum + 1 - STOPPED[window][type], 0));

export const typesEmitted =(source: SourceChoice, mystery: readonly RadiationType[]): readonly RadiationType[] => (source === 'x' ? mystery : [source]);

/** The mean count per minute at the counter, background included. */
export const expectedCountPerMinute = (types: readonly RadiationType[], absorber: Absorber, hasField: boolean) =>
  BACKGROUND_PER_MINUTE + types.reduce((sum, type) => sum + COUNT_RATE[type] * (1 - STOPPED[absorber][type]) * (hasField ? REACHES_WITH_FIELD[type] : 1), 0);

export const correctedCount = (count: number) => Math.max(0, count - BACKGROUND_PER_MINUTE);

export type Reading = { readonly label: string; readonly count: number };

/** A new reading replaces an older one with the same label. */
export const recordReading = (readings: readonly Reading[], reading: Reading): readonly Reading[] => [...readings.filter(({ label }) => label !== reading.label), reading];

export const readingLabel = (absorber: Absorber, hasField: boolean) => ABSORBER_NAMES[absorber] + (hasField ? ' + field' : '');

export const revealText = (mystery: readonly RadiationType[]) => `The mystery source emits ${mystery.map((type) => RADIATION_NAMES[type]).join(' and ')}. Did your readings show that?`;
