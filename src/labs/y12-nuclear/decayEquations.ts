export type DecayKind = 'alpha' | 'beta';

export type Isotope = { readonly mass: number; readonly protons: number; readonly decay: DecayKind };

export type Guess = { readonly mass: string; readonly protons: string; readonly symbol: string };

export type Verdict = { readonly tone: 'ok' | 'bad' | 'info'; readonly text: string };

/** Chemical symbols by atomic number, with the neutron at 0. */
const SYMBOLS = [
  'n', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr', 'Rb',
  'Sr', 'Y', 'Zr', 'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe', 'Cs', 'Ba', 'La', 'Ce', 'Pr', 'Nd', 'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu', 'Hf', 'Ta',
  'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg', 'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn', 'Fr', 'Ra', 'Ac', 'Th', 'Pa', 'U', 'Np', 'Pu', 'Am',
];

const NAMES: Readonly<Record<number, string>> = {
  1: 'hydrogen', 2: 'helium', 6: 'carbon', 7: 'nitrogen', 15: 'phosphorus', 16: 'sulfur', 19: 'potassium', 20: 'calcium', 27: 'cobalt', 28: 'nickel', 38: 'strontium', 39: 'yttrium', 53: 'iodine', 54: 'xenon',
  55: 'caesium', 56: 'barium', 82: 'lead', 83: 'bismuth', 84: 'polonium', 86: 'radon', 88: 'radium', 90: 'thorium', 91: 'protactinium', 92: 'uranium', 93: 'neptunium', 94: 'plutonium', 95: 'americium',
};

export const ISOTOPES: readonly Isotope[] = [
  { mass: 238, protons: 92, decay: 'alpha' },
  { mass: 234, protons: 90, decay: 'beta' },
  { mass: 226, protons: 88, decay: 'alpha' },
  { mass: 222, protons: 86, decay: 'alpha' },
  { mass: 210, protons: 84, decay: 'alpha' },
  { mass: 241, protons: 95, decay: 'alpha' },
  { mass: 239, protons: 94, decay: 'alpha' },
  { mass: 14, protons: 6, decay: 'beta' },
  { mass: 90, protons: 38, decay: 'beta' },
  { mass: 131, protons: 53, decay: 'beta' },
  { mass: 60, protons: 27, decay: 'beta' },
  { mass: 40, protons: 19, decay: 'beta' },
  { mass: 137, protons: 55, decay: 'beta' },
  { mass: 214, protons: 82, decay: 'beta' },
  { mass: 214, protons: 83, decay: 'beta' },
  { mass: 32, protons: 15, decay: 'beta' },
  { mass: 3, protons: 1, decay: 'beta' },
];

const ALPHA_MASS_LOSS = 4;
const ALPHA_PROTON_LOSS = 2;

export const symbolOf = (protons: number) => SYMBOLS[protons] ?? '?';

const nameOf = (protons: number) => NAMES[protons] ?? symbolOf(protons);

const capitalised = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

export const daughterOf = ({ mass, protons, decay }: Isotope): Isotope => ({
  mass: decay === 'alpha' ? mass - ALPHA_MASS_LOSS : mass,
  protons: decay === 'alpha' ? protons - ALPHA_PROTON_LOSS : protons + 1,
  decay,
});

export const isotopeLabel = ({ mass, protons, decay }: Isotope) => `${capitalised(nameOf(protons))}-${mass} (${decay} emitter)`;

export const nuclideTeX = (mass: number, protons: number, symbol: string) => `{}^{${mass}}_{${protons}}\\mathrm{${symbol}}`;

const UNKNOWN_DAUGHTER_TEX = '{}^{\\,?}_{\\,?}\\mathrm{?}';
const BETA_PARTICLE_TEX = '{}^{\\;\\,0}_{-1}e';

/** The decay equation as TeX, with the daughter hidden until revealed. */
export const equationTeX = (isotope: Isotope, isRevealed: boolean) => {
  const daughter = daughterOf(isotope);
  const emitted = isotope.decay === 'alpha' ? nuclideTeX(4, 2, 'He') : BETA_PARTICLE_TEX;
  const daughterTeX = isRevealed ? nuclideTeX(daughter.mass, daughter.protons, symbolOf(daughter.protons)) : UNKNOWN_DAUGHTER_TEX;

  return `${nuclideTeX(isotope.mass, isotope.protons, symbolOf(isotope.protons))} \\rightarrow\\, ${daughterTeX} + ${emitted}`;
};

const daughterName = (daughter: Isotope) => `${nameOf(daughter.protons)}-${daughter.mass}`;

export const answerVerdict = (isotope: Isotope): Verdict => {
  const daughter = daughterOf(isotope);

  return { tone: 'info', text: `The daughter is ${daughterName(daughter)}: A = ${daughter.mass}, Z = ${daughter.protons}, symbol ${symbolOf(daughter.protons)}.` };
};

/** Which parts of a typed nucleus match the real one. */
export const matchesNucleus = ({ mass, protons }: { readonly mass: number; readonly protons: number }, guess: Guess) => ({
  isMassRight: Number.parseInt(guess.mass, 10) === mass,
  isProtonsRight: Number.parseInt(guess.protons, 10) === protons,
  isSymbolRight: guess.symbol.trim().toLowerCase() === symbolOf(protons).toLowerCase(),
});

export const checkGuess = (isotope: Isotope, guess: Guess): Verdict => {
  const daughter = daughterOf(isotope);
  const isAlpha = isotope.decay === 'alpha';
  const { isMassRight, isProtonsRight, isSymbolRight } = matchesNucleus(daughter, guess);

  if (isMassRight && isProtonsRight && isSymbolRight) {
    const topLoss = isAlpha ? ALPHA_MASS_LOSS : 0;
    const bottomLoss = isAlpha ? String(ALPHA_PROTON_LOSS) : '(−1)';

    return {
      tone: 'ok',
      text: `Correct: ${daughterName(daughter)}. Top: ${isotope.mass} = ${daughter.mass} + ${topLoss}. Bottom: ${isotope.protons} = ${daughter.protons} + ${bottomLoss}.`,
    };
  }

  if (!isMassRight) {
    return { tone: 'bad', text: isAlpha ? 'Check A: an alpha particle carries away 4 nucleons, so A falls by 4.' : "Check A: in beta decay the number of nucleons doesn't change." };
  }

  if (!isProtonsRight) {
    return { tone: 'bad', text: isAlpha ? 'Check Z: an alpha particle carries away 2 protons, so Z falls by 2.' : 'Check Z: a neutron becomes a proton, so Z goes up by 1.' };
  }

  return { tone: 'bad', text: `A and Z are right. The element with Z = ${daughter.protons} has the symbol ${symbolOf(daughter.protons).charAt(0)}…: check the periodic table.` };
};
