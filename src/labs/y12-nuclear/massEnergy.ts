import { parseQuantity, texNumber } from '../../simulation/texNumber';
import { C_SQUARED, energyFromMassLost } from './physics';

/** One step of a calculation: what to find, the answer, and the working shown on request. */
export type Step = {
  readonly id: string;
  /** Text with $..$ maths. */
  readonly prompt: string;
  readonly unit: string;
  readonly expected: number;
  /** Significant figures the answer is checked to. */
  readonly figures: number;
  readonly working: string;
};

export type AnswerCheck = 'empty' | 'invalid' | 'correct' | 'incorrect';

const ROUNDING_SLACK = 1 + 1e-9;

/** Correct when within one unit of the last significant figure of the expected answer. */
export const checkAnswer = (text: string, { expected, figures }: Step): AnswerCheck => {
  if (text.trim() === '') return 'empty';

  const typed = parseQuantity(text);
  if (!isFinite(typed)) return 'invalid';

  const lastFigure = expected === 0 ? 0 : 10 ** (Math.floor(Math.log10(Math.abs(expected))) - figures + 1);

  return Math.abs(typed - expected) <= lastFigure * ROUNDING_SLACK ? 'correct' : 'incorrect';
};

const TOTAL_FIGURES = 6;
const ANSWER_FIGURES = 3;
const C_SQUARED_TEX = '9.00 \\times 10^{16}';

const sum = (particles: readonly Particle[]) => particles.reduce((total, [, mass]) => total + mass, 0);
const kg = (value: number, figures = ANSWER_FIGURES) => `${texNumber(value, figures)}\\,\\mathrm{kg}`;
const joules = (value: number, figures = ANSWER_FIGURES) => `${texNumber(value, figures)}\\,\\mathrm{J}`;
const addedUp = (particles: readonly Particle[]) => particles.map(([, mass]) => texNumber(mass, TOTAL_FIGURES)).join(' + ');

/** A particle and its mass in kg. */
export type Particle = readonly [name: string, massKg: number];

const particle = (name: string, massE27: number): Particle => [name, massE27 * 1e-27];

// Neutral-atom masses from the AME2020 atomic mass evaluation. Charge balances in every reaction, so the electron masses cancel.
const NEUTRON = particle('neutron', 1.67493);
const HYDROGEN_1 = particle('H-1', 1.67353);
const HYDROGEN_2 = particle('H-2 (deuterium)', 3.34449);
const HYDROGEN_3 = particle('H-3 (tritium)', 5.00827);
const URANIUM_235 = particle('U-235', 390.3);
const BARIUM_141 = particle('Ba-141', 233.994);
const HELIUM_4 = particle('He-4', 6.64648);

export type Reaction = {
  readonly id: string;
  readonly label: string;
  readonly equation: string;
  readonly before: readonly Particle[];
  readonly after: readonly Particle[];
};

/** The mass lost in the first fission matches the energy printed in the energy views. */
export const REACTIONS: readonly Reaction[] = [
  {
    id: 'fission-ba',
    label: 'Fission 1',
    equation: '^{1}_{0}n +{}^{235}_{92}\\mathrm{U} \\rightarrow{}^{141}_{56}\\mathrm{Ba} +{}^{92}_{36}\\mathrm{Kr} + 3\\,{}^{1}_{0}n',
    before: [NEUTRON, URANIUM_235],
    after: [BARIUM_141, particle('Kr-92', 152.647), NEUTRON, NEUTRON, NEUTRON],
  },
  {
    id: 'fission-sr',
    label: 'Fission 2',
    equation: '^{1}_{0}n +{}^{235}_{92}\\mathrm{U} \\rightarrow{}^{94}_{38}\\mathrm{Sr} +{}^{140}_{54}\\mathrm{Xe} + 2\\,{}^{1}_{0}n',
    before: [NEUTRON, URANIUM_235],
    after: [particle('Sr-94', 155.95), particle('Xe-140', 232.345), NEUTRON, NEUTRON],
  },
  {
    id: 'fusion',
    label: 'Fusion D + T',
    equation: '^{2}_{1}\\mathrm{H} +{}^{3}_{1}\\mathrm{H} \\rightarrow{}^{4}_{2}\\mathrm{He} +{}^{1}_{0}n',
    before: [HYDROGEN_2, HYDROGEN_3],
    after: [HELIUM_4, NEUTRON],
  },
  {
    id: 'alpha',
    label: 'Alpha decay',
    equation: '^{226}_{88}\\mathrm{Ra} \\rightarrow{}^{222}_{86}\\mathrm{Rn} +{}^{4}_{2}\\mathrm{He}',
    before: [particle('Ra-226', 375.324)],
    after: [particle('Rn-222', 368.669), HELIUM_4],
  },
];

