import { shuffle, type SpotQuestion } from '../../components/content/examPractice';
import type { QuizQuestion } from '../../components/content/Quiz';
import { superscript } from '../../simulation/format';
import type { Random } from '../../simulation/random';
import { C_SQUARED, FUSION_ENERGY_J, FUSION_MASS_DEFECT_KG } from './physics';

/** Front numbers are rounded to this many figures, so 28.2 / 10 is 2.82 and not 2.8200000000000003. */
const FRONT_FIGURES = 10;

export type StandardForm = { readonly front: number; readonly power: number };

const clean = (value: number) => Number(value.toPrecision(FRONT_FIGURES));

/** front has one non-zero digit before the point (1 <= |front| < 10). */
export const standardForm = (value: number): StandardForm => {
  const [front = '0', power = '0'] = value.toExponential(FRONT_FIGURES - 1).split('e');

  return { front: Number(front), power: Number(power) };
};

/** Moves the decimal point: places > 0 moves it left (front / 10^places, power + places). The value is unchanged. */
export const movePoint = ({ front, power }: StandardForm, places: number): StandardForm => ({ front: clean(front / 10 ** places), power: power + places });

export const isTidy = ({ front }: StandardForm) => Math.abs(front) >= 1 && Math.abs(front) < 10;

/** The same value with one digit before the point. */
export const tidy = ({ front, power }: StandardForm): StandardForm => {
  const tidyFront = standardForm(front);

  return { front: tidyFront.front, power: power + tidyFront.power };
};

/** A number without an exponent, however many places it runs to. */
export const plainNumber = (value: number) => value.toLocaleString('en', { maximumFractionDigits: FRONT_FIGURES, useGrouping: false });

/** TeX for the number, keeping an untidy front as it is. */
export const texForm = ({ front, power }: StandardForm) => `${plainNumber(front)} \\times 10^{${power}}`;

const powerTex = (power: number) => `$10^{${power}}$`;

// Drill questions

export const POWER_QUIZ_SIZE = 6;

const MIN_POWER = -31;
const MAX_POWER = 17;
const MIN_ENERGY_POWER = -20;
const MAX_ENERGY_POWER = -5;
const FRONT_PLACES = 2;
const C_SQUARED_POWER = 16;
const C_SQUARED_FRONT = 9;
const C_SQUARED_SHARE = 0.5;
const DISTRACTOR_COUNT = 3;
const NEARBY_POWERS = [1, -1, 2, -2, 3, -3];
const FIRST_FRONT_HUNDREDTHS = 100;
const LAST_FRONT_HUNDREDTHS = 999;
/** Scales that leave a front with a digit count other than one before the point. */
const UNTIDY_SCALES = [-4, -3, -1, 0, 1] as const;
const SQUARE_BASES: readonly [readonly [front: number, power: number], ...(readonly [number, number])[]] = [
  [3, 8],
  [1.5, 6],
  [2, 5],
  [4, -3],
  [6, -5],
];

const WORKING_HINT = 'Multiply or divide the front numbers, combine the powers, then tidy so there is one digit before the point.';
const TIDY_HINT = 'Move the point until there is one digit before it. Each place left adds 1 to the power; each place right takes 1 off.';

type PowerProblem = {
  readonly prompt: string;
  readonly answer: StandardForm;
  /** The real value, worked out directly. The tests check the answer against it. */
  readonly exact: number;
  /** Powers a student gets from a real slip. */
  readonly slips: readonly number[];
  readonly working: string;
};

type Builder = (random: Random) => PowerProblem;

const randomInt = (random: Random, min: number, max: number) => min + Math.floor(random() * (max - min + 1));

const pick = <T>(random: Random, items: readonly [T, ...T[]]): T => items[Math.floor(random() * items.length)] ?? items[0];

const randomFront = (random: Random) => randomInt(random, FIRST_FRONT_HUNDREDTHS, LAST_FRONT_HUNDREDTHS) / 100;

const fixedFront = (front: number) => front.toFixed(FRONT_PLACES);

const chain = (...steps: readonly string[]) => `$${steps.join(' = ')}$`;

