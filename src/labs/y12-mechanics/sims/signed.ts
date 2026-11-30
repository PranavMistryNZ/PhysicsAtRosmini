/** Gravity used by every Y12 mechanics sim, in m s^-2. */
export const GRAVITY = 9.8;

export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Fixed decimals with a real minus sign, and an optional plus for positive values. Values that round to zero show no sign. */
export const signed = (value: number, places = 1, showPlus = false) => {
  if (Math.abs(value) < 0.5 * Math.pow(10, -places)) return (0).toFixed(places);

  return `${showPlus && value > 0 ? '+' : ''}${value.toFixed(places)}`.replace('-', '−');
};
