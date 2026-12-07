import type { Random } from '../../../simulation/random';
import { brightness, MAX_OFFSET, pathDifference, WAVELENGTH_PX } from './pathDifferenceMaths';

export type Arrow = { readonly x: number; readonly y: number };

/** Turn of the stopwatch hand after this many drawing units of travel: one full turn per wavelength. */
export const phaseOf = (length: number) => (2 * Math.PI * length) / WAVELENGTH_PX;

/** Unit arrow at this phase angle, with y up. */
export const arrowAt = (phase: number): Arrow => ({ x: Math.cos(phase), y: Math.sin(phase) });

/** Tip-to-tail sum of the two unit arrows. Its squared length runs from 0 (cancel) to 4 (in step). */
export const addArrows = (phaseOne: number, phaseTwo: number): Arrow => {
  const one = arrowAt(phaseOne);
  const two = arrowAt(phaseTwo);

  return { x: one.x + two.x, y: one.y + two.y };
};

export const probabilityOf = ({ x, y }: Arrow) => x * x + y * y;

/**
 * Where one particle lands, as an offset above the centre, drawn by rejection sampling from |A|².
 * Every try accepts with a chance equal to the relative probability, so bright fringes collect the most hits.
 */
export const sampleHit = (random: Random = Math.random) => {
  for (;;) {
    const offset = (2 * random() - 1) * MAX_OFFSET;
    if (random() < brightness(pathDifference(offset) / WAVELENGTH_PX)) return offset;
  }
};
