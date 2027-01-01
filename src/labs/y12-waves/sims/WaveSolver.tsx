import { WorkedSolver, type SolverField, type SolverStep } from '../../../components/content/WorkedSolver';
import { texNumber as n } from '../../../simulation/texNumber';

const FIELDS: readonly SolverField[] = [
  { label: 'Frequency, f (Hz)', initial: '4' },
  { label: 'Wavelength, λ₁ (m)', initial: '0.5' },
  { label: 'Speed in the new medium, v₂ (m/s); leave blank for one medium', initial: '1.2' },
];

/** The worked steps for v = fλ, then the new wavelength when the wave changes speed; undefined without a positive f and λ. */
export const waveSteps = ([f = NaN, wavelength = NaN, newSpeed = NaN]: readonly number[]): readonly SolverStep[] | undefined => {
  if (!(f > 0 && wavelength > 0)) return undefined;

  const speed = f * wavelength;
  const steps: SolverStep[] = [
    { title: '1 · Wave speed.', tex: `v_{1} = f\\lambda_{1} = ${n(f)} \\times ${n(wavelength)} = ${n(speed)}\\,\\mathrm{m\\,s^{-1}}` },
    { title: '2 · Period.', tex: `T = \\frac{1}{f} = \\frac{1}{${n(f)}} = ${n(1 / f)}\\,\\mathrm{s}` },
  ];
  if (!(newSpeed > 0)) return steps;

  const newWavelength = newSpeed / f;
  const change = newSpeed < speed ? 'slower, so the wavelength is shorter' : newSpeed > speed ? 'faster, so the wavelength is longer' : 'the same speed, so the wavelength is the same';

  return [
    ...steps,
    { title: '3 · New medium: the source sets f, so it is the same on both sides.', tex: `f = ${n(f)}\\,\\mathrm{Hz}` },
    { title: `4 · New wavelength: ${change}.`, tex: `\\lambda_{2} = \\frac{v_{2}}{f} = \\frac{${n(newSpeed)}}{${n(f)}} = ${n(newWavelength)}\\,\\mathrm{m}` },
    { title: '5 · Ratio check.', tex: `\\frac{\\lambda_{2}}{\\lambda_{1}} = \\frac{v_{2}}{v_{1}} = ${n(newSpeed / speed)}` },
  ];
};

export const WaveSolver = () => <WorkedSolver fields={FIELDS} solve={waveSteps} invalidText="Enter a positive frequency and wavelength. Leave v₂ blank if the wave stays in one medium." />;
