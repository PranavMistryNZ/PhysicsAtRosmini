import { fmt } from '../../../simulation/format';

/** The values the course gives on its data sheet. */
export const PLANCK = 6.63e-34;
export const LIGHT_SPEED = 3.0e8;
export const ELEMENTARY_CHARGE = 1.6e-19;
export const RYDBERG = 1.097e7;

export const NANOMETRES_PER_METRE = 1e9;

/** Fixed decimal places as text, for readouts. */
export const fixed = (value: number, places: number) => value.toFixed(places);

/** Scientific notation with spaces around the multiplication sign, for readouts. */
export const sci = (value: number, figures = 3) => fmt(value, figures).replace('×', ' × ');
