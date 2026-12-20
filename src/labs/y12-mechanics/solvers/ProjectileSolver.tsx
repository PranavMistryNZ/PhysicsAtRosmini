import { WorkedSolver, type SolverField, type SolverStep } from '../../../components/content/WorkedSolver';
import { texNumber as f } from '../../../simulation/texNumber';

import { GRAVITY } from '../sims/signed';
const MAX_ANGLE_DEGREES = 90;

const FIELDS: readonly SolverField[] = [
  { label: 'Launch speed (m/s)', initial: '20' },
  { label: 'Angle above horizontal (degrees)', initial: '30' },
  { label: 'Launch height (m)', initial: '0' },
];

export const projectileSteps = ([speed = NaN, angle = NaN, height = NaN]: readonly number[]): readonly SolverStep[] | undefined => {
  const isValid = speed >= 0 && height >= 0 && angle >= 0 && angle <= MAX_ANGLE_DEGREES;
  if (!isValid) return undefined;

  const radians = (angle * Math.PI) / 180;
  const horizontal = Math.abs(speed * Math.cos(radians)) < 1e-9 ? 0 : speed * Math.cos(radians);
  const vertical = speed * Math.sin(radians);
  const flightTime = (vertical + Math.sqrt(vertical * vertical + 2 * GRAVITY * height)) / GRAVITY;
  if (!(flightTime > 0)) return undefined;

  const range = horizontal * flightTime;
  const rise = (vertical * vertical) / (2 * GRAVITY);
  const maxHeight = height + (vertical > 0 ? rise : 0);

  return [
    {
      title: '1 · Resolve the launch velocity.',
      tex: `v_{x} = v\\cos\\theta = ${f(speed)}\\cos ${f(angle)}^{\\circ} = ${f(horizontal)}\\,\\mathrm{m\\,s^{-1}}, \\quad v_{y} = v\\sin\\theta = ${f(speed)}\\sin ${f(angle)}^{\\circ} = ${f(vertical)}\\,\\mathrm{m\\,s^{-1}}`,
    },
    {
      title: '2 · Time of flight (vertical motion, down is negative).',
      tex: `s = ut + \\frac{1}{2}at^{2}: \\; -${f(height)} = ${f(vertical)}t - 4.9t^{2}, \\text{ so } t = \\frac{${f(vertical)} + \\sqrt{${f(vertical)}^{2} + 2 \\times 9.8 \\times ${f(height)}}}{9.8} = ${f(flightTime)}\\,\\mathrm{s} \\text{ (positive root)}`,
    },
    { title: '3 · Range (horizontal motion is steady).', tex: `d = v_{x}t = ${f(horizontal)} \\times ${f(flightTime)} = ${f(range)}\\,\\mathrm{m}` },
    {
      title: '4 · Maximum height.',
      tex: vertical > 0 ? `h_{max} = h + \\frac{v_{y}^{2}}{2g} = ${f(height)} + \\frac{${f(vertical)}^{2}}{2 \\times 9.8} = ${f(maxHeight)}\\,\\mathrm{m}` : `\\text{It never rises above the launch point, so } h_{max} = ${f(maxHeight)}\\,\\mathrm{m}`,
    },
  ];
};

export const ProjectileSolver = () => <WorkedSolver fields={FIELDS} solve={projectileSteps} invalidText="Enter a launch speed of 0 or more, an angle from 0 to 90 degrees and a launch height of 0 or more (and not all zero)." />;
