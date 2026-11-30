import { signed } from './signed';

export type Journey = { readonly vi: number; readonly a: number; readonly duration: number };

export const positionAt = ({ vi, a }: Journey, t: number) => vi * t + 0.5 * a * t * t;
export const velocityAt = ({ vi, a }: Journey, t: number) => vi + a * t;
/** When the rover stops and reverses, or -1 when it never turns round. */
export const turnTime = ({ vi, a }: Journey) => (a === 0 ? -1 : -vi / a);

export const distanceAt = (journey: Journey, t: number) => {
  const turn = turnTime(journey);

  return turn > 0 && turn < t ? Math.abs(positionAt(journey, turn)) + Math.abs(positionAt(journey, t) - positionAt(journey, turn)) : Math.abs(positionAt(journey, t));
};

const texMinus = (text: string) => text.replace('−', '-');

export const graphNote = (journey: Journey) => {
  const { vi, a, duration } = journey;
  const turn = turnTime(journey);
  if (vi === 0 && a === 0) return 'Parked: displacement and velocity both stay at zero, so both graphs are flat lines along the time axis.';
  if (a === 0) return `Constant velocity: the d–t graph is a straight line with gradient ${signed(vi, 0, true)} m s⁻¹, and the v–t graph is flat because the acceleration is zero.`;
  if (turn > 0 && turn < duration) {
    return `The rover stops at $t = ${signed(turn, 1)}\\,\\mathrm{s}$ and reverses. At that instant the d–t graph has a turning point (gradient zero) and the v–t line crosses the time axis. After that, displacement and distance travelled are different.`;
  }
  if (vi === 0 || Math.sign(vi) === Math.sign(a)) {
    return `Speeding up: the d–t graph gets steeper and steeper, and the v–t graph is a straight line with gradient $a = ${texMinus(signed(a, 1, true))}\\,\\mathrm{m\\,s^{-2}}$.`;
  }

  return `Slowing down: the d–t graph flattens as its gradient (the velocity) shrinks. The v–t line slopes towards zero with gradient $a = ${texMinus(signed(a, 1, true))}\\,\\mathrm{m\\,s^{-2}}$.`;
};

export const SCENARIOS: readonly { readonly label: string; readonly journey: Journey }[] = [
  { label: 'Parked', journey: { vi: 0, a: 0, duration: 6 } },
  { label: 'Constant velocity', journey: { vi: 4, a: 0, duration: 6 } },
  { label: 'From rest', journey: { vi: 0, a: 2, duration: 6 } },
  { label: 'Braking', journey: { vi: 12, a: -2, duration: 6 } },
  { label: 'Overshoot and back', journey: { vi: 8, a: -2, duration: 8 } },
];
