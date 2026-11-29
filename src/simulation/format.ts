const SUPERSCRIPTS: Readonly<Record<string, string>> = {
  '-': '⁻',
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

const PICO: readonly [number, string] = [1e-12, 'p'];

const SI_PREFIXES: readonly (readonly [number, string])[] = [
  [1e9, 'G'],
  [1e6, 'M'],
  [1e3, 'k'],
  [1, ''],
  [1e-3, 'm'],
  [1e-6, 'µ'],
  [1e-9, 'n'],
  PICO,
];

const NICE_STEPS = [1, 2, 2.5, 5];
const DEFAULT_SIGNIFICANT_FIGURES = 3;
/** A value just under a prefix boundary, such as 999.96 m, rounds up to the next prefix. */
const PREFIX_ROUNDING = 0.9995;
const EXPONENT_PATTERN = /\^\+?(-?\d+)/;

export const superscript = (digits: string | number) => [...String(digits)].map((char) => SUPERSCRIPTS[char] ?? char).join('');

/** Rounds up to 1, 2, 2.5, 5 or 10 times a power of ten, for axis steps. */
export const nice = (value: number) => {
  if (!(value > 0)) return 1;

  const power = Math.pow(10, Math.floor(Math.log10(value)));
  const mantissa = value / power;
  const step = NICE_STEPS.find((candidate) => mantissa <= candidate) ?? 10;

  return step * power;
};

/** Short number text: significant figures, and a x10 power with a superscript for very large or small values. */
export const fmt = (value: number, figures = DEFAULT_SIGNIFICANT_FIGURES) => {
  if (!isFinite(value)) return '—';
  if (value === 0) return '0';

  const size = Math.abs(value);
  if (size >= 1e4 || size < 1e-3) return value.toExponential(figures - 1).replace('e', '×10^').replace(EXPONENT_PATTERN, (_match, exponent: string) => superscript(exponent));

  return (+value.toPrecision(figures)).toString();
};

/** Fixed decimal places as text, for readouts. */
export const fixed = (value: number, places: number) => value.toFixed(places);

/** Scientific notation with spaces around the multiplication sign, for readouts. */
export const sci = (value: number, figures = DEFAULT_SIGNIFICANT_FIGURES) => fmt(value, figures).replace('×', ' × ');

/** Engineering notation with an SI prefix, for example '4.7 kΩ'. */
export const eng = (value: number, unit: string, figures = DEFAULT_SIGNIFICANT_FIGURES) => {
  if (value === 0) return `0 ${unit}`;

  const size = Math.abs(value);
  const [scale, prefix] = SI_PREFIXES.find(([limit]) => size >= limit * PREFIX_ROUNDING) ?? PICO;

  return `${+(value / scale).toPrecision(figures)} ${prefix}${unit}`;
};
