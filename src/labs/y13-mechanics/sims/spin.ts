import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { TAU } from './mechCommon';

/** Rotational inertia of the skater's body and legs about the spin axis, without the arms. */
export const BODY_INERTIA = 1.0;
/** Each arm is modelled as this mass at the hand's distance from the axis. */
export const ARM_KG = 2.5;
export const WEIGHT_KG = 2;
export const MIN_REACH = 0.15;
export const MAX_REACH = 0.8;
/** How fast the hands move in or out, in m per sim second. */
const ARM_SPEED = 0.8;

/** `startRevs` is the spin in turns per second with the arms fully out, which fixes L. */
export type SkaterParams = { readonly startRevs: number; readonly hasWeights: boolean };
/** `reach` is the hand's distance from the axis now; the hands move towards `target`. */
export type SkaterRun = { reach: number; target: number; turn: number };

export const newRun = (): SkaterRun => ({ reach: MAX_REACH, target: MAX_REACH, turn: 0 });

const handKg = (p: SkaterParams) => ARM_KG + (p.hasWeights ? WEIGHT_KG : 0);

export const inertiaAt = (reach: number, p: SkaterParams) => BODY_INERTIA + 2 * handKg(p) * reach * reach;

/** No external torque about the axis (ice friction ignored), so L is set once by the arms-out spin. */
export const angularMomentumOf = (p: SkaterParams) => inertiaAt(MAX_REACH, p) * p.startRevs * TAU;

export const omegaAt = (reach: number, p: SkaterParams) => angularMomentumOf(p) / inertiaAt(reach, p);

export const kineticAt = (reach: number, p: SkaterParams) => 0.5 * inertiaAt(reach, p) * omegaAt(reach, p) ** 2;

export const advance = (run: SkaterRun, p: SkaterParams, seconds: number) => {
  const gap = run.target - run.reach;
  const step = Math.min(Math.abs(gap), ARM_SPEED * seconds);
  run.reach += Math.sign(gap) * step;
  run.turn = (run.turn + omegaAt(run.reach, p) * seconds) % TAU;
};

/** Exam working from arms out to the hands at `reach`. */
export const skaterWorking = (reach: number, p: SkaterParams): WorkingStep[] => {
  const kg = handKg(p);
  const inertiaOut = inertiaAt(MAX_REACH, p);
  const inertiaNow = inertiaAt(reach, p);
  const omegaOut = p.startRevs * TAU;
  const omegaNow = omegaAt(reach, p);
  const momentum = angularMomentumOf(p);
  const kineticOut = kineticAt(MAX_REACH, p);
  const kineticNow = kineticAt(reach, p);
  const armsText = (r: number) => `${texNumber(BODY_INERTIA)} + 2 \\times ${texNumber(kg)} \\times ${texNumber(r)}^{2}`;

  return [
    { title: 'Omega from turns per second', text: `$\\omega_1 = 2\\pi f = 2\\pi \\times ${texNumber(p.startRevs)} = ${texNumber(omegaOut)}\\,\\mathrm{rad\\,s^{-1}}$ with the arms out.` },
    {
      title: 'Rotational inertia',
      text: `Body plus two arms of $${texNumber(kg)}\\,\\mathrm{kg}$ at the hands: $I = I_{\\text{body}} + 2mr^{2}$. Arms out: $I_1 = ${armsText(MAX_REACH)} = ${texNumber(inertiaOut)}\\,\\mathrm{kg\\,m^{2}}$. Now: $I_2 = ${armsText(reach)} = ${texNumber(inertiaNow)}\\,\\mathrm{kg\\,m^{2}}$.`,
    },
    {
      title: 'Conservation of angular momentum',
      text: `No external torque, so $L = I_1\\omega_1 = ${texNumber(momentum)}\\,\\mathrm{kg\\,m^{2}\\,s^{-1}}$ stays the same. $\\omega_2 = \\dfrac{L}{I_2} = \\dfrac{${texNumber(momentum)}}{${texNumber(inertiaNow)}} = ${texNumber(omegaNow)}\\,\\mathrm{rad\\,s^{-1}} = ${texNumber(omegaNow / TAU)}$ turns per second.`,
    },
    {
      title: 'Kinetic energy',
      text: `Arms out: $\\tfrac{1}{2}I_1\\omega_1^{2} = ${texNumber(kineticOut)}\\,\\mathrm{J}$. Now: $\\tfrac{1}{2}I_2\\omega_2^{2} = ${texNumber(kineticNow)}\\,\\mathrm{J}$. The skater's muscles did $${texNumber(kineticNow - kineticOut)}\\,\\mathrm{J}$ of work pulling the arms in against their tendency to fly outwards.`,
    },
    { title: 'Exam words', text: 'Pulling the arms in moves mass closer to the axis, so $I$ falls. With no external torque $L = I\\omega$ is conserved, so $\\omega$ rises. $E_k = \\dfrac{L^{2}}{2I}$ rises too: the extra energy comes from the work the skater does, so kinetic energy is not conserved.' },
  ];
};
