import { gauss, poisson, type Random } from '../../simulation/random';
import { SPREAD_DEGREES, onScreen, type Layout, type Point } from './apparatusLayout';
import type { Fault } from './rutherfordParts';

/** One alpha particle in canvas pixels. y grows downwards, so a deflection upwards turns the heading anticlockwise on screen. */
export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Distance flown so far. */
  travelled: number;
  /** Distance after which the particle is stopped, which is short in air. */
  range: number;
  /** True once the particle has passed the foil, so it is no longer scattered. Stray radiation starts like this. */
  pastFoil: boolean;
};

export type Fate = { readonly kind: 'flying' } | { readonly kind: 'lost' } | { readonly kind: 'hit'; readonly offset: number };

/** Particles per second. Scaled up so that rare large deflections reach the screen within about a minute. */
const BEAM_RATE = 250;
const STRAY_RATE = 80;
const SPEED = 500;
/** Share of the way from the lead block to the foil that an alpha particle gets in air. */
const AIR_RANGE_FRACTION = 0.06;

/** Share of particles that pass near enough to a gold nucleus to be deflected by more than a few degrees. */
const TAIL_SHARE = 0.1;
const TAIL_MIN_DEGREES = 5;
const TAIL_MIN_COT = 1 / Math.tan((TAIL_MIN_DEGREES * Math.PI) / 360);
const CORE_SPREAD_DEGREES = 1.5;
/** Many small deflections in a thick foil add up to a wide spread, but never turn a particle back. */
const THICK_FOIL_SPREAD_DEGREES = 20;

const FLYING: Fate = { kind: 'flying' };
const LOST: Fate = { kind: 'lost' };

const launch = (origin: Point, headingDegrees: number, range: number, pastFoil: boolean): Particle => {
  const heading = (headingDegrees * Math.PI) / 180;

  return { ...origin, vx: SPEED * Math.cos(heading), vy: -SPEED * Math.sin(heading), travelled: 0, range, pastFoil };
};

/**
 * A signed deflection in degrees, up positive. Most particles pass close to a nucleus only rarely, so they go almost straight through.
 * The rest follow a 1/sin^2 tail, gentler than Rutherford's 1/sin^4, so that large angles and back-scattering are seen within a minute.
 */
export const sampleDeflection = (fault: Fault, random: Random): number => {
  if (fault === 'thick-foil') return THICK_FOIL_SPREAD_DEGREES * gauss(random);
  if (random() >= TAIL_SHARE) return CORE_SPREAD_DEGREES * gauss(random);

  // Inverse of the tail's cumulative share, which runs from TAIL_MIN_DEGREES to 180.
  const halfAngle = Math.atan(1 / ((1 - random()) * TAIL_MIN_COT));
  const sign = random() < 0.5 ? -1 : 1;

  return (sign * 360 * halfAngle) / Math.PI;
};

/** The particles given out in `dt` seconds: the beam from the lead block, plus stray radiation in all directions when the shield is off. */
export const emitParticles = ({ block, source, pivot }: Layout, fault: Fault, dt: number, random: Random): Particle[] => {
  const exit = { x: block.x + block.w, y: pivot.y };
  const range = fault === 'air' ? AIR_RANGE_FRACTION * (pivot.x - exit.x) : Infinity;
  const spread = fault === 'no-collimator' ? SPREAD_DEGREES : 0;
  const beam = Array.from({ length: poisson(BEAM_RATE * dt, random) }, () => launch(exit, spread * (2 * random() - 1), range, false));

  if (fault !== 'no-shield') return beam;

  const centre = { x: source.x + source.w / 2, y: source.y + source.h / 2 };
  const stray = Array.from({ length: poisson(STRAY_RATE * dt, random) }, () => launch(centre, (2 * random() - 1) * 180, range, true));

  return [...beam, ...stray];
};

const cross = (ax: number, ay: number, bx: number, by: number) => ax * by - ay * bx;

/** Where the path from `start` to `end` meets the ZnS screen, as -1 to 1 across it. */
const screenHit = (start: Point, end: Point, layout: Layout): Fate => {
  const [from, to] = [onScreen(layout, -1), onScreen(layout, 1)];
  const [pathX, pathY, screenX, screenY] = [end.x - start.x, end.y - start.y, to.x - from.x, to.y - from.y];
  const [gapX, gapY] = [from.x - start.x, from.y - start.y];
  const denominator = cross(pathX, pathY, screenX, screenY);
  if (denominator === 0) return FLYING;

  const alongPath = cross(gapX, gapY, screenX, screenY) / denominator;
  const alongScreen = cross(gapX, gapY, pathX, pathY) / denominator;
  const isHit = alongPath >= 0 && alongPath <= 1 && alongScreen >= 0 && alongScreen <= 1;

  return isHit ? { kind: 'hit', offset: 2 * alongScreen - 1 } : FLYING;
};

/** Turns a particle that has just gone past the foil plane onto its own heading. Returns where it crossed. */
const scatterAtFoil = (particle: Particle, from: Point, { pivot, foil }: Layout, fault: Fault, random: Random): Point => {
  const fraction = (pivot.x - from.x) / (particle.x - from.x);
  const crossing = { x: pivot.x, y: from.y + fraction * (particle.y - from.y) };
  particle.pastFoil = true;

  if (Math.abs(crossing.y - pivot.y) > foil.h / 2) return from;

  const remaining = Math.hypot(particle.x - crossing.x, particle.y - crossing.y);
  const heading = Math.atan2(-particle.vy, particle.vx) + (sampleDeflection(fault, random) * Math.PI) / 180;
  [particle.vx, particle.vy] = [SPEED * Math.cos(heading), -SPEED * Math.sin(heading)];
  [particle.x, particle.y] = [crossing.x + remaining * Math.cos(heading), crossing.y - remaining * Math.sin(heading)];

  return crossing;
};

/** Moves a particle on by `dt` seconds, in place. It is scattered when it reaches the foil, and counted only if it meets the screen. */
export const stepParticle = (particle: Particle, layout: Layout, fault: Fault, dt: number, random: Random): Fate => {
  const { vessel } = layout;
  const from = { x: particle.x, y: particle.y };

  particle.x += particle.vx * dt;
  particle.y += particle.vy * dt;
  particle.travelled += SPEED * dt;

  const isInChamber = particle.x >= vessel.x && particle.x <= vessel.x + vessel.w && particle.y >= vessel.y && particle.y <= vessel.y + vessel.h;
  if (!isInChamber || particle.travelled >= particle.range) return LOST;

  const hasReachedFoil = !particle.pastFoil && particle.x >= layout.pivot.x;
  const pathStart = hasReachedFoil ? scatterAtFoil(particle, from, layout, fault, random) : from;

  return particle.pastFoil ? screenHit(pathStart, particle, layout) : FLYING;
};
