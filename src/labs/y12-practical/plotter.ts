import { texNumber } from '../../simulation/texNumber';

export type TransformId = 'x' | 'x2' | 'sqrt' | 'inv' | 'inv2' | 'invsqrt';

export type Transform = {
  readonly id: TransformId;
  readonly label: string;
  readonly apply: (x: number) => number;
  /** TeX for the transformed x quantity, given the x name. */
  readonly tex: (name: string) => string;
  /** The unit of the transformed x, given the x unit. */
  readonly unit: (unit: string) => string;
  /** The unit of the gradient, given the y and x units. */
  readonly gradientUnit: (yUnit: string, xUnit: string) => string;
};

export const TRANSFORMS: readonly Transform[] = [
  { id: 'x', label: 'x', apply: (x) => x, tex: (n) => n, unit: (u) => u, gradientUnit: (yu, u) => (u ? `${yu} ${u}⁻¹` : yu) },
  { id: 'x2', label: 'x²', apply: (x) => x * x, tex: (n) => `${n}^{2}`, unit: (u) => (u ? `${u}²` : ''), gradientUnit: (yu, u) => (u ? `${yu} ${u}⁻²` : yu) },
  { id: 'sqrt', label: '√x', apply: (x) => Math.sqrt(x), tex: (n) => `\\sqrt{${n}}`, unit: (u) => (u ? `√${u}` : ''), gradientUnit: (yu, u) => (u ? `${yu} ${u}⁻½` : yu) },
  { id: 'inv', label: '1/x', apply: (x) => 1 / x, tex: (n) => `\\frac{1}{${n}}`, unit: (u) => (u ? `${u}⁻¹` : ''), gradientUnit: (yu, u) => (u ? `${yu} ${u}` : yu) },
  { id: 'inv2', label: '1/x²', apply: (x) => 1 / (x * x), tex: (n) => `\\frac{1}{${n}^{2}}`, unit: (u) => (u ? `${u}⁻²` : ''), gradientUnit: (yu, u) => (u ? `${yu} ${u}²` : yu) },
  { id: 'invsqrt', label: '1/√x', apply: (x) => 1 / Math.sqrt(x), tex: (n) => `\\frac{1}{\\sqrt{${n}}}`, unit: (u) => (u ? `${u}⁻½` : ''), gradientUnit: (yu, u) => (u ? `${yu} ${u}½` : yu) },
];

const LABEL_FORMS: Readonly<Record<TransformId, (name: string) => string>> = {
  x: (n) => n,
  x2: (n) => `${n}²`,
  sqrt: (n) => `√${n}`,
  inv: (n) => `1/${n}`,
  inv2: (n) => `1/${n}²`,
  invsqrt: (n) => `1/√${n}`,
};

/** The transformed quantity as plain text, for example 1/d². */
export const transformedLabel = (id: TransformId, name: string) => LABEL_FORMS[id](name);

/** The five transformations the non-linear labs offer. */
export const NONLINEAR_TRANSFORMS = TRANSFORMS.filter((transform) => transform.id !== 'invsqrt');

export const transformById = (id: TransformId) => TRANSFORMS.find((transform) => transform.id === id) ?? TRANSFORMS[0]!;

export type PlotPreset = {
  readonly name: string;
  readonly xName: string;
  readonly xUnit: string;
  readonly yName: string;
  readonly yUnit: string;
  readonly x: readonly number[];
  readonly y: readonly number[];
  /** The transformation that straightens the data. */
  readonly transform: TransformId;
  readonly hint?: string;
};