/** Reads "3.34 5.01" or "3.34, 5.01" as masses in units of 10^-27 kg, dropping anything that is not a number. */
export const parseMassesE27 = (text: string): readonly Particle[] =>
  text
    .split(/[\s,;+]+/)
    .map((word) => parseQuantity(word))
    .filter((massE27) => isFinite(massE27))
    .map((massE27, index) => particle(`mass ${index + 1}`, massE27));

/** Total before, total after, mass lost and the energy for a reaction. A negative mass lost means energy had to be supplied. */
export const reactionSteps = (before: readonly Particle[], after: readonly Particle[]): readonly Step[] => {
  const totalBefore = sum(before);
  const totalAfter = sum(after);
  const lost = totalBefore - totalAfter;
  const isReleased = lost >= 0;
  const energy = energyFromMassLost(Math.abs(lost));
  const suppliedNote = isReleased ? '' : ' The products have more mass than the reactants, so energy must be supplied, not released.';

  return [
    {
      id: 'before',
      prompt: 'Total mass before, $m_{\\mathrm{before}}$ (kg)',
      unit: 'kg',
      expected: totalBefore,
      figures: TOTAL_FIGURES,
      working: `$m_{\\mathrm{before}} = ${addedUp(before)} = ${kg(totalBefore, TOTAL_FIGURES)}$`,
    },
    {
      id: 'after',
      prompt: 'Total mass after, $m_{\\mathrm{after}}$ (kg)',
      unit: 'kg',
      expected: totalAfter,
      figures: TOTAL_FIGURES,
      working: `$m_{\\mathrm{after}} = ${addedUp(after)} = ${kg(totalAfter, TOTAL_FIGURES)}$`,
    },
    {
      id: 'lost',
      prompt: 'Mass lost (the mass defect), $\\Delta m = m_{\\mathrm{before}} - m_{\\mathrm{after}}$ (kg, negative if mass is gained)',
      unit: 'kg',
      expected: lost,
      figures: ANSWER_FIGURES,
      working: `$\\Delta m = ${texNumber(totalBefore, TOTAL_FIGURES)} - ${texNumber(totalAfter, TOTAL_FIGURES)} = ${kg(lost)}$`,
    },
    {
      id: 'energy',
      prompt: isReleased ? 'Energy released, $E = \\Delta m c^{2}$ (J)' : 'Energy that must be supplied, $E = |\\Delta m| c^{2}$ (J)',
      unit: 'J',
      expected: energy,
      figures: ANSWER_FIGURES,
      working: `$E = ${texNumber(Math.abs(lost))} \\times ${C_SQUARED_TEX} = ${joules(energy)}$.${suppliedNote}`,
    },
  ];
};

/** The typed inputs of the power mode, as text so a half-typed number is kept. */
export type PowerCase = {
  readonly id: string;
  readonly label: string;
  readonly powerW: string;
  readonly timeS: string;
  readonly energyPerReactionJ: string;
  /** Blank when there is no electrical output to compare. */
  readonly electricalPowerW: string;
};

export const POWER_CASES: readonly [PowerCase, ...PowerCase[]] = [
  { id: 'reactor', label: 'Reactor', powerW: '2.4e9', timeS: '3600', energyPerReactionJ: '2.9e-11', electricalPowerW: '8.0e8' },
  { id: 'star', label: 'Star', powerW: '3.8e26', timeS: '86400', energyPerReactionJ: '4.3e-12', electricalPowerW: '' },
];

