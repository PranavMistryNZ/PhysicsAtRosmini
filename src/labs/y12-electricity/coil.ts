import { cross, type Vector3 } from './figures/slapRule';

export type CoilSide = 'AB' | 'CD';
export type CoilCorner = 'A' | 'B' | 'C' | 'D';
/** `split`: split-ring commutator. `slip`: slip rings (no reversal). */
export type Connector = 'split' | 'slip';

export const FIELD_DIRECTION: Vector3 = [-1, 0, 0];

const TWO_PI = 2 * Math.PI;
/** Angular acceleration factor per unit turning fraction, rad s^-2. */
const MOTOR_ACCEL = 9;
/** Viscous damping rate on spin, s^-1. Sets a visible steady speed, and lets slip-ring swings settle at the vertical. */
const MOTOR_DAMPING = 2.5;
/** Spin given on start, rad/s: a coil resting at the vertical has no turning effect, so like a real motor it needs a push to pass the dead spot. */
export const START_SPIN = 1;
const ACROSS_EPSILON = 1e-6;

const cleanZero = (value: number) => (value === 0 ? 0 : value);

const cleanVector = ([x, y, z]: Vector3): Vector3 => [cleanZero(x), cleanZero(y), cleanZero(z)];

const wrapAngle = (angle: number) => ((angle % TWO_PI) + TWO_PI) % TWO_PI;

export const coilCorners = (angle: number, halfWidth: number, halfLength: number): Record<CoilCorner, Vector3> => {
  const x = cleanZero(halfWidth * Math.cos(angle));
  const y = cleanZero(halfWidth * Math.sin(angle));
  const nx = cleanZero(-x);
  const ny = cleanZero(-y);

  return {
    A: [x, y, halfLength],
    B: [x, y, -halfLength],
    C: [nx, ny, -halfLength],
    D: [nx, ny, halfLength],
  };
};

/** How the motor coil is fed: split ring on DC, slip rings on DC, or slip rings on AC that reverses in step with the coil. */
export type MotorSetup = 'split' | 'slip' | 'slip-ac';

export const motorConnector = (setup: MotorSetup): Connector => (setup === 'split' ? 'split' : 'slip');

/** +1 or -1: the sense of the current A->B->C->D. With `split` the commutator reverses it each time the coil passes the vertical (angle 90° or 270°), so the turning effect keeps the same sense; `slip-ac` gets the same reversals from the supply. With `slip` on DC it is always +1. */
export const motorCurrentSign = (angle: number, setup: MotorSetup): 1 | -1 => {
  if (setup === 'slip') return 1;

  return Math.cos(angle) < 0 ? -1 : 1;
};

/** Unit direction of conventional current in a side for a given sign. */
export const sideCurrent = (side: CoilSide, currentSign: 1 | -1): Vector3 => {
  const zSign = side === 'AB' ? -currentSign : currentSign;

  return [0, 0, zSign > 0 ? 1 : -1];
};

/** Unit direction of the force on a side carrying current in a field along FIELD_DIRECTION. */
export const sideForce = (side: CoilSide, currentSign: 1 | -1): Vector3 => cleanVector(cross(sideCurrent(side, currentSign), FIELD_DIRECTION));

/** Force on one side in newtons: turns * B * I * L. It does not depend on the angle. */
export const sideForceNewtons = (turns: number, fieldT: number, amps: number, lengthM: number) => turns * fieldT * amps * lengthM;

/** Turning effect as a fraction of its largest value, signed: currentSign * cos(angle). +1 turns counter-clockwise seen from the front. */
export const turningFraction = (angle: number, currentSign: 1 | -1) => currentSign * Math.cos(angle);

/** One motor time step with damping: returns the next angle (wrapped to 0..2pi) and spin (rad/s). */
export const advanceMotor = (
  state: { readonly angle: number; readonly spin: number },
  turning: number,
  seconds: number,
): { readonly angle: number; readonly spin: number } => {
  const nextSpin = state.spin + (MOTOR_ACCEL * turning - MOTOR_DAMPING * state.spin) * seconds;
  const nextAngle = wrapAngle(state.angle + nextSpin * seconds);

  return { angle: nextAngle, spin: nextSpin };
};

/** Velocity direction of a side when the coil spins at `spin` rad/s (counter-clockwise positive), as a unit vector, and the part of it across the field (the y part) as a signed fraction. */
export const sideVelocity = (side: CoilSide, angle: number, spin: number): { readonly direction: Vector3; readonly across: number } => {
  if (spin === 0) return { direction: [0, 0, 0], across: 0 };

  const factor = (side === 'AB' ? 1 : -1) * Math.sign(spin);
  const vx = cleanZero(-factor * Math.sin(angle));
  const vy = cleanZero(factor * Math.cos(angle));

  return { direction: [vx, vy, 0], across: vy };
};

/** Direction along the side that the + charges are pushed (v x B), or undefined when the side moves along the field or the coil is still. */
export const chargePush = (side: CoilSide, angle: number, spin: number): Vector3 | undefined => {
  const { across } = sideVelocity(side, angle, spin);
  if (Math.abs(across) < ACROSS_EPSILON) return undefined;

  return cleanVector(cross([0, Math.sign(across), 0], FIELD_DIRECTION));
};

/** Induced voltage in volts: each side gives B * v_across * L, the two sides add round the coil: turns * B * L * width * spin * cos(angle). With `slip` the output is that signed value (AC); with `split` the output keeps one sign (absolute value, bumpy DC). Returns both the coil voltage and the output at the brushes. */
export const generatorVolts = (
  turns: number,
  fieldT: number,
  lengthM: number,
  widthM: number,
  angle: number,
  spin: number,
  connector: Connector,
): { readonly coil: number; readonly output: number } => {
  const coil = cleanZero(turns * fieldT * lengthM * widthM * spin * Math.cos(angle));
  const output = connector === 'split' ? Math.abs(coil) : coil;

  return { coil, output };
};