/** The untidy line is left out when the product already has one digit before the point. */
const tidyingSteps = (untidy: StandardForm, answer: StandardForm) => (isTidy(untidy) ? [] : [texForm(answer)]);

const multiply: Builder = (random) => {
  const a = randomFront(random);
  const p = randomInt(random, MIN_POWER, MAX_POWER);
  const [b, q] = random() < C_SQUARED_SHARE ? [C_SQUARED_FRONT, C_SQUARED_POWER] : [randomFront(random), randomInt(random, MIN_POWER, MAX_POWER)];
  const untidy = { front: clean(a * b), power: p + q };
  const answer = tidy(untidy);

  return {
    prompt: `Multiply $(${fixedFront(a)} \\times 10^{${p}})(${fixedFront(b)} \\times 10^{${q}})$. What is the power of ten in standard form?`,
    answer,
    exact: a * 10 ** p * (b * 10 ** q),
    slips: [untidy.power, p - q, q - p, -(p + q), p * q],
    working: `${chain(`(${fixedFront(a)} \\times 10^{${p}})(${fixedFront(b)} \\times 10^{${q}})`, `(${fixedFront(a)} \\times ${fixedFront(b)}) \\times 10^{(${p}) + (${q})}`, texForm(untidy), ...tidyingSteps(untidy, answer))}. ${WORKING_HINT}`,
  };
};

const divide: Builder = (random) => {
  const a = randomFront(random);
  const p = randomInt(random, MIN_ENERGY_POWER, MAX_ENERGY_POWER);
  const untidy = { front: clean(a / C_SQUARED_FRONT), power: p - C_SQUARED_POWER };
  const answer = tidy(untidy);

  return {
    prompt: `A reaction releases $E = ${fixedFront(a)} \\times 10^{${p}}\\,\\mathrm{J}$ and $c^{2} = 9.00 \\times 10^{16}\\,\\mathrm{m^{2}\\,s^{-2}}$. Find $\\Delta m = E \\div c^{2}$. What is the power of ten in standard form?`,
    answer,
    exact: (a * 10 ** p) / C_SQUARED,
    slips: [untidy.power, p + C_SQUARED_POWER, C_SQUARED_POWER - p, -untidy.power, p * C_SQUARED_POWER],
    working: `${chain(`\\frac{${fixedFront(a)} \\times 10^{${p}}}{9.00 \\times 10^{16}}`, `\\frac{${fixedFront(a)}}{9.00} \\times 10^{(${p}) - 16}`, texForm(untidy), ...tidyingSteps(untidy, answer))}. ${WORKING_HINT}`,
  };
};

const tidyUp: Builder = (random) => {
  const hundredths = randomInt(random, FIRST_FRONT_HUNDREDTHS, LAST_FRONT_HUNDREDTHS);
  const untidy = { front: clean(hundredths * 10 ** pick(random, UNTIDY_SCALES)), power: randomInt(random, MIN_POWER, MAX_POWER) };
  const answer = tidy(untidy);

  return {
    prompt: `Write $${texForm(untidy)}$ in standard form. What is the power of ten?`,
    answer,
    exact: untidy.front * 10 ** untidy.power,
    slips: [untidy.power, -untidy.power, -answer.power],
    working: `${chain(texForm(untidy), texForm(answer))}. ${TIDY_HINT}`,
  };
};

const square: Builder = (random) => {
  const [a, p] = pick(random, SQUARE_BASES);
  const untidy = { front: clean(a * a), power: 2 * p };
  const answer = tidy(untidy);

  return {
    prompt: `Square $${fixedFront(a)} \\times 10^{${p}}$. What is the power of ten in standard form?`,
    answer,
    exact: (a * 10 ** p) ** 2,
    slips: [p, p * p, -2 * p, untidy.power, p + 2],
    working: `${chain(`(${fixedFront(a)} \\times 10^{${p}})^{2}`, `${fixedFront(a)}^{2} \\times 10^{2 \\times (${p})}`, texForm(untidy), ...tidyingSteps(untidy, answer))}. Square the front number, double the power, then tidy.`,
  };
};

