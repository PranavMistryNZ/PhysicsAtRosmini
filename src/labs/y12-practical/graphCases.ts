import { fitLine, transformById, type TransformId } from './plotter';

export type GraphCaseId = 'fall' | 'pend' | 'spring' | 'power' | 'wave' | 'ohm';

export type GraphCase = {
  readonly id: GraphCaseId;
  readonly buttonLabel: string;
  readonly name: string;
  readonly xName: string;
  readonly xUnit: string;
  readonly yName: string;
  readonly yUnit: string;
  readonly xs: readonly number[];
  readonly ys: readonly number[];
  readonly good: TransformId;
  readonly answerLabel: string;
  readonly answerFrom: (gradient: number) => number;
  readonly answerHint: string;
  /** Worked steps as text with $...$ maths. */
  readonly work: (gradient: number) => string;
};

/** A number as TeX in scientific form, for example 1.77 \times 10^{-3}. */
const sci = (value: number) => {
  const [mantissa, exponent] = Math.abs(value).toExponential(2).split('e');

  return `${value < 0 ? '-' : ''}${mantissa} \\times 10^{${Number(exponent)}}`;
};

const periodRoot = (gradient: number) => (2 * Math.PI / gradient) ** 2;

export const GRAPH_CASES: readonly GraphCase[] = [
  {
    id: 'fall',
    buttonLabel: 'Distance and time',
    name: 'Distance and time: d = ½at²',
    xName: 't',
    xUnit: 's',
    yName: 'd',
    yUnit: 'm',
    xs: [2, 4, 6, 8, 10, 12],
    ys: [0.007, 0.028, 0.062, 0.112, 0.176, 0.254],
    good: 'x2',
    answerLabel: 'Acceleration a (m s⁻²)',
    answerFrom: (gradient) => 2 * gradient,
    answerHint: 'Use a = 2 × gradient (the gradient is ½a).',
    work: (g) => `Step 4: $y = mx + c$ with $y = d$ and $x = t^{2}$, so the gradient is $m = \\tfrac{1}{2}a$. Step 12: $m = ${sci(g)}\\,\\mathrm{m\\,s^{-2}}$. Step 13: $a = 2 \\times ${sci(g)} = ${sci(2 * g)}\\,\\mathrm{m\\,s^{-2}}$.`,
  },
  {
    id: 'pend',
    buttonLabel: 'Pendulum',
    name: 'Pendulum: T = 2π√(L/g)',
    xName: 'L',
    xUnit: 'm',
    yName: 'T',
    yUnit: 's',
    xs: [0.1, 0.6, 1.1, 1.6, 2.1, 2.6, 3.1],
    ys: [0.63, 1.55, 2.1, 2.54, 2.91, 3.23, 3.53],
    good: 'sqrt',
    answerLabel: 'Gravitational field strength g (m s⁻²)',
    answerFrom: periodRoot,
    answerHint: 'Use g = (2π / gradient)².',
    work: (g) => `Step 4: $y = T$, $x = \\sqrt{L}$, so the gradient is $m = 2\\pi/\\sqrt{g}$. Step 12: $m = ${g.toFixed(3)}\\,\\mathrm{s\\,m^{-1/2}}$. Step 13: $g = \\left(\\dfrac{2\\pi}{${g.toFixed(3)}}\\right)^{2} = ${periodRoot(g).toFixed(2)}\\,\\mathrm{m\\,s^{-2}}$.`,
  },
  {
    id: 'spring',
    buttonLabel: 'Spring',
    name: 'Spring: T = 2π√(m/k)',
    xName: 'm',
    xUnit: 'kg',
    yName: 'T',
    yUnit: 's',
    xs: [0.1, 0.2, 0.65, 0.95, 1.5, 2.5, 4.5],
    ys: [0.08, 0.12, 0.21, 0.25, 0.32, 0.41, 0.55],
    good: 'sqrt',
    answerLabel: 'Spring constant k (N m⁻¹)',
    answerFrom: periodRoot,
    answerHint: 'Use k = (2π / gradient)².',
    work: (g) => `Step 4: $y = T$, $x = \\sqrt{m}$, so the gradient is $m = 2\\pi/\\sqrt{k}$. Step 12: $m = ${g.toFixed(3)}\\,\\mathrm{s\\,kg^{-1/2}}$. Step 13: $k = \\left(\\dfrac{2\\pi}{${g.toFixed(3)}}\\right)^{2} = ${periodRoot(g).toFixed(0)}\\,\\mathrm{N\\,m^{-1}}$.`,
  },
  {
    id: 'power',
    buttonLabel: 'Power and current',
    name: 'Current and power: P = I²R',
    xName: 'I',
    xUnit: 'A',
    yName: 'P',
    yUnit: 'W',
    xs: [2, 4, 6, 8, 10, 12],
    ys: [250, 1000, 2000, 4000, 6500, 9000],
    good: 'x2',
    answerLabel: 'Resistance R (Ω)',
    answerFrom: (gradient) => gradient,
    answerHint: 'The gradient is the resistance R.',
    work: (g) => `Step 4: $y = P$, $x = I^{2}$, so the gradient is $m = R$. Step 12: $m = ${g.toFixed(1)}\\,\\Omega$. Step 13: $R = ${g.toFixed(1)}\\,\\Omega$.`,
  },
  {
    id: 'wave',
    buttonLabel: 'Wave speed',
    name: 'Wavelength and frequency: v = fλ',
    xName: 'λ',
    xUnit: 'm',
    yName: 'f',
    yUnit: 'Hz',
    xs: [1.5, 2, 3, 4.5, 5, 6],
    ys: [220, 170, 110, 74, 66, 55],
    good: 'inv',
    answerLabel: 'Wave speed v (m s⁻¹)',
    answerFrom: (gradient) => gradient,
    answerHint: 'The gradient is the wave speed v.',
    work: (g) => `Step 4: $y = f$, $x = 1/\\lambda$, so the gradient is $m = v$. Step 12: $m = ${g.toFixed(0)}\\,\\mathrm{m\\,s^{-1}}$. Step 13: $v = ${g.toFixed(0)}\\,\\mathrm{m\\,s^{-1}}$.`,
  },
  {
    id: 'ohm',
    buttonLabel: "Ohm's law",
    name: 'Resistance and current: V = IR',
    xName: 'R',
    xUnit: 'Ω',
    yName: 'I',
    yUnit: 'A',
    xs: [20, 60, 100, 140, 180, 220, 260],
    ys: [0.6, 0.2, 0.12, 0.086, 0.068, 0.055, 0.046],
    good: 'inv',
    answerLabel: 'Supply voltage V (V)',
    answerFrom: (gradient) => gradient,
    answerHint: 'The gradient is the supply voltage V.',
    work: (g) => `Step 4: $y = I$, $x = 1/R$, so the gradient is $m = V$. Step 12: $m = ${g.toFixed(2)}\\,\\mathrm{V}$. Step 13: $V = ${g.toFixed(2)}\\,\\mathrm{V}$.`,
  },
];

