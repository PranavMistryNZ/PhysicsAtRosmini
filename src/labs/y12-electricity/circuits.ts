export type CircuitLayout = 'series' | 'parallel' | 'combination';

export const CIRCUIT_LAYOUT_OPTIONS: readonly { readonly value: CircuitLayout; readonly label: string }[] = [
  { value: 'series', label: 'Series' },
  { value: 'parallel', label: 'Parallel' },
  { value: 'combination', label: 'Combination' },
];

export const isCircuitLayout = (value: string): value is CircuitLayout => CIRCUIT_LAYOUT_OPTIONS.some((option) => option.value === value);

export type Resistances = readonly [number, number, number];

export const MIN_SUPPLY_VOLTS = 1;
export const MAX_SUPPLY_VOLTS = 24;
export const MIN_RESISTANCE_OHMS = 1;
export const MAX_RESISTANCE_OHMS = 60;

export const withResistance = ([first, second, third]: Resistances, index: number, ohms: number): Resistances => {
  if (index === 0) return [ohms, second, third];
  if (index === 1) return [first, ohms, third];

  return [first, second, ohms];
};

const parallelOf = (first: number, second: number) => (first * second) / (first + second);

/** Totals and per-resistor current, voltage and power. In a combination circuit R1 is in series with R2 and R3 in parallel. */
export const solveCircuit = (layout: CircuitLayout, volts: number, [r1, r2, r3]: Resistances) => {
  const resistances = [r1, r2, r3];
  let totalResistance: number;
  let current: number;
  let currents: number[];
  let voltages: number[];

  if (layout === 'series') {
    totalResistance = r1 + r2 + r3;
    current = volts / totalResistance;
    currents = [current, current, current];
    voltages = resistances.map((resistance) => current * resistance);
  } else if (layout === 'parallel') {
    totalResistance = 1 / (1 / r1 + 1 / r2 + 1 / r3);
    current = volts / totalResistance;
    voltages = [volts, volts, volts];
    currents = resistances.map((resistance) => volts / resistance);
  } else {
    totalResistance = r1 + parallelOf(r2, r3);
    current = volts / totalResistance;
    const pairVolts = volts - current * r1;
    voltages = [current * r1, pairVolts, pairVolts];
    currents = [current, pairVolts / r2, pairVolts / r3];
  }

  const powers = currents.map((amps, index) => amps * (voltages[index] ?? 0));

  return { volts, resistances, totalResistance, current, currents, voltages, powers };
};

/** The clinic recipe for R1 in series with R2 and R3 in parallel. Undefined unless every value is positive. */
export const solveCombination = (volts: number, r1: number, r2: number, r3: number) => {
  if (![volts, r1, r2, r3].every((value) => value > 0)) return undefined;

  const parallel = 1 / (1 / r2 + 1 / r3);
  const total = r1 + parallel;
  const current = volts / total;
  const seriesVolts = current * r1;
  const pairVolts = volts - seriesVolts;
  const current2 = pairVolts / r2;
  const current3 = pairVolts / r3;

  return { parallel, total, current, seriesVolts, pairVolts, current2, current3 };
};
