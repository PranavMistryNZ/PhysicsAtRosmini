import { boundaryCoefficients } from './pulsesMaths';

export type PredictScenario = 'meet' | 'heavier' | 'lighter' | 'fixed';

export const PREDICT_SCENARIOS: readonly (readonly [PredictScenario, string])[] = [
  ['meet', 'Two pulses meet'],
  ['heavier', 'Into a heavier rope'],
  ['lighter', 'Into a lighter rope'],
  ['fixed', 'Fixed end'],
];

/** Squares along the rope. */
export const GRID_COLUMNS = 24;

/** A square pulse: left edge at t = 0 and width in squares, signed height in squares, speed in squares per second (negative: leftwards). */
export type SquarePulse = { readonly left: number; readonly width: number; readonly height: number; readonly speed: number };

type Facts = {
  /** Squares per second. */
  readonly leftSpeed: number;
  /** Squares per second beyond the boundary. Absent at a fixed end and when two pulses meet. */
  readonly rightSpeed?: number;
  /** Where the rope changes or is fixed, in squares from the left. Absent when two pulses meet. */
  readonly boundary?: number;
  readonly pulses: readonly SquarePulse[];
};

const FACTS: Record<PredictScenario, Facts> = {
  meet: {
    leftSpeed: 2,
    pulses: [
      { left: 2, width: 2, height: 3, speed: 2 },
      { left: 18, width: 2, height: -2, speed: -2 },
    ],
  },
  heavier: { leftSpeed: 2, rightSpeed: 1, boundary: 12, pulses: [{ left: 2, width: 2, height: 3, speed: 2 }] },
  lighter: { leftSpeed: 1, rightSpeed: 2, boundary: 12, pulses: [{ left: 6, width: 2, height: 3, speed: 1 }] },
  fixed: { leftSpeed: 2, boundary: 14, pulses: [{ left: 2, width: 2, height: 3, speed: 2 }] },
};

export const scenarioFacts = (scenario: PredictScenario): Facts => FACTS[scenario];

const FIXED_END = { reflected: -1, transmitted: 0 };
/** Removes floating-point noise so whole-square answers come out whole. */
const ROUNDING = 1e9;

/** Height of a pulse as if the rope carried on unchanged past any boundary. */
const freeHeight = ({ left, width, height, speed }: SquarePulse, x: number, seconds: number) => {
  const start = left + speed * seconds;

  return x >= start && x < start + width ? height : 0;
};

/** Rope height in squares (up is positive) at the centre of each of the GRID_COLUMNS columns, after `seconds`. */
export const ropeAt = (scenario: PredictScenario, seconds: number): readonly number[] => {
  const { leftSpeed, rightSpeed, boundary, pulses } = scenarioFacts(scenario);
  const [incident] = pulses;

  const heightAt = (x: number) => {
    if (boundary === undefined || incident === undefined) return pulses.reduce((sum, pulse) => sum + freeHeight(pulse, x, seconds), 0);

    const { reflected, transmitted } = rightSpeed === undefined ? FIXED_END : boundaryCoefficients(rightSpeed / leftSpeed);
    if (x < boundary) return freeHeight(incident, x, seconds) + reflected * freeHeight(incident, 2 * boundary - x, seconds);
    if (rightSpeed === undefined) return 0;

    return transmitted * freeHeight(incident, boundary + ((x - boundary) * leftSpeed) / rightSpeed, seconds);
  };

  return Array.from({ length: GRID_COLUMNS }, (_, column) => Math.round(heightAt(column + 0.5) * ROUNDING) / ROUNDING);
};
