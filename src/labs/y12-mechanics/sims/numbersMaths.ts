import { fmt } from '../../../simulation/format';

export type Random = () => number;

const SUPERSCRIPTS: Readonly<Record<string, string>> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

export const superscript = (power: number) => [...String(power)].map((c) => SUPERSCRIPTS[c] ?? c).join('');

const grouped = (value: number, maximumFractionDigits = 0) => value.toLocaleString('en-NZ', { maximumFractionDigits });

/* ---------- powers of ten explorer ---------- */

export const MIN_POWER = -9;
export const MAX_POWER = 9;

const EXAMPLES: Readonly<Record<number, string>> = {
  [-9]: '1 nm: about the width of a sugar molecule.',
  [-8]: '10 nm: the size of features on a modern computer chip.',
  [-7]: '100 nm: a small virus.',
  [-6]: '1 µm: a bacterium.',
  [-5]: '10 µm: about the size of a red blood cell (8 µm).',
  [-4]: '0.1 mm: the width of a human hair (about 80 µm).',
  [-3]: '1 mm: a grain of sand.',
  [-2]: '1 cm: the width of a fingernail.',
  [-1]: '10 cm: the width of your hand.',
  0: '1 m: a long stride.',
  1: '10 m: the length of a classroom.',
  2: '100 m: the length of a rugby field.',
  3: '1 km: about a 12-minute walk.',
  4: '10 km: the cruising height of a passenger jet.',
  5: '100 km: where space begins.',
  6: '1000 km: roughly the length of the North Island.',
  7: '10 000 km: Earth is about 12 700 km across.',
  8: '100 000 km: the Moon is 384 000 km away (3.84 × 10⁸ m).',
  9: '1 Gm, a million km: the Sun is 1.39 × 10⁹ m across.',
};

const WORDS: Readonly<Record<number, string>> = {
  9: 'one billion',
  8: 'one hundred million',
  7: 'ten million',
  6: 'one million',
  5: 'one hundred thousand',
  4: 'ten thousand',
  3: 'one thousand',
  2: 'one hundred',
  1: 'ten',
  0: 'one',
  [-1]: 'one tenth',
  [-2]: 'one hundredth',
  [-3]: 'one thousandth',
  [-4]: 'one ten-thousandth',
  [-5]: 'one hundred-thousandth',
  [-6]: 'one millionth',
  [-7]: 'one ten-millionth',
  [-8]: 'one hundred-millionth',
  [-9]: 'one billionth',
};

const PREFIXED_METRES: readonly (readonly [power: number, unit: string])[] = [[9, 'Gm'], [6, 'Mm'], [3, 'km'], [0, 'm'], [-2, 'cm'], [-3, 'mm'], [-6, 'µm'], [-9, 'nm']];

export const powerOfTenFigures = (power: number) => {
  const prefixed = PREFIXED_METRES.filter(([p]) => power - p >= -1 && power - p <= 3 && (p !== -2 || power === -2 || power === -1)).map(([p, unit]) => `${grouped(10 ** (power - p), 1)} ${unit}`);

  return {
    size: `10${superscript(power)} m`,
    standard: `1 × 10${superscript(power)} m`,
    written: `${power >= 0 ? grouped(10 ** power) : `0.${'0'.repeat(-power - 1)}1`} m`,
    words: power > 0 ? `${WORDS[power]} metres` : power === 0 ? 'one metre' : `${WORDS[power]} of a metre`,
    prefixed: prefixed.slice(0, 2).join(' = '),
    example: EXAMPLES[power] ?? '',
  };
};

/* ---------- unit converter ---------- */

export type Quantity = 'len' | 'mass' | 'time' | 'energy' | 'speed';
type UnitList = readonly (readonly [unit: string, size: number])[];

export const UNITS: Readonly<Record<Quantity, UnitList>> = {
  len: [['nm', 1e-9], ['µm', 1e-6], ['mm', 1e-3], ['cm', 1e-2], ['m', 1], ['km', 1e3], ['Mm', 1e6], ['Gm', 1e9]],
  mass: [['µg', 1e-9], ['mg', 1e-6], ['g', 1e-3], ['kg', 1], ['tonne', 1e3]],
  time: [['ns', 1e-9], ['µs', 1e-6], ['ms', 1e-3], ['s', 1], ['min', 60], ['h', 3600]],
  energy: [['mJ', 1e-3], ['J', 1], ['kJ', 1e3], ['MJ', 1e6], ['GJ', 1e9]],
  speed: [['m s⁻¹', 1], ['km h⁻¹', 1 / 3.6]],
};

