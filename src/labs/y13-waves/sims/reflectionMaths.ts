export type ReflectionKind = 'pulse' | 'doublepulse' | 'sine';

/** Seconds for a pulse to go to the far end and back to its start. */
export const PULSE_PERIOD = 4.7619;

const TRAVEL_RATE = 0.42;
const SINE_WAVENUMBER = 4 * Math.PI;
const SINE_RATE = 3.5;

/** Wraps a distance into -1..1 so pulses re-enter after each double trip. */
const wrap = (z: number) => ((z % 2) + 3) % 2 - 1;

const gaussian = (z: number, width: number) => Math.exp(-Math.pow(wrap(z) / width, 2));

export const wrapTime = (kind: ReflectionKind, seconds: number) => (kind !== 'sine' && seconds > PULSE_PERIOD ? seconds - PULSE_PERIOD : seconds);

/** Incident and reflected displacement, in units of the amplitude, at u = 0 (left end) .. 1 (right end). */
export const reflectionAt = (kind: ReflectionKind, u: number, seconds: number): { readonly incident: number; readonly reflected: number } => {
  if (kind === 'pulse') {
    const travel = 0.17 + seconds * TRAVEL_RATE;

    return { incident: gaussian(u - travel, 0.085), reflected: -gaussian(2 - u - travel, 0.085) };
  }

  if (kind === 'doublepulse') {
    const first = 0.25 + seconds * TRAVEL_RATE;
    const second = 0.04 + seconds * TRAVEL_RATE;
    const both = (position: number) => gaussian(position - first, 0.085) + 0.62 * gaussian(position - second, 0.052);

    return { incident: both(u), reflected: -both(2 - u) };
  }

  const xi = u - 1;
  const phase = seconds * SINE_RATE;

  return { incident: 0.65 * Math.sin(SINE_WAVENUMBER * xi - phase), reflected: 0.65 * Math.sin(SINE_WAVENUMBER * xi + phase) };
};

/** The two equal-and-opposite displacements at the right-hand end, shown beside the sine wave. */
export const endDisplacements = (seconds: number) => ({ incident: 0.65 * Math.sin(-seconds * SINE_RATE), reflected: 0.65 * Math.sin(seconds * SINE_RATE) });

export const EXPLANATIONS: Readonly<Record<ReflectionKind, string>> = {
  pulse:
    'Both ends are fixed. The orange pulse travels right and reflects at the right-hand end as a blue, inverted pulse travelling left. At the left-hand end it reflects again and is inverted back, so it returns upright and travelling right. The cycle repeats with no break. The white resultant is displayed lower for clarity; its vertical offset is not physical. At the fixed end the true resultant displacement is always zero.',
  doublepulse:
    'Two different orange pulses travel right; the second is smaller and narrower. Each pulse reflects independently at each fixed end, reversing direction and inverting every time, so the pulses bounce back and forth between the two ends. Where incident and reflected pulses overlap, the white resultant shows their instantaneous sum. It is vertically offset only for clarity.',
  sine: 'Orange travels right and blue travels left. At the right-hand end their displacements are always equal in magnitude and opposite in sign, so their sum is zero. The white resultant is shown on the lower baseline purely for clarity and is permanently pinned to the node at the boundary.',
};
