import { palette } from '../../../simulation/palette';
import { NANOMETRES_PER_METRE, RYDBERG } from './constants';

/** The level the electron reaches when it leaves the atom. */
export const IONISED = 99;

export const LEVELS: readonly number[] = [1, 2, 3, 4, 5, 6, IONISED];

const GROUND_STATE_EV = -13.6;

/** Energy of a level in eV. Zero at ionisation. */
export const levelEnergy = (n: number) => (n >= IONISED ? 0 : GROUND_STATE_EV / (n * n));

/** Wavelength in metres of the photon emitted or absorbed in a jump between two levels. */
export const transitionWavelength = (from: number, to: number) => {
  const lower = Math.min(from, to);
  const upper = Math.max(from, to);
  const upperTerm = upper >= IONISED ? 0 : 1 / (upper * upper);

  return 1 / (RYDBERG * (1 / (lower * lower) - upperTerm));
};

export const transitionWavelengthNm = (from: number, to: number) => transitionWavelength(from, to) * NANOMETRES_PER_METRE;

export type SpectralSeries = {
  readonly name: string;
  /** Absent for the Balmer series, which has visible and ultraviolet lines. */
  readonly band: 'ultraviolet' | 'infrared' | undefined;
  readonly color: string;
};

/** The series a line belongs to, named for the level the jump starts from or ends on, whichever is lower. */
export const seriesOf = (lowerLevel: number): SpectralSeries => {
  switch (lowerLevel) {
    case 1:
      return { name: 'Lyman', band: 'ultraviolet', color: palette.red };
    case 2:
      return { name: 'Balmer', band: undefined, color: palette.yellow };
    case 3:
      return { name: 'Paschen', band: 'infrared', color: palette.violet };
    case 4:
      return { name: 'Brackett', band: 'infrared', color: palette.blue };
    default:
      return { name: 'Pfund', band: 'infrared', color: palette.muted };
  }
};

export type Jump = { readonly from: number; readonly to: number };

export const lowerLevel = ({ from, to }: Jump) => Math.min(from, to);
