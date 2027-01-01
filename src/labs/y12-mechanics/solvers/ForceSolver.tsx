import { WorkedSolver, type SolverField, type SolverStep } from '../../../components/content/WorkedSolver';
import { texNumber as f } from '../../../simulation/texNumber';

import { GRAVITY } from '../sims/signed';
const MAX_ANGLE_DEGREES = 90;

const FIELDS: readonly SolverField[] = [
  { label: 'Mass (kg)', initial: '10' },
  { label: 'Slope angle (degrees)', initial: '30' },
  { label: 'Friction force up the slope (N)', initial: '20' },
];

export const forceSteps = ([mass = NaN, angle = NaN, friction = NaN]: readonly number[]): readonly SolverStep[] | undefined => {
  const isValid = mass > 0 && friction >= 0 && angle >= 0 && angle <= MAX_ANGLE_DEGREES;
  if (!isValid) return undefined;

  const radians = (angle * Math.PI) / 180;
  const weight = mass * GRAVITY;
  const downSlope = weight * Math.sin(radians);
  const normal = weight * Math.cos(radians);
  const net = downSlope - friction;

  const steps: SolverStep[] = [
    { title: '1 · Weight.', tex: `W = mg = ${f(mass)} \\times 9.8 = ${f(weight)}\\,\\mathrm{N}` },
    { title: '2 · Component down the slope.', tex: `W_{\\parallel} = mg\\sin\\theta = ${f(weight)} \\times \\sin ${f(angle)}^{\\circ} = ${f(downSlope)}\\,\\mathrm{N}` },
    { title: '3 · Normal force (no acceleration into the slope).', tex: `F_{N} = mg\\cos\\theta = ${f(weight)} \\times \\cos ${f(angle)}^{\\circ} = ${f(normal)}\\,\\mathrm{N}` },
    { title: '4 · Net force down the slope.', tex: `F_{net} = mg\\sin\\theta - F_{friction} = ${f(downSlope)} - ${f(friction)} = ${f(net)}\\,\\mathrm{N}` },
  ];
  if (net <= 0) return [...steps, { title: '5 · Answer.', tex: `\\text{The net force down the slope is not positive, so the object stays at rest: } a = 0\\,\\mathrm{m\\,s^{-2}}` }];

  return [...steps, { title: '5 · Acceleration.', tex: `a = \\frac{F_{net}}{m} = \\frac{${f(net)}}{${f(mass)}} = ${f(net / mass)}\\,\\mathrm{m\\,s^{-2}} \\text{ down the slope}` }];
};

export const ForceSolver = () => <WorkedSolver fields={FIELDS} solve={forceSteps} invalidText="Enter a mass above 0, a slope angle from 0 to 90 degrees and a friction force of 0 or more." />;
