import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { TAU } from './mechCommon';

export const DISC_MASS = 2;
export const DISC_RADIUS = 0.15;
export const RPM_PRESETS = [33, 45, 78] as const;
const SECONDS_PER_MINUTE = 60;
const DISC_FACTOR = 0.5;

/** `needleRadius` and `massRadius` are undefined while that item is off the disc. */
export type TurntableParams = {
  readonly rpm: number;
  readonly spinUpSeconds: number;
  readonly needleForce: number;
  readonly massKg: number;
  readonly needleRadius: number | undefined;
  readonly massRadius: number | undefined;
};
export type MotorPhase = 'off' | 'spinup' | 'hold';
/** `w` is the angular velocity while the motor drives the disc; `L` is the angular momentum while it is off. */
export type TurntableRun = { th: number; w: number; L: number; t: number; phase: MotorPhase };

export const newRun = (): TurntableRun => ({ th: 0, w: 0, L: 0, t: 0, phase: 'off' });

export const omegaOfRpm = (rpm: number) => (rpm * TAU) / SECONDS_PER_MINUTE;

export const discInertia = DISC_FACTOR * DISC_MASS * DISC_RADIUS * DISC_RADIUS;

export const inertiaOf = (p: TurntableParams) => discInertia + (p.massRadius === undefined ? 0 : p.massKg * p.massRadius * p.massRadius);

/** The needle's friction force F acts at its radius r, so the counter-torque grows with r. */
export const frictionTorque = (p: TurntableParams) => (p.needleRadius === undefined ? 0 : p.needleForce * p.needleRadius);

export const spinUpAlpha = (p: TurntableParams) => omegaOfRpm(p.rpm) / p.spinUpSeconds;

export const omegaNow = (run: TurntableRun, p: TurntableParams) => (run.phase === 'off' ? run.L / inertiaOf(p) : run.w);

export const motorTorque = (run: TurntableRun, p: TurntableParams) => {
  if (run.phase === 'spinup') return inertiaOf(p) * spinUpAlpha(p) + frictionTorque(p);

  return run.phase === 'hold' ? frictionTorque(p) : 0;
};

export const startMotor = (run: TurntableRun) => {
  Object.assign(run, { phase: 'spinup' satisfies MotorPhase, w: 0, t: 0 });

  return run;
};

/** Motor off: the disc keeps the angular momentum it has, so a later change of I changes omega. */
export const stopMotor = (run: TurntableRun, p: TurntableParams) => {
  Object.assign(run, { L: inertiaOf(p) * run.w, phase: 'off' satisfies MotorPhase });

  return run;
};

export const advance = (run: TurntableRun, p: TurntableParams, seconds: number) => {
  const target = omegaOfRpm(p.rpm);
  if (run.phase === 'spinup') {
    run.t += seconds;
    run.w = Math.min(target, spinUpAlpha(p) * run.t);
    if (run.t >= p.spinUpSeconds) run.phase = 'hold';
  } else if (run.phase === 'hold') run.w = target;
  else run.L = Math.max(0, run.L - frictionTorque(p) * seconds);

  run.w = omegaNow(run, p);
  run.th += run.w * seconds;
};

/** Exam working for the set speed and the items now on the disc. */
export const turntableWorking = (p: TurntableParams): WorkingStep[] => {
  const omega = omegaOfRpm(p.rpm);
  const alpha = spinUpAlpha(p);
  const inertia = inertiaOf(p);
  const friction = frictionTorque(p);
  const angle = (alpha * p.spinUpSeconds * p.spinUpSeconds) / 2;
  const withMass = p.massRadius !== undefined;
  const momentum = discInertia * omega;
  const slowed = momentum / inertia;
  const massText = ` + ${texNumber(p.massKg)} \\times ${texNumber(p.massRadius ?? 0)}^{2}`;

  return [
    { title: 'Omega from rpm', text: `$\\omega = \\dfrac{${texNumber(p.rpm)} \\times 2\\pi}{60} = ${texNumber(omega)}\\,\\mathrm{rad\\,s^{-1}}$.` },
    { title: 'Rotational inertia', text: `$I = \\tfrac{1}{2}MR^{2} = \\tfrac{1}{2} \\times ${texNumber(DISC_MASS)} \\times ${texNumber(DISC_RADIUS)}^{2} = ${texNumber(discInertia)}\\,\\mathrm{kg\\,m^{2}}$ for the disc${withMass ? `. Add the small mass: $I = ${texNumber(discInertia)}${massText} = ${texNumber(inertia)}\\,\\mathrm{kg\\,m^{2}}$` : ''}.` },
    { title: 'Kinetic energy', text: `$E_k = \\tfrac{1}{2}I\\omega^{2} = \\tfrac{1}{2} \\times ${texNumber(inertia)} \\times ${texNumber(omega)}^{2} = ${texNumber(0.5 * inertia * omega * omega)}\\,\\mathrm{J}$ and $L = I\\omega = ${texNumber(inertia * omega)}\\,\\mathrm{kg\\,m^{2}\\,s^{-1}}$.` },
    {
      title: 'Spin-up',
      text: `$\\omega_f = \\omega_i + \\alpha t$ with $\\omega_i = 0$: $\\alpha = \\dfrac{${texNumber(omega)}}{${texNumber(p.spinUpSeconds)}} = ${texNumber(alpha)}\\,\\mathrm{rad\\,s^{-2}}$. Turns made: $\\theta = \\tfrac{1}{2}\\alpha t^{2} = ${texNumber(angle)}\\,\\mathrm{rad} = ${texNumber(angle / TAU)}$ turns.`,
    },
    {
      title: 'Motor torque',
      text: `$\\tau_{\\text{net}} = I\\alpha = ${texNumber(inertia * alpha)}\\,\\mathrm{N\\,m}$. The needle's counter-torque is $\\tau_f = Fr = ${texNumber(friction)}\\,\\mathrm{N\\,m}$, so the motor must give $\\tau_{\\text{motor}} = I\\alpha + \\tau_f = ${texNumber(inertia * alpha + friction)}\\,\\mathrm{N\\,m}$. The same $F$ at a larger $r$ means a larger $\\tau_f$ and more motor torque for the same time.`,
    },
    {
      title: 'Added mass, motor off',
      text: withMass
        ? `No external torque, so $I_1\\omega_1 = I_2\\omega_2$: $\\omega_2 = \\dfrac{${texNumber(discInertia)} \\times ${texNumber(omega)}}{${texNumber(inertia)}} = ${texNumber(slowed)}\\,\\mathrm{rad\\,s^{-1}}$ (a drop of $${texNumber(omega - slowed)}$), because $I$ grew.`
        : 'Drag the small mass onto the disc with the motor off: $I$ grows by $mr^{2}$, $L = I\\omega$ stays the same, so $\\omega$ falls.',
    },
    { title: 'Exam tip', text: 'Convert rpm to rad s$^{-1}$ before using $\\tfrac{1}{2}I\\omega^{2}$. Torque from a force is $F r$ with $r$ measured from the axis.' },
  ];
};
