import { WorkedSolver, type SolverField, type SolverStep } from '../../../components/content/WorkedSolver';
import { texNumber as f } from '../../../simulation/texNumber';

import { GRAVITY } from '../sims/signed';

const FIELDS: readonly SolverField[] = [
  { label: 'Mass (kg)', initial: '2' },
  { label: 'Height dropped (m)', initial: '5' },
  { label: 'Initial speed (m/s)', initial: '0' },
  { label: 'Work lost to friction (J)', initial: '0' },
];

export const energySteps = ([mass = NaN, drop = NaN, u = NaN, lost = NaN]: readonly number[]): readonly SolverStep[] | undefined => {
  if (!(mass > 0 && drop >= 0 && u >= 0 && lost >= 0)) return undefined;

  const potential = mass * GRAVITY * drop;
  const kineticStart = 0.5 * mass * u ** 2;
  const kineticEnd = kineticStart + potential - lost;
  if (kineticEnd < 0) return undefined;

  const speed = Math.sqrt((2 * kineticEnd) / mass);

  return [
    { title: '1 · Energy lost as height drops.', tex: `\\Delta E_{p} = mg\\Delta h = ${f(mass)} \\times ${GRAVITY} \\times ${f(drop)} = ${f(potential)}\\,\\mathrm{J}` },
    { title: '2 · Initial kinetic energy.', tex: `E_{k,i} = \\frac{1}{2}mu^{2} = \\frac{1}{2} \\times ${f(mass)} \\times ${f(u)}^{2} = ${f(kineticStart)}\\,\\mathrm{J}` },
    { title: '3 · Conserve energy.', tex: `E_{k,f} = E_{k,i} + \\Delta E_{p} - W_{friction} = ${f(kineticStart)} + ${f(potential)} - ${f(lost)} = ${f(kineticEnd)}\\,\\mathrm{J}` },
    { title: '4 · Final speed.', tex: `v = \\sqrt{\\frac{2E_{k,f}}{m}} = \\sqrt{\\frac{2 \\times ${f(kineticEnd)}}{${f(mass)}}} = ${f(speed)}\\,\\mathrm{m\\,s^{-1}}` },
  ];
};

export const EnergySolver = () => <WorkedSolver fields={FIELDS} solve={energySteps} invalidText="Enter a positive mass, and a height, speed and friction work that are not negative. Friction cannot remove more energy than there is." />;
