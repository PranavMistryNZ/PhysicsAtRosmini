import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { texNumber } from '../../../simulation/texNumber';
import { G0, TAU } from './mechCommon';

export type Arrangement = 'single' | 'parallel' | 'series';
export type StartKind = 'drag' | 'bullet';
export type Form = 'cos' | 'sin';

export type SpringSetup = {
  readonly k1: number;
  readonly arrangement: Arrangement;
  /** Mass of the block, kg. */
  readonly blockMass: number;
  readonly vertical: boolean;
  readonly start: StartKind;
  /** Where the block is let go, m, signed. */
  readonly release: number;
  readonly bulletMass: number;
  readonly bulletSpeed: number;
};

/** The motion after the start: y = amp cos(wt) or amp sin(wt), y in m. */
export type Motion = {
  readonly k: number;
  /** Oscillating mass, kg: the block, plus the bullet once it is stuck in. */
  readonly mass: number;
  readonly w: number;
  readonly T: number;
  readonly amp: number;
  readonly form: Form;
  /** Speed of block and bullet just after the collision, m/s. Zero for a drag start. */
  readonly afterSpeed: number;
};

export type Moment = { readonly y: number; readonly v: number; readonly a: number };
export type Verdict = 'right' | 'degrees' | 'sign' | 'off';

export const MAX_RELEASE = 0.2;
const TOLERANCE = 0.06;
const AT_REST = 1e-3;

export const stiffness = (arrangement: Arrangement, k1: number) => (arrangement === 'parallel' ? 2 * k1 : arrangement === 'series' ? k1 / 2 : k1);

/** Momentum is conserved in the collision, then the kinetic energy becomes elastic energy: 1/2 (m+M) V^2 = 1/2 k A^2. */
export const bulletOutcome = (bulletMass: number, bulletSpeed: number, blockMass: number, k: number) => {
  const total = bulletMass + blockMass;
  const afterSpeed = (bulletMass * bulletSpeed) / total;

  return { total, afterSpeed, amplitude: afterSpeed * Math.sqrt(total / k) };
};

export const motionOf = (setup: SpringSetup): Motion => {
  const k = stiffness(setup.arrangement, setup.k1);
  if (setup.start === 'drag') {
    const mass = setup.blockMass;

    return { k, mass, w: Math.sqrt(k / mass), T: TAU * Math.sqrt(mass / k), amp: setup.release, form: 'cos', afterSpeed: 0 };
  }

  const { total, afterSpeed, amplitude } = bulletOutcome(setup.bulletMass, setup.bulletSpeed, setup.blockMass, k);

  return { k, mass: total, w: Math.sqrt(k / total), T: TAU * Math.sqrt(total / k), amp: amplitude, form: 'sin', afterSpeed };
};

const evaluate = (motion: Motion, angle: number): Moment => {
  const { amp, w, form } = motion;
  const y = form === 'cos' ? amp * Math.cos(angle) : amp * Math.sin(angle);
  const v = form === 'cos' ? -amp * w * Math.sin(angle) : amp * w * Math.cos(angle);

  return { y, v, a: -w * w * y };
};

export const momentAt = (motion: Motion, t: number) => evaluate(motion, motion.w * t);

/** What a calculator left in degrees mode gives for the same sum. */
export const degreesAnswer = (motion: Motion, t: number) => evaluate(motion, (motion.w * t * Math.PI) / 180);

const isNear = (guess: number, target: number, scale: number) => Math.abs(guess - target) <= TOLERANCE * scale;

const judge = (guess: number, exact: number, degrees: number, scale: number): Verdict => {
  if (isNear(guess, exact, scale)) return 'right';
  if (isNear(guess, degrees, scale)) return 'degrees';
  if (isNear(guess, -exact, scale)) return 'sign';

  return 'off';
};

/** Each guess is judged against the exact value, the degrees-mode value and the mirror image (wrong sign). */
export const checkPrediction = (motion: Motion, t: number, guess: Moment) => {
  const exact = momentAt(motion, t);
  const degrees = degreesAnswer(motion, t);
  const amp = Math.abs(motion.amp);

  return {
    y: judge(guess.y, exact.y, degrees.y, amp),
    v: judge(guess.v, exact.v, degrees.v, amp * motion.w),
    a: judge(guess.a, exact.a, degrees.a, amp * motion.w * motion.w),
  };
};

export const sideWord = (y: number, vertical: boolean) => {
  if (Math.abs(y) < AT_REST) return 'at equilibrium';
  if (vertical) return y > 0 ? 'above equilibrium' : 'below equilibrium';

  return y > 0 ? 'to the right of equilibrium' : 'to the left of equilibrium';
};

export const directionWord = (value: number, vertical: boolean) => {
  if (Math.abs(value) < AT_REST) return 'zero';
  if (vertical) return value > 0 ? 'up' : 'down';

  return value > 0 ? 'right' : 'left';
};

