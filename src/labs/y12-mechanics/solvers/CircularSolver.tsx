import { WorkedSolver, type SolverField, type SolverStep } from '../../../components/content/WorkedSolver';
import { texNumber as f } from '../../../simulation/texNumber';

const FIELDS: readonly SolverField[] = [
  { label: 'Mass (kg)', initial: '1200' },
  { label: 'Speed (m/s)', initial: '15' },
  { label: 'Radius (m)', initial: '50' },
];

export const circularSteps = ([mass = NaN, speed = NaN, radius = NaN]: readonly number[]): readonly SolverStep[] | undefined => {
  if (!(mass > 0 && speed > 0 && radius > 0)) return undefined;

  const acceleration = speed ** 2 / radius;
  const force = mass * acceleration;
  const period = (2 * Math.PI * radius) / speed;

  return [
    { title: '1 · Centripetal acceleration.', tex: `a = \\frac{v^{2}}{r} = \\frac{${f(speed)}^{2}}{${f(radius)}} = ${f(acceleration)}\\,\\mathrm{m\\,s^{-2}}` },
    { title: '2 · Centripetal force.', tex: `F = \\frac{mv^{2}}{r} = ${f(mass)} \\times ${f(acceleration)} = ${f(force)}\\,\\mathrm{N}` },
    { title: '3 · Period.', tex: `T = \\frac{2\\pi r}{v} = \\frac{2\\pi \\times ${f(radius)}}{${f(speed)}} = ${f(period)}\\,\\mathrm{s}` },
  ];
};

export const CircularSolver = () => <WorkedSolver fields={FIELDS} solve={circularSteps} invalidText="Enter a positive mass, speed and radius." />;