const BUILDERS: readonly [Builder, ...Builder[]] = [multiply, divide, tidyUp, square];

export const createPowerProblems = (random: Random): PowerProblem[] => Array.from({ length: POWER_QUIZ_SIZE }, () => pick(random, BUILDERS)(random));

/** Three powers that differ from each other and the answer: the slips first, then nearby powers. */
const pickDistractors = (answer: number, slips: readonly number[]) => {
  const distractors = new Set<number>();
  for (const candidate of [...slips, ...NEARBY_POWERS.map((offset) => answer + offset)]) {
    if (distractors.size === DISTRACTOR_COUNT) break;
    if (candidate !== answer) distractors.add(candidate);
  }

  return [...distractors];
};

export const createPowerQuestions = (random: Random): QuizQuestion[] =>
  createPowerProblems(random).map(({ prompt, answer, slips, working }, index) => {
    const powers = shuffle([answer.power, ...pickDistractors(answer.power, slips)], random);

    return {
      id: `power-${index}`,
      prompt,
      options: powers.map(powerTex),
      answerIndex: powers.indexOf(answer.power),
      explanation: `$10^{${answer.power}}$. ${working}`,
    };
  });

// Student slips

export const MASS_ENERGY_SLIPS: readonly SpotQuestion[] = [
  {
    question: 'Deuterium (3.344 × 10⁻²⁷ kg) and tritium (5.008 × 10⁻²⁷ kg) fuse into helium-4 (6.646 × 10⁻²⁷ kg) and a neutron (1.675 × 10⁻²⁷ kg). Find the energy released.',
    answer: [
      'Mass before = 3.344 × 10⁻²⁷ + 5.008 × 10⁻²⁷ = 8.352 × 10⁻²⁷ kg',
      'Mass after = 6.646 × 10⁻²⁷ + 1.675 × 10⁻²⁷ = 8.321 × 10⁻²⁷ kg',
      'Mass lost = 8.352 × 10⁻²⁷ - 8.321 × 10⁻²⁷ = 0.031 × 10⁻²⁷ = 3.1 × 10⁻²⁹ kg',
      'E = mc = 3.1 × 10⁻²⁹ × 3.00 × 10⁸ = 9.3 × 10⁻²¹ J',
    ],
    bad: 3,
    fix: 'The speed of light must be **squared**: $E = \\Delta m c^{2}$, with $c^{2} = 9.00 \\times 10^{16}\\,\\mathrm{m^{2}\\,s^{-2}}$. So $E = 3.1 \\times 10^{-29} \\times 9.00 \\times 10^{16} = 2.8 \\times 10^{-12}\\,\\mathrm{J}$.',
  },
  {
    question: 'The products of a fission reaction have 3.1 × 10⁻²⁵ g less mass than the reactants. Find the energy released.',
    answer: [
      'The formula E = Δm c² has c² = 9.00 × 10¹⁶ m² s⁻².',
      'Δm = 3.1 × 10⁻²⁵, and I leave it in grams because it is already in standard form.',
      'E = 3.1 × 10⁻²⁵ × 9.00 × 10¹⁶ = 27.9 × 10⁻⁹ = 2.79 × 10⁻⁸ J',
    ],
    bad: 1,
    fix: 'The formula needs the mass in **kg**, and 1 g = 10⁻³ kg. So $\\Delta m = 3.1 \\times 10^{-28}\\,\\mathrm{kg}$ and $E = 3.1 \\times 10^{-28} \\times 9.00 \\times 10^{16} = 2.79 \\times 10^{-11}\\,\\mathrm{J}$.',
  },
  {
    question: 'A fusion reaction loses 3.135 × 10⁻²⁹ kg. Find the energy released, using a calculator.',
    answer: [
      'Δm = 3.135 × 10⁻²⁹ kg and c² = 9.00 × 10¹⁶ m² s⁻².',
      'I typed 3.135 ×10ˣ 29 × 9 ×10ˣ 16 =',
      'The calculator shows 2.82 × 10⁴⁶.',
      'So E = 2.82 × 10⁴⁶ J.',
    ],
    bad: 1,
    fix: 'The power of the mass is **negative**. Press the (−) key before 29: 3.135 ×10ˣ (−) 29 × 9 ×10ˣ 16 = gives $2.82 \\times 10^{-12}\\,\\mathrm{J}$.',
  },
  {
    question: 'A decay takes a nucleus of mass 6.645 × 10⁻²⁷ kg and loses 3.1 × 10⁻²⁹ kg as energy. Find the mass left and the energy released.',
    answer: [
      'Mass before = 6.645 × 10⁻²⁷ kg and mass lost = 3.1 × 10⁻²⁹ kg.',
      'Mass left = 6.645 × 10⁻²⁷ - 3.1 × 10⁻²⁹ = 3.545 × 10⁻²⁷ kg',
      'E = 3.1 × 10⁻²⁹ × 9.00 × 10¹⁶ = 2.79 × 10⁻¹² J',
    ],
    bad: 1,
    fix: 'The powers differ, so the front numbers cannot be subtracted yet. Write $3.1 \\times 10^{-29} = 0.031 \\times 10^{-27}$, then $6.645 - 0.031 = 6.614$, so the mass left is $6.614 \\times 10^{-27}\\,\\mathrm{kg}$.',
  },
];

