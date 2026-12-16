import { GRAVITY } from './signed';

const SUBSTEPS = 100;

/** A mass hanging at rest: the spring force balances the weight, so kx = mg. */
export const hangingSpring = (stiffness: number, mass: number) => {
  const force = mass * GRAVITY;
  const extension = force / stiffness;

  return { force, extension, energy: 0.5 * stiffness * extension * extension };
};

/** A person on a board held up by identical springs. `extra` is how far they push the board below its resting position. */
export type SpringboardSettings = { readonly springs: number; readonly stiffness: number; readonly mass: number; readonly extra: number };

/** Height above the compressed release position, and the upward speed, of the person. */
export type Flight = { height: number; speed: number; isRunning: boolean };

export const newFlight = (): Flight => ({ height: 0, speed: 0, isRunning: false });

/** The springs share the weight, so n k x = mg. Then Ep = n x 1/2 k x^2 for the compression used, all becoming m g h. */
export const springboard = ({ springs, stiffness, mass, extra }: SpringboardSettings) => {
  const restCompression = (mass * GRAVITY) / (springs * stiffness);
  const compression = restCompression + extra;
  const energyPerSpring = 0.5 * stiffness * compression * compression;
  const totalEnergy = springs * energyPerSpring;

  return {
    restCompression,
    compression,
    energyPerSpring,
    totalEnergy,
    height: totalEnergy / (mass * GRAVITY),
    /** The person only leaves the board when the stored energy beats the weight lifted through the compression. */
    leavesBoard: totalEnergy > mass * GRAVITY * compression,
  };
};

export const energiesAt = ({ height, speed }: Flight, settings: SpringboardSettings) => {
  const { springs, stiffness, mass } = settings;
  const squash = Math.max(0, springboard(settings).compression - height);

  return { elastic: springs * 0.5 * stiffness * squash * squash, kinetic: 0.5 * mass * speed * speed, gravitational: mass * GRAVITY * height };
};

/** Steps the person up from the release position. Changes the flight in place and stops it at the top. */
export const advanceFlight = (flight: Flight, settings: SpringboardSettings, dt: number) => {
  const { springs, stiffness, mass } = settings;
  const { compression } = springboard(settings);
  const step = dt / SUBSTEPS;
  for (let i = 0; i < SUBSTEPS && flight.isRunning; i++) {
    const springPush = compression > flight.height ? (springs * stiffness * (compression - flight.height)) / mass : 0;
    flight.speed += (springPush - GRAVITY) * step;
    flight.height += flight.speed * step;
    if (flight.height > compression && flight.speed <= 0) {
      flight.speed = 0;
      flight.height = springboard(settings).height;
      flight.isRunning = false;
    }
  }
};
