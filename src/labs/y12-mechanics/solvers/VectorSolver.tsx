import { WorkedSolver, type SolverField, type SolverStep } from '../../../components/content/WorkedSolver';
import { texNumber as f } from '../../../simulation/texNumber';

const FIELDS: readonly SolverField[] = [
  { label: 'Vector A magnitude', initial: '5' },
  { label: 'Vector A angle from east (degrees)', initial: '0' },
  { label: 'Vector B magnitude', initial: '3' },
  { label: 'Vector B angle from east (degrees)', initial: '90' },
];

const FULL_TURN_DEGREES = 360;
const HALF_TURN_DEGREES = 180;
const TINY = 1e-9;

/** Floating point leaves 6e-17 where an exact 0 belongs. */
const clean = (value: number) => (Math.abs(value) < TINY ? 0 : value);

const componentsOf = (magnitude: number, degrees: number) => {
  const radians = (degrees * Math.PI) / 180;

  return { x: clean(magnitude * Math.cos(radians)), y: clean(magnitude * Math.sin(radians)) };
};

const toDegrees = (radians: number) => (radians * 180) / Math.PI;

export const vectorSteps = ([magnitudeA = NaN, angleA = NaN, magnitudeB = NaN, angleB = NaN]: readonly number[]): readonly SolverStep[] | undefined => {
  if (!(magnitudeA >= 0 && magnitudeB >= 0 && Number.isFinite(angleA) && Number.isFinite(angleB))) return undefined;

  const a = componentsOf(magnitudeA, angleA);
  const b = componentsOf(magnitudeB, angleB);
  const sum = { x: clean(a.x + b.x), y: clean(a.y + b.y) };
  const size = Math.hypot(sum.x, sum.y);
  if (size === 0) return undefined;

  const quadrantTurn = sum.x < 0 ? HALF_TURN_DEGREES : sum.y < 0 ? FULL_TURN_DEGREES : 0;
  const base = sum.x === 0 ? 0 : toDegrees(Math.atan(sum.y / sum.x));
  const direction = sum.x === 0 ? (sum.y > 0 ? 90 : 270) : base + quadrantTurn;
  const quadrantNote = quadrantTurn === 0 ? '' : `, \\text{ then add } ${quadrantTurn}^{\\circ} \\text{ because } R_{x} ${sum.x < 0 ? '<' : '>'} 0 ${sum.x < 0 ? '' : '\\text{ and } R_{y} < 0'} \\; \\Rightarrow ${f(direction)}^{\\circ}`;

  return [
    {
      title: '1 · Components of each vector (x east, y north).',
      tex: `A_{x} = ${f(magnitudeA)}\\cos ${f(angleA)}^{\\circ} = ${f(a.x)}, A_{y} = ${f(magnitudeA)}\\sin ${f(angleA)}^{\\circ} = ${f(a.y)}; \\quad B_{x} = ${f(magnitudeB)}\\cos ${f(angleB)}^{\\circ} = ${f(b.x)}, B_{y} = ${f(magnitudeB)}\\sin ${f(angleB)}^{\\circ} = ${f(b.y)}`,
    },
    { title: '2 · Add the components.', tex: `R_{x} = ${f(a.x)} + ${f(b.x)} = ${f(sum.x)}, \\quad R_{y} = ${f(a.y)} + ${f(b.y)} = ${f(sum.y)}` },
    { title: '3 · Magnitude (Pythagoras).', tex: `R = \\sqrt{R_{x}^{2} + R_{y}^{2}} = \\sqrt{${f(sum.x)}^{2} + ${f(sum.y)}^{2}} = ${f(size)}` },
    {
      title: '4 · Direction.',
      tex:
        sum.x === 0
          ? `R_{x} = 0, \\text{ so } R \\text{ points straight along the } y \\text{ axis: } \\theta = ${direction}^{\\circ} \\text{ from east}`
          : `\\theta = \\tan^{-1}\\left(\\frac{R_{y}}{R_{x}}\\right) = \\tan^{-1}\\left(\\frac{${f(sum.y)}}{${f(sum.x)}}\\right) = ${f(base)}^{\\circ}${quadrantNote}`,
    },
  ];
};

export const VectorSolver = () => <WorkedSolver fields={FIELDS} solve={vectorSteps} invalidText="Enter two magnitudes of 0 or more and two angles. Vectors that cancel exactly have no direction." />;