export const PRESETS: Readonly<Record<string, PlotPreset>> = {
  own: { name: 'Your own data', xName: 'x', xUnit: '', yName: 'y', yUnit: '', x: [], y: [], transform: 'x' },
  q1: { name: 'Q1 · weight against mass', xName: 'm', xUnit: 'kg', yName: 'F_{w}', yUnit: 'N', x: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3], y: [0, 0.5, 1.05, 1.4, 1.98, 2.6, 3.11], transform: 'x', hint: 'Theory $F_{w} = a \\times m$: the gradient is the acceleration due to gravity.' },
  q2: { name: 'Q2 · mass against volume', xName: 'V', xUnit: 'mL', yName: 'm', yUnit: 'g', x: [4.5, 9, 13, 17.5, 22, 26.5], y: [50, 100, 150, 200, 250, 300], transform: 'x', hint: 'Theory $m = \\rho V$: the gradient is the density (1 mL = 1 cm³).' },
  q3: { name: 'Q3 · voltage against current', xName: 'I', xUnit: 'A', yName: 'V', yUnit: 'V', x: [0, 0.097, 0.18, 0.3, 0.39, 0.48, 0.59, 0.67, 0.78], y: [0, 1, 2, 3, 4, 5, 6, 7, 8], transform: 'x', hint: 'Theory $V = RI$: the gradient is the resistance.' },
  q4: { name: 'Q4 · resistance against length', xName: 'L', xUnit: 'm', yName: 'R', yUnit: 'Ω', x: [0.15, 0.3, 0.45, 0.6, 0.75, 0.9], y: [1.8, 3.3, 4.75, 6.4, 7.9, 9.9], transform: 'x', hint: 'Theory $R = \\frac{\\rho}{A}L$: the gradient is $\\frac{\\rho}{A}$.' },
  q5: { name: 'Q5 · force against extension', xName: 'x', xUnit: 'm', yName: 'F', yUnit: 'N', x: [0, 0.02, 0.041, 0.059, 0.08, 0.101, 0.119, 0.14], y: [0, 0.49, 0.98, 1.47, 1.96, 2.45, 2.94, 3.43], transform: 'x', hint: 'Theory $F = kx$: the gradient is the spring constant.' },
  q6: { name: 'Q6 · power against current', xName: 'I', xUnit: 'A', yName: 'P', yUnit: 'W', x: [0, 1, 2, 3, 4, 5, 6], y: [0, 100, 400, 900, 1600, 2500, 3600], transform: 'x2', hint: 'Theory $P = RI^{2}$.' },
  q7: { name: 'Q7 · force against radius', xName: 'r', xUnit: 'm', yName: 'F', yUnit: 'N', x: [1, 2, 3, 4, 5, 6], y: [38.4, 19.2, 12.8, 9.6, 7.68, 6.4], transform: 'inv', hint: 'Theory $F_{c} = \\frac{mv^{2}}{r}$, with v = 4.0 m s⁻¹.' },
  q8: { name: 'Q8 · pendulum period against length', xName: 'l', xUnit: 'm', yName: 'T', yUnit: 's', x: [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2], y: [0, 0.89, 1.25, 1.53, 1.77, 1.98, 2.17], transform: 'sqrt', hint: 'Theory $T = \\frac{2\\pi}{\\sqrt{g}}\\sqrt{l}$.' },
  q9: { name: 'Q9 · spring energy against compression', xName: 'x', xUnit: 'm', yName: 'E_{p}', yUnit: 'J', x: [0, 0.2, 0.4, 0.6, 0.8], y: [0, 0.508, 2.032, 4.572, 8.128], transform: 'x2', hint: 'Theory $E_{p} = \\tfrac{1}{2}kx^{2}$.' },
  q10: { name: 'Q10 · acceleration against period', xName: 'T', xUnit: 's', yName: 'a', yUnit: 'm s⁻²', x: [0.2, 0.3, 0.4, 0.6, 0.8, 1, 1.2], y: [400, 177, 100, 44, 25, 16, 11], transform: 'inv2', hint: 'Theory $a = \\frac{4\\pi^{2}r}{T^{2}}$.' },
  trolley: { name: 'Worked example · trolley time against distance', xName: 'd', xUnit: 'm', yName: 't', yUnit: 's', x: [0, 0.2, 0.4, 0.6, 0.8, 1], y: [0, 0.868, 1.25, 1.53, 1.792, 2.008], transform: 'sqrt', hint: 'Theory $t = \\sqrt{\\frac{2}{a}}\\sqrt{d}$.' },
  hw1: { name: 'Homework 1 · intensity against distance', xName: 'd', xUnit: 'm', yName: 'I', yUnit: 'W m⁻²', x: [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8], y: [200, 90, 50, 32, 22, 16, 12], transform: 'inv2', hint: 'Theory $I = \\frac{P}{4\\pi} \\times \\frac{1}{d^{2}}$.' },
  hw2: { name: 'Homework 2 · speed against force', xName: 'F_{c}', xUnit: 'N', yName: 'v', yUnit: 'm s⁻¹', x: [0.49, 0.98, 1.47, 1.96, 2.45], y: [1.99, 4.27, 6.04, 7.52, 8.36], transform: 'sqrt', hint: 'Theory $v = \\sqrt{\\frac{r}{m}}\\sqrt{F_{c}}$, r = 0.37 m. Untick the first row to leave out the odd point.' },
  donow: { name: 'Excellence skills · trolley on 4 books', xName: 'd', xUnit: 'm', yName: 't', yUnit: 's', x: [0, 0.2, 0.4, 0.6, 0.8, 1], y: [0, 0.68, 1.1, 1.36, 1.63, 1.8], transform: 'sqrt', hint: 'Theory $t = \\sqrt{\\frac{2}{a}}\\sqrt{d}$.' },
  pole: { name: 'Pole vaulter · bend against height', xName: 'h', xUnit: 'm', yName: 'd', yUnit: 'm', x: [0.05, 0.07, 0.09, 0.11, 0.13, 0.15], y: [0.018, 0.033, 0.057, 0.083, 0.118, 0.155], transform: 'x2', hint: 'Theory $d = \\frac{k}{\\pi r^{2}}h^{2}$.' },
};

