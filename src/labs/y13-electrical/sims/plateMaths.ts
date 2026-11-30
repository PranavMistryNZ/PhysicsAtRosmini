export const EPSILON_0 = 8.85e-12;

export type PlateSetup = { readonly relativePermittivity: number; readonly inserted: number; readonly areaM2: number; readonly gapM: number };

export const DIELECTRICS = [
  { value: '3.5', name: 'paper', label: 'Paper (εr ≈ 3.5)' },
  { value: '6', name: 'glass', label: 'Glass (εr ≈ 6)' },
  { value: '80', name: 'water', label: 'Water (εr ≈ 80)' },
] as const;

export const plateCapacitance = ({ relativePermittivity, inserted, areaM2, gapM }: PlateSetup) => ((EPSILON_0 * areaM2) / gapM) * (1 - inserted + inserted * relativePermittivity);

/** Connected: the battery fixes V. Disconnected: the trapped charge fixes Q. */
export const plateReadings = (setup: PlateSetup, batteryVolts: number, trappedCharge: number | undefined) => {
  const capacitance = plateCapacitance(setup);
  const charge = trappedCharge ?? capacitance * batteryVolts;
  const volts = charge / capacitance;

  return { capacitance, airCapacitance: (EPSILON_0 * setup.areaM2) / setup.gapM, charge, volts, field: volts / setup.gapM, energy: 0.5 * charge * volts };
};
