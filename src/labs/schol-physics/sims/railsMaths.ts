export const GRAVITY = 9.8;

export type RailsParams = {
  /** Slope angle in radians. */
  readonly theta: number;
  /** Vertical field in tesla. Only its square matters, so a flipped field gives the same motion. */
  readonly field: number;
  readonly ohms: number;
  readonly kilograms: number;
  /** Rail spacing in metres. */
  readonly metres: number;
};

export type RailsState = { readonly time: number; readonly speed: number };

/** B L cos(theta): the emf per unit speed. */
const emfPerSpeed = ({ field, metres, theta }: RailsParams) => field * metres * Math.cos(theta);

const gravityAlongSlope = ({ kilograms, theta }: RailsParams) => kilograms * GRAVITY * Math.sin(theta);

/** Magnetic force along the slope per unit speed: (B L cos(theta))^2 / R. */
const dragPerSpeed = (params: RailsParams) => emfPerSpeed(params) ** 2 / params.ohms;

export const terminalSpeed = (params: RailsParams) => gravityAlongSlope(params) / dragPerSpeed(params);

/** tau = m R / (B^2 L^2 cos^2 theta). */
export const timeConstant = (params: RailsParams) => params.kilograms / dragPerSpeed(params);

export const emf = (params: RailsParams, speed: number) => emfPerSpeed(params) * speed;

export const current = (params: RailsParams, speed: number) => emf(params, speed) / params.ohms;

/** Magnetic force up the slope, always positive for a rod moving down. */
export const magneticForce = (params: RailsParams, speed: number) => dragPerSpeed(params) * speed;

export const acceleration = (params: RailsParams, speed: number) => (gravityAlongSlope(params) - magneticForce(params, speed)) / params.kilograms;

/** Exact for constant parameters: the speed closes on the terminal speed exponentially. */
export const step = ({ time, speed }: RailsState, params: RailsParams, seconds: number): RailsState => {
  const terminal = terminalSpeed(params);

  return { time: time + seconds, speed: terminal + (speed - terminal) * Math.exp(-seconds / timeConstant(params)) };
};

export const gravityPower = (params: RailsParams, speed: number) => gravityAlongSlope(params) * speed;

export const heatPower = (params: RailsParams, speed: number) => current(params, speed) ** 2 * params.ohms;
