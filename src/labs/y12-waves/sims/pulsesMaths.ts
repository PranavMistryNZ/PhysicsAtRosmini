export type PulseMode = 'fixed' | 'free' | 'bnd';

/** A rope in canvas pixels. `start` and `boundary` are fractions of the canvas width. */
export type Rope = {
  readonly mode: PulseMode;
  readonly width: number;
  readonly start: number;
  readonly boundary: number;
  /** Speed on the right of the boundary as a share of the speed on the left. */
  readonly ratio: number;
};

const LEFT_SPEED_PER_WIDTH = 0.3;
const END_X = 0.94;
const PULSE_HALF_WIDTH = 0.09;
const SETTLE_SECONDS = 0.4;

export const ropeEndX = (rope: Rope) => END_X * rope.width;
const leftSpeed = (rope: Rope) => LEFT_SPEED_PER_WIDTH * rope.width;
const rightSpeed = (rope: Rope) => (rope.mode === 'bnd' ? leftSpeed(rope) * rope.ratio : leftSpeed(rope));

/** Share of the incident height that is reflected (negative: inverted) and transmitted at the boundary. */
export const boundaryCoefficients = (ratio: number) => ({ reflected: (ratio - 1) / (ratio + 1), transmitted: (2 * ratio) / (1 + ratio) });

const bump = (u: number) => (Math.abs(u) < 1 ? 0.5 * (1 + Math.cos(Math.PI * u)) : 0);

/** Seconds until the pulse has left the rope. */
export const pulseDuration = (rope: Rope) => {
  const start = rope.start * rope.width;
  if (rope.mode !== 'bnd') return (2 * ropeEndX(rope) - start) / leftSpeed(rope) + SETTLE_SECONDS;

  const boundary = rope.boundary * rope.width;

  return (boundary - start) / leftSpeed(rope) + (ropeEndX(rope) - boundary) / rightSpeed(rope) + SETTLE_SECONDS;
};

/** Height of the rope at pixel `x` after `seconds`, as a share of the pulse height (up is positive). */
export const ropeHeight = (rope: Rope, x: number, seconds: number) => {
  const width = PULSE_HALF_WIDTH * rope.width;
  const start = rope.start * rope.width;
  const speed = leftSpeed(rope);

  if (rope.mode !== 'bnd') {
    const front = start + speed * seconds;
    const returning = 2 * ropeEndX(rope) - front;
    const sign = rope.mode === 'free' ? 1 : -1;

    return bump((x - front) / width) + sign * bump((x - returning) / width);
  }

  const boundary = rope.boundary * rope.width;
  const arrival = (boundary - start) / speed;
  const { reflected, transmitted } = boundaryCoefficients(rope.ratio);

  if (x < boundary) {
    const incident = bump((x - (start + speed * seconds)) / width);

    return seconds > arrival ? incident + reflected * bump((x - (boundary - speed * (seconds - arrival))) / width) : incident;
  }

  return seconds > arrival ? transmitted * bump((x - (boundary + rightSpeed(rope) * (seconds - arrival))) / (width * rope.ratio)) : 0;
};

export const pulseReadings = (mode: PulseMode, ratio: number) => {
  const { reflected, transmitted } = boundaryCoefficients(ratio);
  const isInverted = mode === 'fixed' || (mode === 'bnd' && reflected < 0);

  if (mode !== 'bnd') {
    return {
      phase: isInverted ? 'inverted (½λ)' : 'in phase',
      reflected: 1,
      transmitted: undefined,
      speed: 'same as v₁',
      note: isInverted
        ? 'A fixed end pushes back on the pulse, so the reflected pulse is inverted, 180° out of phase. Its speed, wavelength and frequency do not change.'
        : 'A free end reflects the pulse without a phase change, so the reflected pulse is in phase with the incident pulse.',
    };
  }

  const note =
    reflected < 0
      ? 'Going into a denser (slower) rope, the reflected pulse is inverted, like a fixed end. The reflected pulse has a smaller amplitude than the incident pulse, and the transmitted pulse is spatially shorter because it moves slower. Its frequency is unchanged.'
      : reflected > 0
        ? 'Going into a less dense (faster) rope, the reflected pulse keeps its shape, like a free end. Its speed and wavelength rise in the faster rope.'
        : 'Matched ropes: nothing is reflected.';

  return { phase: Math.abs(reflected) < 1e-6 ? 'none' : isInverted ? 'inverted (½λ)' : 'in phase', reflected, transmitted, speed: undefined, note };
};
