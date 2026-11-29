export const LOAD_OPTIONS: readonly { readonly value: string; readonly label: string }[] = [
  { value: '0', label: 'No load' },
  { value: '1000', label: 'Load 1000 Ω' },
  { value: '200', label: 'Load 200 Ω' },
];

export const MIN_SUPPLY_VOLTS = 3;
export const MAX_SUPPLY_VOLTS = 12;
export const MIN_DIVIDER_OHMS = 100;
export const MAX_DIVIDER_OHMS = 1000;
export const DIVIDER_STEP_OHMS = 50;

/** A load of 0 ohms means no load. */
export const dividerReadings = (supplyVolts: number, r1: number, r2: number, loadOhms: number) => {
  const bottom = loadOhms ? (r2 * loadOhms) / (r2 + loadOhms) : r2;
  const current = supplyVolts / (r1 + bottom);
  const outputVolts = current * bottom;

  return { bottom, current, outputVolts, topVolts: supplyVolts - outputVolts, totalOhms: r1 + bottom, unloadedVolts: (supplyVolts * r2) / (r1 + r2) };
};

/** Dragging the bar moves resistance between R1 and R2 while the total stays the same. */
export const splitTotal = (total: number, bottomFraction: number) => {
  const r2 = Math.min(MAX_DIVIDER_OHMS, Math.max(MIN_DIVIDER_OHMS, Math.round((bottomFraction * total) / DIVIDER_STEP_OHMS) * DIVIDER_STEP_OHMS));

  return { r1: Math.min(MAX_DIVIDER_OHMS, Math.max(MIN_DIVIDER_OHMS, total - r2)), r2 };
};
