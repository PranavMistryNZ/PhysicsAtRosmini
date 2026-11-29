export type CollisionType = 'stick' | 'elastic';

export type CollisionSettings = { readonly mA: number; readonly vA: number; readonly mB: number; readonly vB: number };

export type CollisionResult = CollisionSettings & {
  /** Velocities after, which equal the ones before when A never catches B. */
  readonly fa: number;
  readonly fb: number;
  readonly meets: boolean;
  readonly pBefore: number;
  readonly pAfter: number;
  readonly ekBefore: number;
  readonly ekAfter: number;
};

const NEVER_MEET_TOLERANCE = 1e-9;

export const solveCollision = ({ mA, vA, mB, vB }: CollisionSettings, type: CollisionType): CollisionResult => {
  const total = mA + mB;
  const meets = vA - vB > NEVER_MEET_TOLERANCE;
  const joined = (mA * vA + mB * vB) / total;
  const stuckOrBounced = type === 'stick' ? [joined, joined] : [((mA - mB) * vA + 2 * mB * vB) / total, ((mB - mA) * vB + 2 * mA * vA) / total];
  const [fa, fb] = meets ? stuckOrBounced : [vA, vB];

  return {
    mA,
    vA,
    mB,
    vB,
    fa: fa ?? vA,
    fb: fb ?? vB,
    meets,
    pBefore: mA * vA + mB * vB,
    pAfter: mA * (fa ?? vA) + mB * (fb ?? vB),
    ekBefore: 0.5 * mA * vA * vA + 0.5 * mB * vB * vB,
    ekAfter: 0.5 * mA * (fa ?? vA) ** 2 + 0.5 * mB * (fb ?? vB) ** 2,
  };
};

/** A guess for A's velocity after counts when it is within 3% or 0.05 m s^-1, whichever is larger. */
export const isGuessOnTarget = (guess: number, actual: number) => Math.abs(guess - actual) <= Math.max(0.05, Math.abs(actual) * 0.03);