// Calculator keys

export type KeyPress = { readonly key: string; readonly display: string };

/** E = 3.135 x 10^-29 x 9.00 x 10^16 on a scientific calculator. */
export const KEY_PRESSES: readonly KeyPress[] = [
  { key: '3.135', display: '3.135' },
  { key: '×10ˣ', display: '3.135×10' },
  { key: '(−)', display: '3.135×10⁻' },
  { key: '29', display: '3.135×10⁻²⁹' },
  { key: '×', display: '3.135×10⁻²⁹×' },
  { key: '9', display: '3.135×10⁻²⁹×9' },
  { key: '×10ˣ', display: '3.135×10⁻²⁹×9×10' },
  { key: '16', display: '3.135×10⁻²⁹×9×10¹⁶' },
  { key: '=', display: '2.82×10⁻¹²' },
];

// Estimates

export type Estimate = {
  readonly id: string;
  readonly question: string;
  readonly options: readonly (readonly [power: number, label: string])[];
  readonly answerPower: number;
  readonly reason: string;
};

const option = (power: number, unit: string) => [power, `$10^{${power}}\\,\\mathrm{${unit}}$`] as const;

const MASS_DEFECT_POWER = standardForm(FUSION_MASS_DEFECT_KG).power;
const ENERGY_POWER = standardForm(FUSION_ENERGY_J).power;

export const ESTIMATES: readonly Estimate[] = [
  {
    id: 'mass',
    question: 'In D + T fusion, roughly what power of ten is the mass lost, Δm?',
    options: [option(MASS_DEFECT_POWER + 2, 'kg'), option(MASS_DEFECT_POWER, 'kg'), option(MASS_DEFECT_POWER - 2, 'kg')],
    answerPower: MASS_DEFECT_POWER,
    reason: 'One nucleus is about $10^{-27}\\,\\mathrm{kg}$ and only a small share of it is lost, so the mass lost is a couple of powers smaller.',
  },
  {
    id: 'energy',
    question: 'In D + T fusion, roughly what power of ten is the energy released, E?',
    options: [option(ENERGY_POWER + 2, 'J'), option(ENERGY_POWER, 'J'), option(ENERGY_POWER - 2, 'J')],
    answerPower: ENERGY_POWER,
    reason: 'Multiplying by $c^{2} = 9.00 \\times 10^{16}\\,\\mathrm{m^{2}\\,s^{-2}}$ adds 16 to the power: $10^{-29} \\times 10^{16} = 10^{-13}$. The front numbers give $3.1 \\times 9.00 = 28$, which has two digits, so tidying takes the power up one more, to $10^{-12}$.',
  },
];

export const UNTIDY_EXAMPLES: readonly [StandardForm, ...StandardForm[]] = [
  { front: 28.2, power: -13 },
  { front: 0.0313, power: -27 },
  { front: 2821.5, power: -15 },
];

export const powerLabel = (power: number) => `10${superscript(power)}`;
