import { WorkedSolver, type SolverField, type SolverStep } from '../../../components/content/WorkedSolver';
import { texNumber as f } from '../../../simulation/texNumber';

const FIELDS: readonly SolverField[] = [
  { label: 'm₁ (kg)', initial: '2' },
  { label: 'u₁ (m/s, right positive)', initial: '3' },
  { label: 'm₂ (kg)', initial: '1' },
  { label: 'u₂ (m/s, right positive)', initial: '0' },
  { label: 'v₂ after (m/s); leave blank if they stick together', initial: '' },
];

const ENERGY_TOLERANCE = 1e-9;

export const momentumSteps = ([m1 = NaN, u1 = NaN, m2 = NaN, u2 = NaN, v2 = NaN]: readonly number[]): readonly SolverStep[] | undefined => {
  if (!(m1 > 0 && m2 > 0) || Number.isNaN(u1 + u2)) return undefined;

  const before = m1 * u1 + m2 * u2;
  const isStuck = Number.isNaN(v2);
  const v1 = isStuck ? before / (m1 + m2) : (before - m2 * v2) / m1;
  const finalV2 = isStuck ? v1 : v2;
  const ekBefore = 0.5 * m1 * u1 ** 2 + 0.5 * m2 * u2 ** 2;
  const ekAfter = 0.5 * m1 * v1 ** 2 + 0.5 * m2 * finalV2 ** 2;
  const isElastic = Math.abs(ekBefore - ekAfter) <= ENERGY_TOLERANCE * Math.max(1, ekBefore);

  const solveStep: SolverStep = isStuck
    ? {
        title: '3 · Stick together, so one common velocity.',
        tex: `(${f(m1)} + ${f(m2)})v = ${f(before)} \\Rightarrow v = \\frac{${f(before)}}{${f(m1 + m2)}} = ${f(v1)}\\,\\mathrm{m\\,s^{-1}}`,
      }
    : {
        title: '3 · Solve for v₁.',
        tex: `${f(m1)}v_{1} + ${f(m2)}(${f(v2)}) = ${f(before)} \\Rightarrow v_{1} = \\frac{${f(before)} - ${f(m2 * v2)}}{${f(m1)}} = ${f(v1)}\\,\\mathrm{m\\,s^{-1}}`,
      };

  return [
    { title: '1 · Momentum before (right positive).', tex: `p = m_{1}u_{1} + m_{2}u_{2} = ${f(m1)}(${f(u1)}) + ${f(m2)}(${f(u2)}) = ${f(before)}\\,\\mathrm{kg\\,m\\,s^{-1}}` },
    { title: '2 · Momentum is conserved.', tex: `p_{after} = p_{before} = ${f(before)}\\,\\mathrm{kg\\,m\\,s^{-1}}` },
    solveStep,
    {
      title: '4 · Kinetic energy.',
      tex: `E_{k,before} = ${f(ekBefore)}\\,\\mathrm{J}, E_{k,after} = ${f(ekAfter)}\\,\\mathrm{J}`,
    },
    {
      title: '5 · Elastic or not.',
      tex: isElastic ? `\\text{Kinetic energy is unchanged, so the collision is elastic.}` : `\\text{Kinetic energy changed by } ${f(ekAfter - ekBefore)}\\,\\mathrm{J}\\text{, so the collision is inelastic.}`,
    },
  ];
};

export const MomentumSolver = () => <WorkedSolver fields={FIELDS} solve={momentumSteps} invalidText="Enter positive masses and both starting velocities. Leave v₂ after blank if the objects stick together." />;
