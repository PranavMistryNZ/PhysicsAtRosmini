import { WorkedSolver, type SolverField, type SolverStep } from '../../../components/content/WorkedSolver';
import { texNumber as f } from '../../../simulation/texNumber';

const SYMBOLS = ['u', 'v', 'a', 't', 's'] as const;
type Letter = (typeof SYMBOLS)[number];
type Quantities = Record<Letter, number>;

const UNITS: Readonly<Record<Letter, string>> = { u: 'm\\,s^{-1}', v: 'm\\,s^{-1}', a: 'm\\,s^{-2}', t: 's', s: 'm' };

const FIELDS: readonly SolverField[] = [
  { label: 'Initial velocity u (m/s)', initial: '2' },
  { label: 'Final velocity v (m/s)', initial: '' },
  { label: 'Acceleration a (m/s²)', initial: '3' },
  { label: 'Time t (s)', initial: '4' },
  { label: 'Displacement s (m)', initial: '' },
];

/** One unknown found from one equation: the equation, the answer rearranged, its numbers put in, and the value. */
type Solved = { readonly symbol: Letter; readonly equation: string; readonly expression: string; readonly substituted: string; readonly value: number; readonly note?: string };

/** A negative number is bracketed so the substitution reads correctly. */
const p = (value: number) => (value < 0 ? `(${f(value)})` : f(value));

const VELOCITY_EQUATION = 'v = u + at';
const DISPLACEMENT_EQUATION = 's = ut + \\frac{1}{2}at^{2}';
const AVERAGE_EQUATION = 's = \\frac{(u + v)t}{2}';
const SQUARED_EQUATION = 'v^{2} = u^{2} + 2as';

/** The final velocity from v = u + at once u, a and t are known. */
const velocityFrom = ({ u, a, t }: Quantities): Solved => ({ symbol: 'v', equation: VELOCITY_EQUATION, expression: 'u + at', substituted: `${p(u)} + ${p(a)} \\times ${p(t)}`, value: u + a * t });

/** The acceleration from v = u + at once u, v and t are known. */
const accelerationFrom = ({ u, v, t }: Quantities): Solved => ({ symbol: 'a', equation: VELOCITY_EQUATION, expression: '\\frac{v - u}{t}', substituted: `\\frac{${p(v)} - ${p(u)}}{${p(t)}}`, value: (v - u) / t });

/** The initial velocity from v = u + at once v, a and t are known. */
const initialFrom = ({ v, a, t }: Quantities): Solved => ({ symbol: 'u', equation: VELOCITY_EQUATION, expression: 'v - at', substituted: `${p(v)} - ${p(a)} \\times ${p(t)}`, value: v - a * t });

/** The displacement from the average velocity once u, v and t are known. */
const displacementFromAverage = ({ u, v, t }: Quantities): Solved => ({ symbol: 's', equation: AVERAGE_EQUATION, expression: '\\frac{(u + v)t}{2}', substituted: `\\frac{(${p(u)} + ${p(v)}) \\times ${p(t)}}{2}`, value: ((u + v) * t) / 2 });

/** The time to reach s from s = ut + 1/2 at^2: the positive root, or the smaller one when both are positive. */
const timeFromQuadratic = ({ u, a, s }: Quantities): Solved => {
  const equation = DISPLACEMENT_EQUATION;
  const discriminant = u * u + 2 * a * s;
  if (a === 0) return { symbol: 't', equation, expression: '\\frac{s}{u}', substituted: `\\frac{${p(s)}}{${p(u)}}`, value: s / u };

  const roots = [(-u - Math.sqrt(discriminant)) / a, (-u + Math.sqrt(discriminant)) / a];
  const positive = roots.filter((root) => root > 0).sort((first, second) => first - second);
  const note = positive.length === 2 ? `Both roots are positive (${f(positive[0] ?? NaN)} s and ${f(positive[1] ?? NaN)} s); the smaller is when it first gets there.` : 'Only the positive root is physical, so the negative root is rejected.';

  return {
    symbol: 't',
    equation,
    expression: '\\frac{-u \\pm \\sqrt{u^{2} + 2as}}{a}',
    substituted: `\\frac{-${p(u)} \\pm \\sqrt{${p(u)}^{2} + 2 \\times ${p(a)} \\times ${p(s)}}}{${p(a)}}`,
    value: positive[0] ?? NaN,
    note,
  };
};

