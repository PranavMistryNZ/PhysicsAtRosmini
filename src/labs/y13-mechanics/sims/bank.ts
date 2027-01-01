import { texNumber as n } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { G0 } from './mechCommon';

export const CAR_MASS = 1000;
/** Friction below this many newtons is shown as no friction. */
export const FRICTION_THRESHOLD = CAR_MASS * 0.05;
export const MAX_SPEED = 40;

export type BankParams = { readonly degrees: number; readonly v: number; readonly r: number };

export const radiansOf = (degrees: number) => (degrees * Math.PI) / 180;

/** Forces on the car. `friction` is positive when it acts down the slope. */
export const bankForces = (p: BankParams) => {
  const theta = radiansOf(p.degrees);
  const centripetal = (p.v * p.v) / p.r;

  return {
    centripetal,
    support: CAR_MASS * (G0 * Math.cos(theta) + centripetal * Math.sin(theta)),
    friction: CAR_MASS * (centripetal * Math.cos(theta) - G0 * Math.sin(theta)),
  };
};

export const designSpeed = (r: number, degrees: number) => Math.sqrt(r * G0 * Math.tan(radiansOf(degrees)));

const frictionText = (friction: number, v: number, v0: number) => {
  if (Math.abs(friction) < FRICTION_THRESHOLD) return `Your $v = ${n(v)}\\ \\text{m s}^{-1}$ is the design speed, so $f = 0$: the road only needs the support force.`;

  return friction > 0
    ? `Your $v = ${n(v)}\\ \\text{m s}^{-1}$ is faster than $${n(v0)}\\ \\text{m s}^{-1}$, so the car tends to slide up the slope. Friction acts **down** the slope: $f = ${n(friction)}\\ \\text{N}$.`
    : `Your $v = ${n(v)}\\ \\text{m s}^{-1}$ is slower than $${n(v0)}\\ \\text{m s}^{-1}$, so the car tends to slide down the slope. Friction acts **up** the slope: $f = ${n(-friction)}\\ \\text{N}$.`;
};

/** Exam working for a car on a banked curve. Friction appears only away from the design speed, which goes beyond the exam. */
export const bankWorking = (p: BankParams): WorkingStep[] => {
  const { centripetal, support, friction } = bankForces(p);
  const v0 = designSpeed(p.r, p.degrees);
  const theta = n(p.degrees);
  const isDesignSpeed = Math.abs(friction) < FRICTION_THRESHOLD;
  const resolveText = isDesignSpeed
    ? `Vertical: $N\\cos\\theta = mg$. Horizontal: $N\\sin\\theta = \\frac{mv^{2}}{r}$. Here $\\theta = ${theta}^{\\circ}$.`
    : `Vertical: $N\\cos\\theta + f\\sin\\theta = mg$. Horizontal: $N\\sin\\theta + f\\cos\\theta = \\frac{mv^{2}}{r}$. Here $\\theta = ${theta}^{\\circ}$ and $f$ is positive down the slope.`;
  const frictionStep = { title: 'Friction needed', text: `$\\mu \\ge \\frac{|f|}{N} = \\frac{${n(Math.abs(friction))}}{${n(support)}} = ${n(Math.abs(friction) / support)}$. A smaller $\\mu$ and the car skids.` };

  return [
    { title: 'Centripetal force needed', text: `$F_{c} = \\frac{mv^{2}}{r} = \\frac{${CAR_MASS} \\times ${n(p.v)}^{2}}{${n(p.r)}} = ${n(CAR_MASS * centripetal)}\\ \\text{N}$, horizontal and towards the centre of the curve.` },
    { title: 'Resolve the forces', text: resolveText },
    { title: 'Design speed', text: `With no friction, $N\\sin\\theta = \\frac{mv^{2}}{r}$ and $N\\cos\\theta = mg$, so $\\tan\\theta = \\frac{v^{2}}{rg}$. $v = \\sqrt{rg\\tan\\theta} = \\sqrt{${n(p.r)} \\times ${n(G0)} \\times \\tan ${theta}^{\\circ}} = ${n(v0)}\\ \\text{m s}^{-1}$. The mass cancels.` },
    { title: 'Your speed', text: frictionText(friction, p.v, v0) },
    { title: 'Support force', text: `$N = m(g\\cos\\theta + \\frac{v^{2}}{r}\\sin\\theta) = ${CAR_MASS} \\times (${n(G0)}\\cos ${theta}^{\\circ} + ${n(centripetal)}\\sin ${theta}^{\\circ}) = ${n(support)}\\ \\text{N}$.` },
    ...(isDesignSpeed ? [] : [frictionStep]),
  ];
};