export type FitPoint = { readonly X: number; readonly y: number };
export type Fit = { readonly m: number; readonly c: number; readonly r2: number };

/** Least squares line, through the origin when asked. Absent when it cannot be fitted. */
export const fitLine = (points: readonly FitPoint[], throughOrigin: boolean): Fit | undefined => {
  const count = points.length;
  if (count < 2) return undefined;

  const sum = (pick: (point: FitPoint) => number) => points.reduce((total, point) => total + pick(point), 0);
  const meanY = sum((p) => p.y) / count;
  let m: number;
  let c = 0;

  if (throughOrigin) {
    const sxx = sum((p) => p.X * p.X);
    if (!sxx) return undefined;
    m = sum((p) => p.X * p.y) / sxx;
  } else {
    const meanX = sum((p) => p.X) / count;
    const sxx = sum((p) => (p.X - meanX) ** 2);
    if (!sxx) return undefined;
    m = sum((p) => (p.X - meanX) * (p.y - meanY)) / sxx;
    c = meanY - m * meanX;
  }

  const sst = sum((p) => (p.y - meanY) ** 2);
  const sse = sum((p) => (p.y - m * p.X - c) ** 2);

  return { m, c, r2: sst ? 1 - sse / sst : 1 };
};

export type Verdict = { readonly tone: 'ok' | 'info' | 'bad'; readonly text: string };

export const verdictFor = (fit: Fit | undefined, transform: TransformId): Verdict => {
  if (!fit) return { tone: 'info', text: 'Enter at least two points.' };
  if (fit.r2 >= 0.995) return { tone: 'ok', text: transform === 'x' ? 'Already a straight line: y is proportional to x.' : 'Straight: this transformation works.' };
  if (fit.r2 >= 0.98) return { tone: 'info', text: 'Nearly straight. Look for an odd point, or try a different transformation.' };

  return { tone: 'bad', text: 'Still curved. Try another transformation.' };
};

/** Axis limits that start at zero (or below) and leave a margin above the largest value. */
export const plotRange = (values: readonly number[]): readonly [number, number] => {
  const low = Math.min(0, ...values);
  const high = Math.max(...values);

  return [low, high > low ? high * 1.08 - low * 0.08 : low + 1];
};

/** Axis label from a TeX-style name such as F_{w} and a unit. */
export const axisLabel = (name: string, unit: string) => name.replace(/[{}\\]/g, '').replace(/_/g, '') + (unit ? ` [${unit}]` : '');

const TEX_NAME = /^[\p{L}0-9]*(_\{[\p{L}0-9]+\}|_[\p{L}0-9])?$/u;

/** A typed quantity name that is safe inside TeX: letters with an optional subscript, otherwise letters and digits only. */
export const texName = (name: string) => (TEX_NAME.test(name) ? name : name.replace(/[^\p{L}0-9]/gu, ''));

/** The fitted equation as TeX, for example y = 2.5 x + 1. */
export const equationTex = (fit: Fit, yName: string, xTex: string, throughOrigin: boolean) => {
  const slope = `${yName} = ${texNumber(fit.m)}\\,${xTex}`;
  if (throughOrigin || Math.abs(fit.c) < 1e-12) return slope;

  return `${slope} ${fit.c < 0 ? '-' : '+'} ${texNumber(Math.abs(fit.c))}`;
};

/** Rounds a step up to 1, 2, 2.5 or 5 times a power of ten that gives about the wanted number of steps. */
export const niceStep = (span: number, wanted: number) => {
  const rough = span / wanted;
  const power = Math.pow(10, Math.floor(Math.log10(rough)));
  const mantissa = rough / power;

  const step = [1, 2, 5].find((candidate) => mantissa <= candidate) ?? 10;

  return step * power;
};