/** Energy in a time, reactions per second, mass converted, and efficiency when an electrical output is given. Empty until the inputs are numbers. */
export const powerSteps = ({ powerW, timeS, energyPerReactionJ, electricalPowerW }: PowerCase): readonly Step[] => {
  const power = parseQuantity(powerW);
  const time = parseQuantity(timeS);
  const perReaction = parseQuantity(energyPerReactionJ);
  const electrical = parseQuantity(electricalPowerW);
  if (!(power > 0 && time > 0 && perReaction > 0)) return [];

  const energy = power * time;
  const reactionsPerSecond = power / perReaction;
  const massPerSecond = power / C_SQUARED;
  const efficiencyPercent = (electrical / power) * 100;
  const steps: Step[] = [
    {
      id: 'energy',
      prompt: 'Energy released in the time, $E = Pt$ (J)',
      unit: 'J',
      expected: energy,
      figures: ANSWER_FIGURES,
      working: `$E = Pt = ${texNumber(power)} \\times ${texNumber(time)} = ${joules(energy)}$`,
    },
    {
      id: 'rate',
      prompt: 'Reactions each second, $\\frac{P}{E_{\\mathrm{reaction}}}$ (per second)',
      unit: 'per s',
      expected: reactionsPerSecond,
      figures: ANSWER_FIGURES,
      working: `$\\frac{P}{E_{\\mathrm{reaction}}} = \\frac{${texNumber(power)}}{${texNumber(perReaction)}} = ${texNumber(reactionsPerSecond)}\\,\\mathrm{s^{-1}}$`,
    },
    {
      id: 'massRate',
      prompt: 'Mass converted to energy each second, $\\frac{P}{c^{2}}$ (kg per second)',
      unit: 'kg per s',
      expected: massPerSecond,
      figures: ANSWER_FIGURES,
      working: `One second releases $P \\times 1\\,\\mathrm{s}$ of energy, so $m = \\frac{E}{c^{2}} = \\frac{${texNumber(power)}}{${C_SQUARED_TEX}} = ${texNumber(massPerSecond)}\\,\\mathrm{kg\\,s^{-1}}$`,
    },
    {
      id: 'massTotal',
      prompt: 'Mass converted in the whole time, $\\frac{E}{c^{2}}$ (kg)',
      unit: 'kg',
      expected: energy / C_SQUARED,
      figures: ANSWER_FIGURES,
      working: `$m = \\frac{E}{c^{2}} = \\frac{${texNumber(energy)}}{${C_SQUARED_TEX}} = ${kg(energy / C_SQUARED)}$`,
    },
  ];

  if (electrical > 0) {
    steps.push({
      id: 'efficiency',
      prompt: 'Efficiency as a percentage, $\\frac{P_{\\mathrm{electrical}}}{P} \\times 100$',
      unit: '%',
      expected: efficiencyPercent,
      figures: ANSWER_FIGURES,
      working: `$\\frac{${texNumber(electrical)}}{${texNumber(power)}} \\times 100 = ${texNumber(efficiencyPercent)}\\%$. The rest of the energy leaves as waste heat.`,
    });
  }

  return steps;
};

export type MissingMassCase = {
  readonly id: string;
  readonly label: string;
  readonly equation: string;
  readonly before: readonly Particle[];
  /** The products whose masses are given. */
  readonly knownAfter: readonly Particle[];
  readonly unknownName: string;
  readonly isReleased: boolean;
  /** The energy given in the question, in J. */
  readonly energyJ: number;
  /** Figures the unknown mass is checked to. */
  readonly figures: number;
  /** Shown once the student says whether the mass went up or down. */
  readonly explanation: string;
};