export const QUANTITY_NAMES: readonly (readonly [Quantity, string])[] = [['len', 'Length'], ['mass', 'Mass'], ['time', 'Time'], ['energy', 'Energy'], ['speed', 'Speed']];

export const CONVERTER_DEFAULTS: Readonly<Record<Quantity, { from: string; to: string; value: string }>> = {
  len: { from: 'nm', to: 'm', value: '450' },
  mass: { from: 'g', to: 'kg', value: '250' },
  time: { from: 'ms', to: 's', value: '50' },
  energy: { from: 'kJ', to: 'J', value: '3.5' },
  speed: { from: 'km h⁻¹', to: 'm s⁻¹', value: '72' },
};

const CLOCK_UNITS = ['min', 'h'];

const plainNumber = (x: number) => {
  if (x === 0) return '0';
  const size = Math.abs(x);
  if (size >= 0.001 && size < 1e5) return fmt(x, 4).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');

  return fmt(x, 3);
};

const sizeOf = (quantity: Quantity, unit: string) => UNITS[quantity].find(([name]) => name === unit)?.[1] ?? 1;

export const convertUnits = (quantity: Quantity, value: number, from: string, to: string) => {
  if (!Number.isFinite(value)) return null;
  const ratio = sizeOf(quantity, from) / sizeOf(quantity, to);
  let how: string;
  if (from === to) how = 'Same unit.';
  else if (quantity === 'speed') how = from === 'km h⁻¹' ? 'Divide by 3.6: 1 km h⁻¹ = 1000 m ÷ 3600 s.' : 'Multiply by 3.6.';
  else if (CLOCK_UNITS.includes(from) || CLOCK_UNITS.includes(to)) how = `1 ${from} = ${plainNumber(ratio)} ${to}, so multiply by ${plainNumber(ratio)}.`;
  else {
    const power = Math.round(Math.log10(ratio));
    const places = Math.abs(power);
    how = `1 ${from} = 10${superscript(power)} ${to}, so ${power > 0 ? 'multiply' : 'divide'} by ${grouped(10 ** places)}${places >= 3 ? ` (move the decimal point ${places} places ${power > 0 ? 'right' : 'left'})` : ''}.`;
  }

  return { result: `${plainNumber(value * ratio)} ${to}`, how };
};

/* ---------- practice questions ---------- */

export type PracticeType = 'mix' | 'mul' | 'div' | 'add' | 'conv';
export type PracticeQuestion = { readonly text: string; readonly answer: number; readonly unit: string; readonly working: readonly string[] };

export const PRACTICE_TYPES: readonly (readonly [PracticeType, string])[] = [['mix', 'Mixed'], ['mul', 'Multiply'], ['div', 'Divide'], ['add', 'Add & subtract'], ['conv', 'Convert units']];

const CONVERSIONS: readonly (readonly [unit: string, power: number, base: string, what: string])[] = [
  ['nm', -9, 'm', 'wavelength of light'],
  ['µm', -6, 'm', 'width of a hair'],
  ['mm', -3, 'm', 'extension of a spring'],
  ['km', 3, 'm', 'distance'],
  ['MJ', 6, 'J', 'energy'],
  ['ms', -3, 's', 'contact time'],
  ['GW', 9, 'W', 'power station output'],
  ['g', -3, 'kg', 'mass'],
];

const MATCH_TOLERANCE = 0.011;

const times = (m: number, e: number) => `${m.toFixed(1)} × 10${superscript(e)}`;
const signed = (n: number) => (n < 0 ? `(−${-n})` : String(n));
const unsigned = (n: number) => signed(n).replace(/[()]/g, '');
const randomInt = (random: Random, low: number, high: number) => low + Math.floor(random() * (high - low + 1));
const randomMantissa = (random: Random) => randomInt(random, 11, 99) / 10;

const toStandard = (x: number): [number, number] => {
  const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9);
  const m = x / 10 ** e;

  return Math.abs(m) >= 9.995 ? [m / 10, e + 1] : [m, e];
};

export const standardForm = (x: number) => {
  const [m, e] = toStandard(x);

  return `${Math.round(m * 100) / 100} × 10${superscript(e)}`;
};

