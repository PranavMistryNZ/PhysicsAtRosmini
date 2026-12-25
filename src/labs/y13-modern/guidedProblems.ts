import type { GuidedProblemData } from '../../components/content/GuidedProblem';
import type { Random } from '../../simulation/random';
import { texNumber } from '../../simulation/texNumber';
import { ELEMENTARY_CHARGE, LIGHT_SPEED, NANOMETRES_PER_METRE, PLANCK } from './sims/constants';
import { METALS, type Metal } from './sims/photoelectric';

const FIGURES = 3;

/** Rounds to three significant figures, as a student would write each step down. */
const round = (value: number) => +value.toPrecision(FIGURES);

const pick = <T>(items: readonly T[], random: Random): T => items[Math.floor(random() * items.length)] ?? items[0]!;

/** Whole multiples of `step` from `min` to `max`. */
const range = (min: number, max: number, step: number) => Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step);

const GIVEN_H = '$h = 6.63 \\times 10^{-34}$ J s';
const GIVEN_C = '$c = 3.00 \\times 10^{8}$ m s$^{-1}$';
const GIVEN_E = '$e = 1.60 \\times 10^{-19}$ C';

/** Low work functions, so ultraviolet light always frees electrons. */
const EASY_METALS = METALS.filter((metal) => metal.workFunction <= 3);

/** Photon energy, then the electrons' maximum kinetic energy and the stopping voltage. */
export const kineticEnergyProblem = (random: Random = Math.random): GuidedProblemData => {
  const metal: Metal = pick(EASY_METALS, random);
  const nm = pick(range(200, 400, 10), random);
  const joules = round((PLANCK * LIGHT_SPEED) / (nm / NANOMETRES_PER_METRE));
  const electronvolts = round(joules / ELEMENTARY_CHARGE);
  const kinetic = round(electronvolts - metal.workFunction);

  return {
    question: `Ultraviolet light of wavelength ${nm} nm shines on ${metal.name.toLowerCase()}, work function ${metal.workFunction} eV. Find the stopping voltage.`,
    given: [`$\\lambda = ${nm}$ nm $= ${nm} \\times 10^{-9}$ m`, `$\\phi = ${metal.workFunction}$ eV`, GIVEN_H, GIVEN_C, GIVEN_E],
    find: 'the stopping voltage $V_s$. Plan: photon energy, then $E_{k(\\text{max})} = hf - \\phi$, then $eV_s = E_{k(\\text{max})}$.',
    steps: [
      {
        prompt: 'Find the energy of one photon in joules.',
        hint: 'Use $E = hc/\\lambda$, with $\\lambda$ in metres.',
        answer: joules,
        unit: 'J',
        working: `$E = \\dfrac{6.63 \\times 10^{-34} \\times 3.00 \\times 10^{8}}{${nm} \\times 10^{-9}} = ${texNumber(joules)}$ J`,
      },
      {
        prompt: 'Change the photon energy into electronvolts, so it matches the work function.',
        hint: 'Divide joules by $1.60 \\times 10^{-19}$ to get eV.',
        answer: electronvolts,
        unit: 'eV',
        working: `$E = ${texNumber(joules)} \\div 1.60 \\times 10^{-19} = ${texNumber(electronvolts)}$ eV`,
      },
      {
        prompt: 'Find the maximum kinetic energy of the electrons in eV.',
        hint: 'The photon pays the work function first, and the rest is kinetic energy: $E_{k(\\text{max})} = hf - \\phi$.',
        answer: kinetic,
        unit: 'eV',
        working: `$E_{k(\\text{max})} = ${texNumber(electronvolts)} - ${metal.workFunction} = ${texNumber(kinetic)}$ eV`,
      },
      {
        prompt: 'Find the stopping voltage.',
        hint: '$eV_s = E_{k(\\text{max})}$. An energy in eV is the same number as the voltage in V.',
        answer: kinetic,
        unit: 'V',
        working: `$V_s = ${texNumber(kinetic)}$ V, because $${texNumber(kinetic)}$ eV of kinetic energy is stopped by $${texNumber(kinetic)}$ V.`,
      },
    ],
  };
};