export const MISSING_MASS_CASES: readonly [MissingMassCase, ...MissingMassCase[]] = [
  {
    id: 'fusion',
    label: 'Fusion: find He-4',
    equation: '^{2}_{1}\\mathrm{H} +{}^{3}_{1}\\mathrm{H} \\rightarrow{}^{4}_{2}\\mathrm{He} +{}^{1}_{0}n',
    before: [HYDROGEN_2, HYDROGEN_3],
    knownAfter: [NEUTRON],
    unknownName: 'He-4',
    isReleased: true,
    energyJ: 2.82e-12,
    figures: 5,
    explanation: 'The products have less mass than the reactants. The lost mass is released as kinetic energy of the helium nucleus and the neutron.',
  },
  {
    id: 'fission',
    label: 'Fission: find Kr-92',
    equation: '^{1}_{0}n +{}^{235}_{92}\\mathrm{U} \\rightarrow{}^{141}_{56}\\mathrm{Ba} +{}^{92}_{36}\\mathrm{Kr} + 3\\,{}^{1}_{0}n',
    before: [NEUTRON, URANIUM_235],
    knownAfter: [BARIUM_141, NEUTRON, NEUTRON, NEUTRON],
    unknownName: 'Kr-92',
    isReleased: true,
    energyJ: 2.78e-11,
    figures: 4,
    explanation: 'The products have less mass than the reactants. The lost mass is released as kinetic energy of the products and as gamma radiation.',
  },
  {
    id: 'supplied',
    label: 'Energy supplied: find O-17',
    equation: '^{4}_{2}\\mathrm{He} +{}^{14}_{7}\\mathrm{N} \\rightarrow{}^{17}_{8}\\mathrm{O} +{}^{1}_{1}\\mathrm{H}',
    before: [HELIUM_4, particle('N-14', 23.2525)],
    knownAfter: [HYDROGEN_1],
    unknownName: 'O-17',
    isReleased: false,
    energyJ: 1.91e-13,
    figures: 5,
    explanation:
      'The products have more mass than the reactants. Energy had to be supplied (the kinetic energy of the fast helium nucleus), and that energy became extra mass in the products. Without it the reaction cannot happen.',
  },
];

/** Mass difference from the energy, then the totals, then the unknown mass. */
export const missingMassSteps = ({ before, knownAfter, unknownName, isReleased, energyJ, figures }: MissingMassCase): readonly Step[] => {
  const totalBefore = sum(before);
  const difference = energyJ / C_SQUARED;
  const totalAfter = isReleased ? totalBefore - difference : totalBefore + difference;
  const knownMass = sum(knownAfter);
  const unknown = totalAfter - knownMass;
  const afterWorking = isReleased
    ? `$m_{\\mathrm{after}} = m_{\\mathrm{before}} - \\Delta m = ${texNumber(totalBefore, TOTAL_FIGURES)} - ${texNumber(difference)} = ${kg(totalAfter, TOTAL_FIGURES)}$`
    : `Energy is supplied, so the mass goes up: $m_{\\mathrm{after}} = m_{\\mathrm{before}} + \\Delta m = ${texNumber(totalBefore, TOTAL_FIGURES)} + ${texNumber(difference)} = ${kg(totalAfter, TOTAL_FIGURES)}$`;

  return [
    {
      id: 'difference',
      prompt: `Mass ${isReleased ? 'lost' : 'gained'}, $\\Delta m = \\frac{E}{c^{2}}$ (kg)`,
      unit: 'kg',
      expected: difference,
      figures: ANSWER_FIGURES,
      working: `$\\Delta m = \\frac{${texNumber(energyJ)}}{${C_SQUARED_TEX}} = ${kg(difference)}$`,
    },
    {
      id: 'before',
      prompt: 'Total mass before (kg)',
      unit: 'kg',
      expected: totalBefore,
      figures: TOTAL_FIGURES,
      working: `$m_{\\mathrm{before}} = ${addedUp(before)} = ${kg(totalBefore, TOTAL_FIGURES)}$`,
    },
    { id: 'after', prompt: 'Total mass after (kg)', unit: 'kg', expected: totalAfter, figures: TOTAL_FIGURES, working: afterWorking },
    {
      id: 'unknown',
      prompt: `Mass of ${unknownName} (kg)`,
      unit: 'kg',
      expected: unknown,
      figures,
      working: `$m_{\\mathrm{${unknownName}}} = m_{\\mathrm{after}} - ${texNumber(knownMass, TOTAL_FIGURES)} = ${kg(unknown, figures)}$`,
    },
  ];
};
