import { WorkedSolver, type SolverField, type SolverStep } from '../../../components/content/WorkedSolver';
import { texNumber as f } from '../../../simulation/texNumber';

const FIELDS: readonly SolverField[] = [
  { label: 'Force (N)', initial: '200' },
  { label: 'Distance (m)', initial: '15' },
  { label: 'Time (s)', initial: '6' },
];

export const powerSteps = ([force = NaN, distance = NaN, time = NaN]: readonly number[]): readonly SolverStep[] | undefined => {
  if (!(force >= 0 && distance >= 0 && time > 0)) return undefined;

  const work = force * distance;
  const power = work / time;
  const speed = distance / time;

  return [
    { title: '1 · Work done.', tex: `W = Fd = ${f(force)} \\times ${f(distance)} = ${f(work)}\\,\\mathrm{J}` },
    { title: '2 · Power.', tex: `P = \\frac{W}{t} = \\frac{${f(work)}}{${f(time)}} = ${f(power)}\\,\\mathrm{W}` },
    { title: '3 · Check with P = Fv.', tex: `v = \\frac{d}{t} = ${f(speed)}\\,\\mathrm{m\\,s^{-1}}, P = Fv = ${f(force)} \\times ${f(speed)} = ${f(force * speed)}\\,\\mathrm{W} \\checkmark` },
  ];
};

export const PowerSolver = () => <WorkedSolver fields={FIELDS} solve={powerSteps} invalidText="Enter a force and distance that are not negative, and a time above zero." />;
