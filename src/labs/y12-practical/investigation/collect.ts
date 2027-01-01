import { gauss, seeded } from '../../../simulation/random';
import { fitLine, transformById, type Fit, type TransformId } from '../plotter';
import type { Experiment, Reading, Run } from './types';

export const MIN_VALUES = 5;
export const MAX_REPEATS = 3;

const SYSTEMATIC_SHARE = 1 / 3;
const OUTLIER_SHARE = 1 / 2;
const SLIP_MIN = 0.12;
const SLIP_SPREAD = 0.13;
const NARROW_SHARE = 0.4;
const DEFAULT_COUNT = 6;

const round = (value: number, places: number) => Number(value.toFixed(places));

/** The same inputs always give the same run. */
export const makeRun = (experiment: Experiment, seed: number, ivValues: readonly number[], repeats: number): Run => {
  const random = seeded(seed);
  const { law, noise, recorded } = experiment;
  const { on, offset } = noise.systematic;

  const constant = experiment.constant.draw(random);
  const hasSystematic = random() < SYSTEMATIC_SHARE;
  const hasOutlier = random() < OUTLIER_SHARE;
  const outlierIndex = hasOutlier ? Math.floor(random() * ivValues.length) : undefined;
  const slip = (SLIP_MIN + random() * SLIP_SPREAD) * (random() < 0.5 ? -1 : 1);

  const readings = ivValues.map((iv, index): Reading => {
    const lawIv = hasSystematic && on === 'iv' ? iv + offset : iv;
    const dvOffset = hasSystematic && on === 'dv' ? offset : 0;
    const share = index === outlierIndex ? 1 + slip : 1;

    const raw = Array.from({ length: repeats }, () => {
      const value = law(lawIv, constant) * share * (1 + gauss(random) * noise.random) + dvOffset;

      return round(value / recorded.toSI, recorded.places);
    });

    return { iv, raw };
  });

  return { constant, hasSystematic, outlierIndex, readings };
};

/** The mean of the raw readings in the units of the DV. */
export const meanSI = ({ raw }: Reading, experiment: Experiment) => (raw.reduce((total, value) => total + value, 0) / raw.length) * experiment.recorded.toSI;

/** Least squares line (not through the origin) of mean DV against the transformed IV, leaving out the excluded IV values. */
export const fitRun = (run: Run, experiment: Experiment, transform: TransformId, excluded: readonly number[]): Fit | undefined => {
  const { apply } = transformById(transform);
  const points = run.readings.filter(({ iv }) => !excluded.includes(iv)).map((reading) => ({ X: apply(reading.iv), y: meanSI(reading, experiment) }));

  return fitLine(points, false);
};

/** The first problem with the chosen IV values, or undefined when they are fine. */
export const rangeIssue = (experiment: Experiment, ivValues: readonly number[]): string | undefined => {
  const { validMin, validMax, tooLow, tooHigh } = experiment.range;

  if (ivValues.length < MIN_VALUES) return `Choose at least ${MIN_VALUES} values of ${experiment.iv.name}.`;
  if (ivValues.some((value) => value < validMin)) return tooLow;
  if (ivValues.some((value) => value > validMax)) return tooHigh;

  const span = Math.max(...ivValues) - Math.min(...ivValues);
  if (span < NARROW_SHARE * (validMax - validMin)) return 'A narrow range can hide the curve. Spread the values over more of the range.';

  return undefined;
};

/** Six evenly spaced values across the valid range, snapped to the step. */
export const defaultValues = (experiment: Experiment): number[] => {
  const { validMin, validMax, step } = experiment.range;
  const gap = (validMax - validMin) / (DEFAULT_COUNT - 1);

  return Array.from({ length: DEFAULT_COUNT }, (_, index) => round(Math.round((validMin + index * gap) / step) * step, experiment.ivPlaces));
};
