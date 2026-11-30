export const TRANSMISSION_VOLTS = [11e3, 33e3, 110e3, 220e3, 400e3] as const;

/** Line current, I = P / V. */
export const lineCurrent = (watts: number, volts: number) => watts / volts;

/** Power wasted heating the line, I^2 R. */
export const lineLoss = (watts: number, volts: number, ohms: number) => lineCurrent(watts, volts) ** 2 * ohms;

export const lossPercent = (watts: number, volts: number, ohms: number) => (100 * lineLoss(watts, volts, ohms)) / watts;

/** The label above a bar: over 100% means the line cannot deliver the power at all. */
export const percentLabel = (percent: number) => {
  if (percent > 100) return '>100%';
  if (percent < 0.1) return `${percent.toFixed(3)}%`;

  return percent < 10 ? `${percent.toFixed(2)}%` : `${percent.toFixed(0)}%`;
};