/** How to find each pair of unknowns (named by their symbols in u v a t s order) from the three known quantities. */
const CASES: Readonly<Record<string, (known: Quantities) => readonly [Solved, Solved]>> = {
  uv: (k) => {
    const u: Solved = { symbol: 'u', equation: DISPLACEMENT_EQUATION, expression: '\\frac{s}{t} - \\frac{at}{2}', substituted: `\\frac{${p(k.s)}}{${p(k.t)}} - \\frac{${p(k.a)} \\times ${p(k.t)}}{2}`, value: k.s / k.t - (k.a * k.t) / 2 };

    return [u, velocityFrom({ ...k, u: u.value })];
  },
  ua: (k) => {
    const a: Solved = { symbol: 'a', equation: 's = vt - \\frac{1}{2}at^{2}', expression: '\\frac{2(vt - s)}{t^{2}}', substituted: `\\frac{2(${p(k.v)} \\times ${p(k.t)} - ${p(k.s)})}{${p(k.t)}^{2}}`, value: (2 * (k.v * k.t - k.s)) / (k.t * k.t) };

    return [a, initialFrom({ ...k, a: a.value })];
  },
  ut: (k) => {
    const sign = k.v < 0 ? -1 : 1;
    const root = Math.sqrt(k.v * k.v - 2 * k.a * k.s);
    const u: Solved = {
      symbol: 'u',
      equation: SQUARED_EQUATION,
      expression: '\\sqrt{v^{2} - 2as}',
      substituted: `${sign < 0 ? '-' : ''}\\sqrt{${p(k.v)}^{2} - 2 \\times ${p(k.a)} \\times ${p(k.s)}}`,
      value: sign * root,
      note: 'Taking u in the same direction as v (the other root is the opposite direction).',
    };
    const t: Solved = { symbol: 't', equation: VELOCITY_EQUATION, expression: '\\frac{v - u}{a}', substituted: `\\frac{${p(k.v)} - ${p(u.value)}}{${p(k.a)}}`, value: (k.v - u.value) / k.a };

    return [u, t];
  },
  us: (k) => {
    const u = initialFrom(k);

    return [u, displacementFromAverage({ ...k, u: u.value })];
  },
  va: (k) => {
    const a: Solved = { symbol: 'a', equation: DISPLACEMENT_EQUATION, expression: '\\frac{2(s - ut)}{t^{2}}', substituted: `\\frac{2(${p(k.s)} - ${p(k.u)} \\times ${p(k.t)})}{${p(k.t)}^{2}}`, value: (2 * (k.s - k.u * k.t)) / (k.t * k.t) };

    return [a, velocityFrom({ ...k, a: a.value })];
  },
  vt: (k) => {
    const t = timeFromQuadratic(k);

    return [t, velocityFrom({ ...k, t: t.value })];
  },
  vs: (k) => {
    const s: Solved = { symbol: 's', equation: DISPLACEMENT_EQUATION, expression: 'ut + \\frac{1}{2}at^{2}', substituted: `${p(k.u)} \\times ${p(k.t)} + \\frac{1}{2} \\times ${p(k.a)} \\times ${p(k.t)}^{2}`, value: k.u * k.t + 0.5 * k.a * k.t * k.t };

    return [velocityFrom(k), s];
  },
  at: (k) => {
    const t: Solved = { symbol: 't', equation: AVERAGE_EQUATION, expression: '\\frac{2s}{u + v}', substituted: `\\frac{2 \\times ${p(k.s)}}{${p(k.u)} + ${p(k.v)}}`, value: (2 * k.s) / (k.u + k.v) };

    return [t, accelerationFrom({ ...k, t: t.value })];
  },
  as: (k) => [accelerationFrom(k), displacementFromAverage(k)],
  ts: (k) => {
    const t: Solved = { symbol: 't', equation: VELOCITY_EQUATION, expression: '\\frac{v - u}{a}', substituted: `\\frac{${p(k.v)} - ${p(k.u)}}{${p(k.a)}}`, value: (k.v - k.u) / k.a };
    const s: Solved = { symbol: 's', equation: SQUARED_EQUATION, expression: '\\frac{v^{2} - u^{2}}{2a}', substituted: `\\frac{${p(k.v)}^{2} - ${p(k.u)}^{2}}{2 \\times ${p(k.a)}}`, value: (k.v * k.v - k.u * k.u) / (2 * k.a) };

    return [t, s];
  },
};

const solvedSteps = ({ symbol, equation, expression, substituted, value, note }: Solved, first: number): readonly SolverStep[] => {
  const unitTex = `\\,\\mathrm{${UNITS[symbol]}}`;
  const answer = `${symbol} = ${expression} = ${substituted} = ${f(value)}${unitTex}`;

  return [
    { title: `${first} · Choose the equation for ${symbol}.`, tex: equation },
    { title: `${first + 1} · Substitute and solve for ${symbol}.`, tex: note ? `${answer} \\quad \\text{(${note})}` : answer },
  ];
};

export const suvatSteps = (values: readonly number[]): readonly SolverStep[] | undefined => {
  const unknowns = SYMBOLS.filter((_symbol, index) => Number.isNaN(values[index] ?? NaN));
  const solveCase = CASES[unknowns.join('')];
  if (unknowns.length !== 2 || !solveCase) return undefined;

  const [u = NaN, v = NaN, a = NaN, t = NaN, s = NaN] = values;
  const known: Quantities = { u, v, a, t, s };
  const solved = solveCase(known);
  const isPhysical = solved.every(({ symbol, value }) => Number.isFinite(value) && (symbol !== 't' || value > 0)) && !(known.t <= 0);
  if (!isPhysical) return undefined;

  const [first, second] = solved;
  const answers = solved.map(({ symbol, value }) => `${symbol} = ${f(value)}\\,\\mathrm{${UNITS[symbol]}}`).join(', \\quad ');

  return [...solvedSteps(first, 1), ...solvedSteps(second, 3), { title: '5 · Answer.', tex: answers }];
};

export const SuvatSolver = () => <WorkedSolver fields={FIELDS} solve={suvatSteps} invalidText="Fill in exactly three of u, v, a, t and s; leave the other two blank." />;
