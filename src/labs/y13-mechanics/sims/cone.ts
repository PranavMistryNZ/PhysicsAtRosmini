import { texNumber as n } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { G0, TAU } from './mechCommon';

export type ConeParams = { readonly length: number; readonly degrees: number; readonly m: number };

export const coneRadians = (degrees: number) => (degrees * Math.PI) / 180;

export const coneMotion = (p: ConeParams) => {
  const theta = coneRadians(p.degrees);
  const radius = p.length * Math.sin(theta);
  const period = TAU * Math.sqrt((p.length * Math.cos(theta)) / G0);

  return {
    radius,
    period,
    speed: (TAU * radius) / period,
    tension: (p.m * G0) / Math.cos(theta),
    net: p.m * G0 * Math.tan(theta),
    omega: TAU / period,
  };
};

/** Exam working for a conical pendulum at the string length, angle and mass chosen. */
export const coneWorking = (p: ConeParams): WorkingStep[] => {
  const d = coneMotion(p);
  const theta = n(p.degrees);
  const weight = p.m * G0;

  return [
    { title: 'Weight and tension', text: `Weight $mg = ${n(p.m)} \\times ${n(G0)} = ${n(weight)}\\ \\text{N}$ down. Tension $T$ acts along the string, at $\\theta = ${theta}^{\\circ}$ to the vertical.` },
    { title: 'Vertical: no acceleration', text: `$T\\cos\\theta = mg$, so $T = \\frac{mg}{\\cos\\theta} = \\frac{${n(weight)}}{\\cos ${theta}^{\\circ}} = ${n(d.tension)}\\ \\text{N}$.` },
    { title: 'Horizontal: the net force', text: `$T\\sin\\theta = \\frac{mv^{2}}{r} = ${n(d.tension)} \\times \\sin ${theta}^{\\circ} = ${n(d.net)}\\ \\text{N}$ towards the centre. Dividing by the vertical equation: $\\tan\\theta = \\frac{v^{2}}{rg}$.` },
    { title: 'Radius', text: `$r = L\\sin\\theta = ${n(p.length)} \\times \\sin ${theta}^{\\circ} = ${n(d.radius)}\\ \\text{m}$.` },
    { title: 'Speed', text: `$v = \\sqrt{rg\\tan\\theta} = \\sqrt{${n(d.radius)} \\times ${n(G0)} \\times \\tan ${theta}^{\\circ}} = ${n(d.speed)}\\ \\text{m s}^{-1}$.` },
    { title: 'Period', text: `$T_{\\text{period}} = \\frac{2\\pi r}{v} = \\frac{2\\pi \\times ${n(d.radius)}}{${n(d.speed)}} = ${n(d.period)}\\ \\text{s}$. The mass cancels, so only $L$ and $\\theta$ change the motion.` },
  ];
};
