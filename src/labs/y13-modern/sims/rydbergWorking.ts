import { fixed } from '../../../simulation/format';
import { texNumber } from '../../../simulation/texNumber';
import { ELEMENTARY_CHARGE, LIGHT_SPEED, NANOMETRES_PER_METRE, PLANCK } from './constants';
import { IONISED, lowerLevel, transitionWavelength, type Jump } from './hydrogen';

const TERM_PLACES = 4;
const FIGURES = 3;

const levelTex = (n: number) => (n === IONISED ? '\\infty' : String(n));

const termTex = (n: number) => (n === IONISED ? '0' : fixed(1 / (n * n), TERM_PLACES));

const unitTex = (unit: string) => `\\,\\mathrm{${unit}}`;

const NO_BREAK_SPACE = ' ';

/** The same value in another unit, in brackets after the maths, kept on its line. */
const aside = (value: string) => `${NO_BREAK_SPACE}(${value.replace(' ', NO_BREAK_SPACE)})`;

/** The working for one jump as a student would write it: Rydberg for λ, then E = hc/λ and f = c/λ. A title, then lines with $...$ maths. */
export const rydbergWorking = (jump: Jump) => {
  const lower = lowerLevel(jump);
  const upper = Math.max(jump.from, jump.to);
  const wavelength = transitionWavelength(jump.from, jump.to);
  const inverse = texNumber(1 / wavelength, FIGURES);
  const energy = (PLANCK * LIGHT_SPEED) / wavelength;
  const photon = jump.to < jump.from ? 'emitted' : 'absorbed';
  const nanometres = fixed(wavelength * NANOMETRES_PER_METRE, 0);
  const electronVolts = fixed(energy / ELEMENTARY_CHARGE, 2);

  // Lines that carry on the 1/λ equation start under its equals sign.
  const continued = '\\hphantom{\\dfrac{1}{\\lambda}} = ';

  return {
    title: `$n = ${levelTex(jump.from)} \\to ${levelTex(jump.to)}$, photon ${photon}`,
    lines: [
      `$\\dfrac{1}{\\lambda} = R\\left(\\dfrac{1}{${lower}^{2}} - \\dfrac{1}{${levelTex(upper)}^{2}}\\right)$`,
      `$${continued}1.097 \\times 10^{7}(${termTex(lower)} - ${termTex(upper)})$`,
      `$${continued}${inverse}${unitTex('m^{-1}')}$`,
      `$\\lambda = \\dfrac{1}{${inverse}} = ${texNumber(wavelength, FIGURES)}${unitTex('m')}$${aside(`${nanometres} nm`)}`,
      `$E = \\dfrac{hc}{\\lambda} = ${texNumber(energy, FIGURES)}${unitTex('J')}$${aside(`${electronVolts} eV`)}`,
      `$f = \\dfrac{c}{\\lambda} = ${texNumber(LIGHT_SPEED / wavelength, FIGURES)}${unitTex('Hz')}$`,
    ],
  };
};
