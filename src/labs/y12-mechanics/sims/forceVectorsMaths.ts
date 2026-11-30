const RESULTANT_VISIBLE = 1;

export type Pair = readonly [number, number];

/** Two forces from the same point: F1 along x, F2 at `angleDegrees` from it. */
export const addForces = (f1: number, f2: number, angleDegrees: number) => {
  const phi = (angleDegrees * Math.PI) / 180;
  const a: Pair = [f1, 0];
  const b: Pair = [f2 * Math.cos(phi), f2 * Math.sin(phi)];
  const resultant: Pair = [a[0] + b[0], a[1] + b[1]];
  const size = Math.hypot(resultant[0], resultant[1]);
  const direction = size > RESULTANT_VISIBLE ? (Math.atan2(resultant[1], resultant[0]) * 180) / Math.PI : 0;

  return { phi, a, b, resultant, size, direction, hasResultant: size > RESULTANT_VISIBLE };
};

export const resolveForce = (force: number, angleDegrees: number) => {
  const theta = (angleDegrees * Math.PI) / 180;
  const x = force * Math.cos(theta);
  const y = force * Math.sin(theta);

  return { theta, x, y, check: Math.hypot(x, y) };
};

/** The sentence under the add mode, with `$..$` maths. */
export const addNote = (angleDegrees: number, hasEquilibrant: boolean) => {
  const base =
    angleDegrees === 0
      ? 'Same direction: the forces simply add. $R = F_{1} + F_{2}$.'
      : angleDegrees === 180
        ? 'Opposite directions: subtract. $R = \\lvert F_{1} - F_{2}\\rvert$, in the direction of the bigger force.'
        : angleDegrees === 90
          ? 'At right angles: $R = \\sqrt{F_{1}^{2} + F_{2}^{2}}$ and $\\tan\\theta = \\frac{F_{2}}{F_{1}}$.'
          : 'Add tip to tail: the resultant runs from the start of the first arrow to the tip of the last. The bigger the angle between the forces, the smaller the resultant.';

  return hasEquilibrant ? `${base} The balancing force (equilibrant) is equal in size to R and opposite in direction. With it added, the net force is zero and the module is in equilibrium.` : base;
};

export const RESOLVE_NOTE =
  '$F_{x} = F\\cos\\theta$ and $F_{y} = F\\sin\\theta$, with θ measured from the horizontal. Together the two components have exactly the same effect as F. At 0° all of F is horizontal; at 90° all of it is vertical.';