export const practiceQuestion = (type: PracticeType, random: Random = Math.random): PracticeQuestion => {
  const kind = type === 'mix' ? (['mul', 'div', 'add', 'conv'] as const)[randomInt(random, 0, 3)] ?? 'mul' : type;
  if (kind === 'mul') {
    const a = randomMantissa(random);
    const b = randomMantissa(random);
    const p = randomInt(random, -6, 6);
    const q = randomInt(random, -6, 6);
    const answer = a * 10 ** p * b * 10 ** q;
    const product = a * b;

    return {
      text: `(${times(a, p)}) × (${times(b, q)})`,
      answer,
      unit: '',
      working: [`Multiply the numbers: ${a.toFixed(1)} × ${b.toFixed(1)} = ${fmt(product, 3)}`, `Add the powers: ${signed(p)} + ${signed(q)} = ${unsigned(p + q)}`, product < 10 ? `Answer: ${standardForm(answer)}` : `${fmt(product, 3)} × 10${superscript(p + q)} = ${standardForm(answer)} (tidied into standard form)`],
    };
  }
  if (kind === 'div') {
    const a = randomMantissa(random);
    const b = randomMantissa(random);
    const p = randomInt(random, -6, 8);
    const q = randomInt(random, -6, 6);
    const answer = (a * 10 ** p) / (b * 10 ** q);
    const quotient = a / b;

    return {
      text: `(${times(a, p)}) ÷ (${times(b, q)})`,
      answer,
      unit: '',
      working: [`Divide the numbers: ${a.toFixed(1)} ÷ ${b.toFixed(1)} = ${fmt(quotient, 3)}`, `Subtract the powers: ${signed(p)} − ${signed(q)} = ${unsigned(p - q)}`, quotient >= 1 ? `Answer: ${standardForm(answer)}` : `${fmt(quotient, 3)} × 10${superscript(p - q)} = ${standardForm(answer)} (tidied into standard form)`],
    };
  }
  if (kind === 'add') {
    const a = randomMantissa(random);
    const b = randomMantissa(random);
    const p = randomInt(random, -5, 6);
    const gap = randomInt(random, 1, 2);
    const q = p - gap;
    const isPlus = random() < 0.6;
    const shifted = b / 10 ** gap;
    const answer = isPlus ? a * 10 ** p + b * 10 ** q : a * 10 ** p - b * 10 ** q;
    const verb = isPlus ? 'Add' : 'Subtract';
    const sign = isPlus ? '+' : '−';

    return {
      text: `${times(a, p)} ${sign} ${times(b, q)}`,
      answer,
      unit: '',
      working: [`Make the powers the same: ${times(b, q)} = ${fmt(shifted, 3)} × 10${superscript(p)}`, `${verb} the numbers: ${a.toFixed(1)} ${sign} ${fmt(shifted, 3)} = ${fmt(isPlus ? a + shifted : a - shifted, 4)}`, `Answer: ${standardForm(answer)} (keep the power: don't add or subtract powers)`],
    };
  }
  const [unit, power, base, what] = CONVERSIONS[randomInt(random, 0, CONVERSIONS.length - 1)] ?? CONVERSIONS[0]!;
  const value = randomInt(random, 12, 950);
  const answer = value * 10 ** power;

  return {
    text: `Convert ${value} ${unit} (${/^[aeiou]/.test(what) ? 'an' : 'a'} ${what}) into ${base}.`,
    answer,
    unit: base,
    working: [`1 ${unit} = 10${superscript(power)} ${base}`, `${value} × 10${superscript(power)} ${base}`, `In standard form: ${standardForm(answer)} ${base}`],
  };
};

export const questionPrompt = (question: PracticeQuestion) => (question.text.startsWith('Convert') ? question.text : `${question.text} = ?`);

export type Verdict = { readonly tone: 'ok' | 'bad' | 'info'; readonly text: string; readonly isRight: boolean };

export const markAnswer = (question: PracticeQuestion, mantissa: number, power: number): Verdict => {
  if (!Number.isFinite(mantissa) || !Number.isFinite(power)) return { tone: 'info', text: 'Fill in both boxes: the number part and the power of ten.', isRight: false };
  const value = mantissa * 10 ** power;
  const isRight = Math.abs(value - question.answer) <= Math.abs(question.answer) * MATCH_TOLERANCE;
  if (!isRight) return { tone: 'bad', text: `Not quite. The answer is ${standardForm(question.answer)}${question.unit ? ` ${question.unit}` : ''}. Open the working to see how.`, isRight };
  const isStandard = Math.abs(mantissa) >= 1 && Math.abs(mantissa) < 10;

  return { tone: 'ok', text: isStandard ? 'Correct.' : `Correct, but not in standard form. The number part should be between 1 and 10: ${standardForm(question.answer)}.`, isRight };
};