/** Work function and threshold frequency from a measured stopping voltage. */
export const workFunctionProblem = (random: Random = Math.random): GuidedProblemData => {
  const metal: Metal = pick(EASY_METALS, random);
  const frequency = pick(range(8, 14, 0.5), random) * 1e14;
  const joules = round(PLANCK * frequency);
  const electronvolts = round(joules / ELEMENTARY_CHARGE);
  const stopping = +(electronvolts - metal.workFunction).toFixed(2);
  const workFunction = round(electronvolts - stopping);
  const workJoules = round(workFunction * ELEMENTARY_CHARGE);
  const threshold = round(workJoules / PLANCK);

  return {
    question: `Light of frequency $${texNumber(frequency)}$ Hz gives a stopping voltage of ${stopping} V. Find the work function of the metal and its threshold frequency.`,
    given: [`$f = ${texNumber(frequency)}$ Hz`, `$V_s = ${stopping}$ V, so $E_{k(\\text{max})} = ${stopping}$ eV`, GIVEN_H, GIVEN_E],
    find: 'the work function $\\phi$ and the threshold frequency $f_0$. Plan: photon energy, then $\\phi = hf - E_{k(\\text{max})}$, then $f_0 = \\phi / h$.',
    steps: [
      {
        prompt: 'Find the photon energy in joules.',
        hint: 'Use $E = hf$.',
        answer: joules,
        unit: 'J',
        working: `$E = 6.63 \\times 10^{-34} \\times ${texNumber(frequency)} = ${texNumber(joules)}$ J`,
      },
      {
        prompt: 'Change the photon energy into eV, to match the kinetic energy.',
        hint: 'Divide joules by $1.60 \\times 10^{-19}$.',
        answer: electronvolts,
        unit: 'eV',
        working: `$E = ${texNumber(joules)} \\div 1.60 \\times 10^{-19} = ${texNumber(electronvolts)}$ eV`,
      },
      {
        prompt: 'Find the work function in eV.',
        hint: 'Rearrange $hf = \\phi + E_{k(\\text{max})}$ to $\\phi = hf - E_{k(\\text{max})}$.',
        answer: workFunction,
        unit: 'eV',
        working: `$\\phi = ${texNumber(electronvolts)} - ${stopping} = ${texNumber(workFunction)}$ eV`,
      },
      {
        prompt: 'Find the threshold frequency.',
        hint: 'At the threshold $hf_0 = \\phi$, so $f_0 = \\phi / h$. Change $\\phi$ into joules first.',
        answer: threshold,
        unit: 'Hz',
        working: `$\\phi = ${texNumber(workFunction)} \\times 1.60 \\times 10^{-19} = ${texNumber(workJoules)}$ J, so $f_0 = \\dfrac{${texNumber(workJoules)}}{6.63 \\times 10^{-34}} = ${texNumber(threshold)}$ Hz`,
      },
    ],
  };
};

/** Threshold frequency and wavelength from a work function. */
export const thresholdProblem = (random: Random = Math.random): GuidedProblemData => {
  const metal: Metal = pick(METALS, random);
  const workJoules = round(metal.workFunction * ELEMENTARY_CHARGE);
  const threshold = round(workJoules / PLANCK);
  const thresholdNm = round((LIGHT_SPEED / threshold) * NANOMETRES_PER_METRE);

  return {
    question: `${metal.name} has a work function of ${metal.workFunction} eV. Find the longest wavelength of light that can free electrons from it.`,
    given: [`$\\phi = ${metal.workFunction}$ eV`, GIVEN_H, GIVEN_C, GIVEN_E],
    find: 'the threshold wavelength $\\lambda_0$. Plan: $\\phi$ in joules, then $f_0 = \\phi / h$, then $\\lambda_0 = c / f_0$.',
    steps: [
      {
        prompt: 'Change the work function into joules.',
        hint: 'Multiply eV by $1.60 \\times 10^{-19}$ to get joules.',
        answer: workJoules,
        unit: 'J',
        working: `$\\phi = ${metal.workFunction} \\times 1.60 \\times 10^{-19} = ${texNumber(workJoules)}$ J`,
      },
      {
        prompt: 'Find the threshold frequency.',
        hint: 'At the threshold the photon only just pays the work function: $hf_0 = \\phi$.',
        answer: threshold,
        unit: 'Hz',
        working: `$f_0 = \\dfrac{${texNumber(workJoules)}}{6.63 \\times 10^{-34}} = ${texNumber(threshold)}$ Hz`,
      },
      {
        prompt: 'Find the threshold wavelength in nanometres.',
        hint: 'Use $c = f\\lambda$, so $\\lambda_0 = c / f_0$. Then multiply metres by $10^{9}$ to get nm.',
        answer: thresholdNm,
        unit: 'nm',
        working: `$\\lambda_0 = \\dfrac{3.00 \\times 10^{8}}{${texNumber(threshold)}} = ${texNumber(thresholdNm * 1e-9)}$ m $= ${texNumber(thresholdNm)}$ nm. Longer wavelengths have less energy per photon, so they free no electrons.`,
      },
    ],
  };
};