export const graphCaseById = (id: GraphCaseId) => GRAPH_CASES.find((graphCase) => graphCase.id === id)!;

/** Least-squares line of y against the transformed x. */
export const fitCase = (graphCase: GraphCase, transform: TransformId) => {
  const { apply } = transformById(transform);

  return fitLine(
    graphCase.xs.map((x, index) => ({ X: apply(x), y: graphCase.ys[index]! })),
    false,
  )!;
};

/** The gradient of the best line once the data are linearised. */
export const expectedGradient = (graphCase: GraphCase) => fitCase(graphCase, graphCase.good).m;

const GRADIENT_TOLERANCE = 0.05;
const ANSWER_TOLERANCE = 0.02;

const isWithin = (value: number, target: number, tolerance: number) => Math.abs(value - target) / Math.abs(target) <= tolerance;

export const isGradientAccepted = (graphCase: GraphCase, typed: number) => isWithin(typed, expectedGradient(graphCase), GRADIENT_TOLERANCE);

/** The answer is worked from the typed gradient when there is one, else from the expected gradient. */
export const isAnswerAccepted = (graphCase: GraphCase, answer: number, typedGradient: number | undefined) =>
  isWithin(answer, graphCase.answerFrom(typedGradient ?? expectedGradient(graphCase)), ANSWER_TOLERANCE);
