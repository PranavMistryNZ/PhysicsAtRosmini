import { levelEnergy } from '../../sims/hydrogen';

/** The levels are drawn from n = 2 up, so the Balmer spacing has room; n = 1 is far below. */
const ENERGY_BOTTOM_EV = -3.8;

export const ZERO_Y = 44;
export const BOTTOM_Y = 274;
export const TITLE_Y = 14;
export const FIGURE_HEIGHT = 314;

/** Upper levels of the Balmer drops drawn; n = 9 and 10 only appear on the graph. */
export const UPPER_LEVELS = [3, 4, 5, 6, 7, 8];

/** Every panel shares this energy scale, so a level sits at the same height in each. */
export const energyY = (energy: number) => ZERO_Y + (energy / ENERGY_BOTTOM_EV) * (BOTTOM_Y - ZERO_Y);

export const levelY = (n: number) => energyY(levelEnergy(n));
