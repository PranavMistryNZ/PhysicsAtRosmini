/** Speed of the waves in deep water. */
export const DEEP_SPEED = 0.4;
export const MAX_ANGLE_DEG = 60;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Snell's law for waves: sin(theta1) / sin(theta2) = v1 / v2. `theta2` is undefined when no refracted ray exists. */
export const wavefrontRefraction = (angleDeg: number, shallowShare: number, frequencyHz: number) => {
  const theta1 = toRadians(angleDeg);
  const shallowSpeed = shallowShare * DEEP_SPEED;
  const sinTheta2 = (Math.sin(theta1) * shallowSpeed) / DEEP_SPEED;

  return {
    theta1,
    theta2: Math.abs(sinTheta2) <= 1 ? Math.asin(sinTheta2) : undefined,
    shallowSpeed,
    deepWavelength: DEEP_SPEED / frequencyHz,
    shallowWavelength: shallowSpeed / frequencyHz,
  };
};

/** The incoming-ray angle, in degrees, for a handle dragged to (dx, dy) from the boundary point, y up. */
export const angleFromDrag = (dx: number, dy: number) => Math.max(-MAX_ANGLE_DEG, Math.min(MAX_ANGLE_DEG, Math.round((Math.atan2(-dx, dy) * 180) / Math.PI)));
