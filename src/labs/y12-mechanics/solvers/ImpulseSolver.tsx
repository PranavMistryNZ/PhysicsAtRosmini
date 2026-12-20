import { WorkedSolver, type SolverField, type SolverStep } from '../../../components/content/WorkedSolver';
import { texNumber as f } from '../../../simulation/texNumber';

const FIELDS: readonly SolverField[] = [
  { label: 'Mass (kg)', initial: '0.5' },
  { label: 'Initial velocity (m/s, right positive)', initial: '20' },
  { label: 'Final velocity (m/s, right positive)', initial: '-15' },
  { label: 'Contact time (s)', initial: '0.02' },
];

export const impulseSteps = ([mass = NaN, u = NaN, v = NaN, time = NaN]: readonly number[]): readonly SolverStep[] | undefined => {
  if (!(mass > 0 && time > 0) || Number.isNaN(u + v)) return undefined;

  const change = mass * (v - u);
  const force = change / time;

  return [
    { title: '1 · Change in momentum.', tex: `\\Delta p = m(v - u) = ${f(mass)}(${f(v)} - (${f(u)})) = ${f(change)}\\,\\mathrm{kg\\,m\\,s^{-1}}` },
    { title: '2 · Impulse.', tex: `\\text{Impulse} = \\Delta p = ${f(change)}\\,\\mathrm{N\\,s}` },
    { title: '3 · Average force.', tex: `F = \\frac{\\Delta p}{\\Delta t} = \\frac{${f(change)}}{${f(time)}} = ${f(force)}\\,\\mathrm{N}` },
  ];
};

export const ImpulseSolver = () => <WorkedSolver fields={FIELDS} solve={impulseSteps} invalidText="Enter a positive mass and contact time, and both velocities." />;