/** Stretch of a hanging spring at rest, m. */
export const hangingStretch = (mass: number, k: number) => (mass * G0) / k;

/** Elastic energy of a hanging spring with the block y above equilibrium: total extension = stretch - y. */
export const hangingEnergy = (mass: number, k: number, y: number) => 0.5 * k * (hangingStretch(mass, k) - y) ** 2;

const signOf = (value: number) => (value < 0 ? 'negative' : 'positive');

const f = (value: number) => texNumber(value, 3);

const stiffnessStep = (setup: SpringSetup, k: number) => {
  const k1 = f(setup.k1);
  if (setup.arrangement === 'parallel') return `In parallel the springs share the load, so $k = k_1 + k_2 = ${k1} + ${k1} = ${f(k)}\\ \\text{N m}^{-1}$.`;
  if (setup.arrangement === 'series') return `In series $\\dfrac{1}{k} = \\dfrac{1}{k_1} + \\dfrac{1}{k_2} = \\dfrac{2}{${k1}}$, so $k = ${f(k)}\\ \\text{N m}^{-1}$.`;

  return `One spring: $k = ${f(k)}\\ \\text{N m}^{-1}$.`;
};

const amplitudeStep = (setup: SpringSetup, motion: Motion) => {
  if (setup.start === 'drag') return `The block is pulled out and let go, so it starts at an extreme: $A = ${f(Math.abs(motion.amp))}\\ \\text{m}$ and $y = A\\cos\\omega t$.`;

  return `Momentum is conserved in the collision, $mu = (m+M)V$, so $V = \\dfrac{${f(setup.bulletMass)} \\times ${f(setup.bulletSpeed)}}{${f(motion.mass)}} = ${f(motion.afterSpeed)}\\ \\text{m s}^{-1}$. Then $\\tfrac{1}{2}(m+M)V^{2} = \\tfrac{1}{2}kA^{2}$ gives $A = V\\sqrt{(m+M)/k} = ${f(motion.amp)}\\ \\text{m}$. It starts at equilibrium, so $y = A\\sin\\omega t$.`;
};

export const springLabWorking = (setup: SpringSetup, t: number): WorkingStep[] => {
  const motion = motionOf(setup);
  const now = momentAt(motion, t);
  const amp = Math.abs(motion.amp);
  const yForm = motion.form === 'cos' ? 'A\\cos\\omega t' : 'A\\sin\\omega t';
  const vForm = motion.form === 'cos' ? '-A\\omega\\sin\\omega t' : 'A\\omega\\cos\\omega t';
  const steps: WorkingStep[] = [
    { title: 'Spring constant', text: stiffnessStep(setup, motion.k) },
    { title: 'Amplitude', text: amplitudeStep(setup, motion) },
    { title: 'Period, angular frequency and maximum speed', text: `$T = 2\\pi\\sqrt{m/k} = 2\\pi\\sqrt{\\dfrac{${f(motion.mass)}}{${f(motion.k)}}} = ${f(motion.T)}\\ \\text{s}$ and $\\omega = \\dfrac{2\\pi}{T} = ${f(motion.w)}\\ \\text{rad s}^{-1}$. Maximum speed $v_{\\text{max}} = A\\omega = ${f(amp)} \\times ${f(motion.w)} = ${f(amp * motion.w)}\\ \\text{m s}^{-1}$, at equilibrium.` },
    {
      title: 'y, v and a at the freeze time',
      text: `At $t = ${f(t)}\\ \\text{s}$, $\\omega t = ${f(motion.w * t)}$ rad. $y = ${yForm} = ${f(now.y)}\\ \\text{m}$, $v = ${vForm} = ${f(now.v)}\\ \\text{m s}^{-1}$, $a = -\\omega^{2}y = ${f(now.a)}\\ \\text{m s}^{-2}$.`,
    },
    {
      title: 'Signs in words',
      text: `y is ${signOf(now.y)}: **${sideWord(now.y, setup.vertical)}**. v is ${signOf(now.v)}: moving **${directionWord(now.v, setup.vertical)}**. a is ${signOf(now.a)}: pointing **${directionWord(now.a, setup.vertical)}**, back towards equilibrium.`,
    },
  ];
  if (setup.vertical) {
    const stretch = hangingStretch(motion.mass, motion.k);
    steps.push({
      title: 'Hanging spring',
      text: `Stretch at rest $e = mg/k = \\dfrac{${f(motion.mass)} \\times ${f(G0)}}{${f(motion.k)}} = ${f(stretch)}\\ \\text{m}$. Total extension now $= e - y = ${f(stretch - now.y)}\\ \\text{m}$, so $E_p = \\tfrac{1}{2}k(\\text{extension})^{2} = ${f(hangingEnergy(motion.mass, motion.k, now.y))}\\ \\text{J}$.`,
    });
  }
  steps.push({ title: 'Exam tip', text: 'Calculator in **radians**. In degrees mode $\\omega t$ is read as degrees and every answer is wrong. Give the side and the direction in words.' });

  return steps;
};
