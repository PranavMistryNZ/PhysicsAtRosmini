import { fmt } from '../../../simulation/format';
import { texNumber } from '../../../simulation/texNumber';
import type { Verdict } from './superpositionMaths';

export type Material = { readonly name: string; readonly index: number };

export const MATERIALS: readonly Material[] = [
  { name: 'Air', index: 1.0 },
  { name: 'Water', index: 1.33 },
  { name: 'Glass', index: 1.5 },
  { name: 'Diamond', index: 2.42 },
];

export const LIGHT_SPEED = 3e8;
const RADIANS_PER_DEGREE = Math.PI / 180;
const DEGREES_PER_RADIAN = 180 / Math.PI;

export type Refraction = {
  readonly n1: number;
  readonly n2: number;
  readonly incidence: number;
  readonly isTotalInternal: boolean;
  /** Angle of refraction in degrees, undefined under total internal reflection. */
  readonly refraction: number | undefined;
  /** Critical angle in degrees, undefined when n1 is not bigger than n2. */
  readonly critical: number | undefined;
  readonly sineRatio: number;
};

export const refract = (n1: number, n2: number, incidence: number): Refraction => {
  const sineRatio = (n1 * Math.sin(incidence * RADIANS_PER_DEGREE)) / n2;
  const isTotalInternal = sineRatio > 1;

  return {
    n1,
    n2,
    incidence,
    isTotalInternal,
    refraction: isTotalInternal ? undefined : Math.asin(sineRatio) * DEGREES_PER_RADIAN,
    critical: n1 > n2 ? Math.asin(n2 / n1) * DEGREES_PER_RADIAN : undefined,
    sineRatio,
  };
};

export const refractionVerdict = ({ n1, n2, incidence, isTotalInternal, critical }: Refraction, topName: string): Verdict => {
  if (isTotalInternal) {
    return { severity: 'error', text: `Total internal reflection: ${incidence}° is bigger than the critical angle (${fmt(critical ?? 0, 3)}°), so all the light reflects back into the ${topName.toLowerCase()}.` };
  }
  if (incidence === 0) return { severity: 'info', text: 'Along the normal the light changes speed but does not bend.' };
  if (n2 > n1) return { severity: 'success', text: 'Fast to slow: the light slows down, so it bends towards the normal.' };
  if (n2 < n1) {
    const hint = critical === undefined ? '' : ` Increase the angle past ${fmt(critical, 3)}° for total internal reflection.`;

    return { severity: 'success', text: `Slow to fast: the light speeds up, so it bends away from the normal.${hint}` };
  }

  return { severity: 'info', text: 'Same refractive index: no change of speed, so no bending.' };
};

export const refractionEquation = ({ n1, n2, incidence, isTotalInternal, refraction, sineRatio }: Refraction) => {
  const ratio = texNumber(sineRatio, 3);
  const isRefracted = !isTotalInternal && refraction !== undefined;
  const lines = [`\\sin\\theta_{2} &= \\frac{n_{1}\\sin\\theta_{1}}{n_{2}}`, `&= \\frac{${n1.toFixed(2)} \\sin ${incidence}^\\circ}{${n2.toFixed(2)}}`, isRefracted ? `&= ${ratio}` : `&= ${ratio} > 1`];
  if (isRefracted) lines.push(`\\theta_{2} &= ${texNumber(refraction, 3)}^\\circ`);

  // The & before each = lines the = signs up.
  return `\\begin{aligned} ${lines.join(' \\\\ ')} \\end{aligned}`;
};
