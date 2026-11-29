/** Energy a ball needs before it escapes, in the simulation's own units. */
export const ESCAPE_ENERGY = 100;
export const BALL_COUNT = 5;

const RATE_PER_AMPLITUDE_SQUARED_HERTZ = 2.3;

/** Energy each ball receives per second. Intensity goes as amplitude squared. */
export const energyRate = (amplitude: number, frequency: number) => RATE_PER_AMPLITUDE_SQUARED_HERTZ * amplitude ** 2 * frequency;

/** Seconds the wave model predicts before the first ball escapes. Infinite with no waves. */
export const predictedDelay = (amplitude: number, frequency: number) => {
  const rate = energyRate(amplitude, frequency);

  return rate > 0 ? ESCAPE_ENERGY / rate : Infinity;
};

export type Ball = {
  /** Place along the plank. */
  readonly slot: number;
  /** Energy stored, in simulation units. */
  energy: number;
  /** Progress through the current bounce, 0 to 1. */
  progress: number;
  /** Seconds one bounce takes. */
  bounceSeconds: number;
  /** Seconds left before it bounces again after escaping. */
  wait: number;
};

export type EscapedBall = { readonly slot: number; readonly kinetic: number; readonly direction: 1 | -1; seconds: number };

export type WaveRun = {
  phase: number;
  balls: Ball[];
  flying: EscapedBall[];
  escaped: number;
  kineticTotal: number;
  /** Seconds since the last reset. */
  since: number;
  /** Seconds from reset to the first escape. */
  firstEscape: number | undefined;
};

const FIRST_BOUNCE_SECONDS = 0.35;
const REST_SECONDS_AFTER_ESCAPE = 1.2;
const FLIGHT_SECONDS = 3;

export const newRun = (random: () => number): WaveRun => ({
  phase: 0,
  balls: Array.from({ length: BALL_COUNT }, (_, slot) => ({ slot, energy: 0, progress: random(), bounceSeconds: FIRST_BOUNCE_SECONDS, wait: 0 })),
  flying: [],
  escaped: 0,
  kineticTotal: 0,
  since: 0,
  firstEscape: undefined,
});

/** Moves every ball on by one time step. Each finished bounce soaks up a share of the wave's energy. */
export const advanceRun = (run: WaveRun, seconds: number, amplitude: number, frequency: number, random: () => number) => {
  const rate = energyRate(amplitude, frequency);
  run.since += seconds;
  run.phase += 2 * Math.PI * frequency * seconds;

  run.balls.forEach((ball) => {
    if (ball.wait > 0) {
      ball.wait -= seconds;
      return;
    }

    ball.progress += seconds / ball.bounceSeconds;
    if (ball.progress < 1) return;

    ball.progress = 0;
    ball.energy += rate * ball.bounceSeconds * (0.7 + 0.6 * random());
    ball.bounceSeconds = 0.32 + 0.3 * Math.sqrt(Math.min(ball.energy, ESCAPE_ENERGY) / ESCAPE_ENERGY);
    if (ball.energy < ESCAPE_ENERGY) return;

    const kinetic = ball.energy - ESCAPE_ENERGY;
    run.escaped++;
    run.kineticTotal += kinetic;
    run.firstEscape ??= run.since;
    run.flying.push({ slot: ball.slot, kinetic, direction: ball.slot < BALL_COUNT / 2 ? -1 : 1, seconds: 0 });
    ball.energy = 0;
    ball.wait = REST_SECONDS_AFTER_ESCAPE;
  });

  run.flying.forEach((flyer) => (flyer.seconds += seconds));
  run.flying = run.flying.filter((flyer) => flyer.seconds < FLIGHT_SECONDS);
};
