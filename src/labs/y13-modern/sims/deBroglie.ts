import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { ELECTRON_MASS, NANOMETRES_PER_METRE, PLANCK } from './constants';

export const FIRST_ORBIT_RADIUS_NM = 0.0529;
const FIGURES = 3;

/** Hydrogen orbit radius in nm for energy level n. */
export const orbitRadiusNm = (n: number) => FIRST_ORBIT_RADIUS_NM * n * n;

/** De Broglie wavelength of the electron in nm, for hydrogen at level n. */
export const wavelengthNm = (n: number) => 0.332 * n;

/** A whole number of wavelengths fits around the orbit, so the circumference is n wavelengths. */
export const circumferenceNm = (n: number) => n * wavelengthNm(n);

/** Exam steps for the electron in the hydrogen orbit at level n, from orbit radius to speed. */
export const deBroglieWorking = (n: number): readonly WorkingStep[] => {
  const radius = orbitRadiusNm(n);
  const circumference = 2 * Math.PI * radius;
  const wavelength = circumference / n;
  const wavelengthMetres = wavelength / NANOMETRES_PER_METRE;
  const momentum = PLANCK / wavelengthMetres;
  const speed = momentum / ELECTRON_MASS;
  const tex = (value: number) => texNumber(value, FIGURES);

  return [
    { title: 'Orbit radius', text: `$r_n = r_1 n^2 = ${FIRST_ORBIT_RADIUS_NM} \\times ${n}^2 = ${tex(radius)}$ nm` },
    { title: 'Circumference', text: `$2\\pi r = 2\\pi \\times ${tex(radius)} = ${tex(circumference)}$ nm` },
    { title: 'Standing wave', text: `The wave must join up with itself: $2\\pi r = n\\lambda$, so $\\lambda = \\dfrac{2\\pi r}{n} = \\dfrac{${tex(circumference)}}{${n}} = ${tex(wavelength)}$ nm` },
    { title: 'Momentum', text: `$p = \\dfrac{h}{\\lambda} = \\dfrac{${tex(PLANCK)}}{${tex(wavelengthMetres)}} = ${tex(momentum)}$ kg m s$^{-1}$` },
    { title: 'Speed', text: `$v = \\dfrac{p}{m_e} = \\dfrac{${tex(momentum)}}{${tex(ELECTRON_MASS)}} = ${tex(speed)}$ m s$^{-1}$` },
    {
      title: 'Sense check',
      text: 'A higher $n$ means a bigger orbit, a longer $\\lambda$ and a slower electron. A non-whole number of wavelengths would cancel itself out, so only certain orbits (and so only certain energies) are allowed.',
    },
  ];
};
