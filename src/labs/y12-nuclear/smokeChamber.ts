import { poisson, type Random } from '../../simulation/random';
import { RADIATION_FACTS, capturedShare, sourceActivity, type DetectorSetup, type Point, type RadiationType } from './radiation';

/**
 * The gap of a smoke detector, in shares of its width and height: x runs from the + plate (0) to the − plate (1), y from the source (0) down.
 * Radiation from the source ionises the air; the field drives each + ion to the − plate and each electron to the + plate, and that flow is the current.
 * Smoke grains take up a share of the charges before they reach a plate.
 */
export type Shot = { readonly type: RadiationType; readonly to: Point; age: number };

export type Sign = '+' | '−';

export type Charge = {
  readonly sign: Sign;
  x: number;
  y: number;
  /** The smoke grain taking this charge up, by index. */
  grain?: number;
  stuckAt?: number;
};

export type Landing = { readonly sign: Sign; readonly y: number; age: number };

export type Chamber = { seconds: number; shots: Shot[]; charges: Charge[]; landings: Landing[] };

export const SOURCE: Point = { x: 0.5, y: 0 };
export const MAX_GRAINS = 30;
export const SHOT_SECONDS = 0.35;
export const LANDING_SECONDS = 0.3;
const SHOTS_PER_SECOND = 3;
const ALPHA_PAIRS_PER_SHOT = 6;
const SPREAD_RADIANS = 1.2;
/** Alpha stops inside the gap; beta and gamma cross it and leave through the case. */
const TRACK_LENGTH: Readonly<Record<RadiationType, number>> = { a: 0.7, b: 1.6, g: 1.6 };
/** Gap widths per second. Electrons are lighter, so they drift faster than ions. */
const DRIFT_SPEED: Readonly<Record<Sign, number>> = { '+': 0.25, '−': -0.5 };
const CAPTURE_SPEED = 0.6;
/** How long a grain carries the charges it took up before it is drawn without them. */
const STUCK_SECONDS = 2.5;

export const newChamber = (): Chamber => ({ seconds: 0, shots: [], charges: [], landings: [] });

export const grainCount = ({ smoke }: DetectorSetup) => Math.round(smoke * MAX_GRAINS);

/** Where smoke grain `index` has drifted to at `seconds`. */
export const grainAt = (index: number, seconds: number): Point => ({ x: 0.5 + 0.45 * Math.sin(seconds * 0.5 + index * 2.3), y: 0.5 + 0.45 * Math.cos(seconds * 0.3 + index * 1.7) });

/** Share of the way along a track from the source where it leaves the gap, or 1 if it stops inside. */
const shareInside = ({ x, y }: Point) => {
  const dx = x - SOURCE.x;
  const leavesSide = dx === 0 ? Infinity : (dx > 0 ? 1 - SOURCE.x : -SOURCE.x) / dx;

  return Math.min(1, (1 - SOURCE.y) / (y - SOURCE.y), leavesSide);
};

const nearestGrain = (chamber: Chamber, grains: number, place: Point) => {
  const distances = Array.from({ length: grains }, (_, index) => {
    const grain = grainAt(index, chamber.seconds);

    return Math.hypot(grain.x - place.x, grain.y - place.y);
  });

  return distances.indexOf(Math.min(...distances));
};

/** One particle or photon from the source, and the ion pairs it makes in the gap. */
export const fire = (chamber: Chamber, setup: DetectorSetup, random: Random) => {
  const { type } = setup;
  const angle = Math.PI / 2 + (random() - 0.5) * SPREAD_RADIANS;
  const to = { x: SOURCE.x + TRACK_LENGTH[type] * Math.cos(angle), y: SOURCE.y + TRACK_LENGTH[type] * Math.sin(angle) };
  chamber.shots.push({ type, to, age: 0 });

  const meanPairs = (ALPHA_PAIRS_PER_SHOT * RADIATION_FACTS[type].ionPairsPerCm) / RADIATION_FACTS.a.ionPairsPerCm;
  const end = shareInside(to);
  const grains = grainCount(setup);

  for (let pair = poisson(meanPairs, random); pair > 0; pair--) {
    const along = random() * end;
    const place = { x: SOURCE.x + along * (to.x - SOURCE.x), y: SOURCE.y + along * (to.y - SOURCE.y) };

    for (const sign of ['+', '−'] as const) {
      const isTakenUp = grains > 0 && random() < capturedShare(setup);
      chamber.charges.push({ sign, ...place, grain: isTakenUp ? nearestGrain(chamber, grains, place) : undefined });
    }
  }
};

const moveCharge = (charge: Charge, grains: number, seconds: number, dt: number) => {
  if (charge.grain !== undefined && charge.grain >= grains) {
    charge.grain = undefined;
    charge.stuckAt = undefined;
  }

  if (charge.grain === undefined) {
    charge.x += DRIFT_SPEED[charge.sign] * dt;

    return;
  }

  const grain = grainAt(charge.grain, seconds);
  const distance = Math.hypot(grain.x - charge.x, grain.y - charge.y);
  const step = CAPTURE_SPEED * dt;
  if (charge.stuckAt === undefined && distance <= step) charge.stuckAt = seconds;

  const share = charge.stuckAt === undefined ? step / distance : 1;
  charge.x += share * (grain.x - charge.x);
  charge.y += share * (grain.y - charge.y);
};

const isAtPlate = ({ x }: Charge) => x <= 0 || x >= 1;

/** Moves the chamber on by `dt` seconds: new radiation from the source, drifting and captured charges, and charges landing on the plates. */
export const stepChamber = (chamber: Chamber, setup: DetectorSetup, dt: number, random: Random) => {
  chamber.seconds += dt;
  const { seconds } = chamber;
  const grains = grainCount(setup);

  for (let shot = poisson(SHOTS_PER_SECOND * sourceActivity(setup) * dt, random); shot > 0; shot--) fire(chamber, setup, random);
  chamber.charges.forEach((charge) => moveCharge(charge, grains, seconds, dt));

  const landed = chamber.charges.filter(isAtPlate);
  chamber.landings.push(...landed.map(({ sign, y }) => ({ sign, y, age: 0 })));
  chamber.charges = chamber.charges.filter((charge) => !isAtPlate(charge) && seconds - (charge.stuckAt ?? seconds) < STUCK_SECONDS);
  chamber.shots = chamber.shots.filter((shot) => (shot.age += dt) < SHOT_SECONDS);
  chamber.landings = chamber.landings.filter((landing) => (landing.age += dt) < LANDING_SECONDS);
};
