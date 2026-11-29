export type Arrangement = 'ser' | 'par' | 'mix';
export type CapacitorShare = { readonly microFarads: number; readonly microCoulombs: number; readonly volts: number };

/** Total capacitance in uF and what each capacitor holds. C3 is used only in the mixed arrangement. */
export const combineCapacitors = (mode: Arrangement, volts: number, c1: number, c2: number, c3: number) => {
  if (mode === 'ser') {
    const total = 1 / (1 / c1 + 1 / c2);
    const charge = total * volts;

    return { total, caps: [share(c1, charge, charge / c1), share(c2, charge, charge / c2)] };
  }
  if (mode === 'par') return { total: c1 + c2, caps: [share(c1, c1 * volts, volts), share(c2, c2 * volts, volts)] };

  const pair = c2 + c3;
  const total = 1 / (1 / c1 + 1 / pair);
  const charge = total * volts;
  const pairVolts = charge / pair;

  return { total, caps: [share(c1, charge, charge / c1), share(c2, c2 * pairVolts, pairVolts), share(c3, c3 * pairVolts, pairVolts)] };
};

const share = (microFarads: number, microCoulombs: number, volts: number): CapacitorShare => ({ microFarads, microCoulombs, volts });
