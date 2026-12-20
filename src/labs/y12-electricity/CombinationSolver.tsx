import { WorkedSolver, type SolverField, type SolverStep } from '../../components/content/WorkedSolver';
import { texNumber as f } from '../../simulation/texNumber';
import { solveCombination } from './circuits';

const FIELDS: readonly SolverField[] = [
  { label: 'Supply voltage (V)', initial: '12' },
  { label: 'R₁ (Ω)', initial: '4' },
  { label: 'R₂ (Ω)', initial: '6' },
  { label: 'R₃ (Ω)', initial: '12' },
];

const combinationSteps = ([volts = NaN, r1 = NaN, r2 = NaN, r3 = NaN]: readonly number[]): readonly SolverStep[] | undefined => {
  const solved = solveCombination(volts, r1, r2, r3);
  if (!solved) return undefined;

  return [
    { title: '1 · Parallel part.', tex: `\\frac{1}{R_{\\parallel}} = \\frac{1}{${r2}} + \\frac{1}{${r3}} = ${f(1 / solved.parallel)}, \\text{ so } R_{\\parallel} = ${f(solved.parallel)}\\,\\Omega` },
    { title: '2 · Total.', tex: `R_{T} = ${r1} + ${f(solved.parallel)} = ${f(solved.total)}\\,\\Omega` },
    { title: '3 · Supply current.', tex: `\\mathrm{I} = \\frac{${volts}}{${f(solved.total)}} = ${f(solved.current)}\\,\\mathrm{A}, \\text{ which all flows through } R_{1}` },
    { title: '4 · Share the voltage.', tex: `V_{1} = ${f(solved.current)} \\times ${r1} = ${f(solved.seriesVolts)}\\,\\mathrm{V}; \\text{ the parallel pair gets } ${volts} - ${f(solved.seriesVolts)} = ${f(solved.pairVolts)}\\,\\mathrm{V}` },
    {
      title: '5 · Split the current.',
      tex: `\\mathrm{I}_{2} = \\frac{${f(solved.pairVolts)}}{${r2}} = ${f(solved.current2)}\\,\\mathrm{A}, \\mathrm{I}_{3} = \\frac{${f(solved.pairVolts)}}{${r3}} = ${f(solved.current3)}\\,\\mathrm{A}. \\text{ Check: } ${f(solved.current2)} + ${f(solved.current3)} = ${f(solved.current2 + solved.current3)}\\,\\mathrm{A} \\checkmark`,
    },
    {
      title: 'Powers.',
      tex: `P_{1} = ${f(solved.current * solved.seriesVolts)}\\,\\mathrm{W}, P_{2} = ${f(solved.current2 * solved.pairVolts)}\\,\\mathrm{W}, P_{3} = ${f(solved.current3 * solved.pairVolts)}\\,\\mathrm{W}; \\text{ total } ${f(volts * solved.current)}\\,\\mathrm{W}`,
    },
  ];
};

export const CombinationSolver = () => <WorkedSolver fields={FIELDS} solve={combinationSteps} invalidText="Enter positive values for the voltage and all three resistors." />;
