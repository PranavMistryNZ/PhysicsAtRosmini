import { FISSION_MASS_DEFECT_KG, FUSION_MASS_DEFECT_KG } from './physics';

/** Approximate binding energy per nucleon (MeV) at a few mass numbers, joined by straight lines. */
const CURVE: readonly (readonly [number, number])[] = [
  [1, 0], [2, 1.11], [3, 2.83], [4, 7.07], [6, 5.33], [7, 5.61], [12, 7.68], [16, 7.98], [20, 8.03], [40, 8.55], [56, 8.79], [62, 8.8], [90, 8.7], [120, 8.5], [140, 8.3], [190, 7.95], [208, 7.87], [235, 7.59], [240, 7.56],
];

export const MAX_MASS_NUMBER = 240;

export const bindingPerNucleon = (massNumber: number) => {
  for (let index = 1; index < CURVE.length; index++) {
    const [a1, b1] = CURVE[index] ?? [0, 0];
    if (massNumber > a1) continue;

    const [a0, b0] = CURVE[index - 1] ?? [0, 0];

    return b0 + ((b1 - b0) * (massNumber - a0)) / (a1 - a0);
  }

  return CURVE.at(-1)?.[1] ?? 0;
};

export type Nuclide = readonly [massNumber: number, label: string];

export type Reaction = {
  readonly label: string;
  readonly reactants: readonly Nuclide[];
  readonly products: readonly Nuclide[];
  readonly massLostKg: number;
  /** Fusion's mass lost needs four figures to agree with its printed energy. */
  readonly figures: number;
  readonly note: string;
};

export const REACTIONS = {
  fusion: {
    label: 'D + T → He-4 + n',
    reactants: [[2, 'H-2'], [3, 'H-3']],
    products: [[4, 'He-4']],
    massLostKg: FUSION_MASS_DEFECT_KG,
    figures: 4,
    note: 'Light nuclei gain binding energy per nucleon when they join, so the products are more tightly bound than the reactants. The mass lost, $\\Delta m$, is released as energy: $E = \\Delta m c^{2}$. Fusion needs a very high temperature and pressure to overcome the repulsion between the positive nuclei.',
  },
  fission: {
    label: 'U-235 + n → Ba-141 + Kr-92 + 3n',
    reactants: [[235, 'U-235']],
    products: [[141, 'Ba-141'], [92, 'Kr-92']],
    massLostKg: FISSION_MASS_DEFECT_KG,
    figures: 3,
    note: 'A heavy nucleus like U-235 is less tightly bound per nucleon than the medium-mass fragments. When it splits, each product is more tightly bound, so the mass lost, $\\Delta m$, is released as energy. The energy per reaction is far larger than in fusion of a single pair. Drag the probe along the curve: the most tightly bound nuclei sit near iron (A ≈ 56).',
  },
} as const satisfies Record<string, Reaction>;

export type ReactionName = keyof typeof REACTIONS;
