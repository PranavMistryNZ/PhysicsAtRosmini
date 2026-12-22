/** Exponents of the SI base units, in the order of BASE_UNITS. Half powers are exact in binary, so equality is exact. */
export type Dimension = readonly number[];

export type DimensionResult = { readonly kind: 'dimension'; readonly dimension: Dimension } | { readonly kind: 'error'; readonly message: string };

export type SymbolTable = Readonly<Record<string, Dimension>>;

const BASE_UNITS = ['kg', 'm', 's', 'A', 'K', 'mol'] as const;
const TOKEN = /\d+(?:\.\d+)?|[A-Za-z][A-Za-z0-9]*|[-+*/^()]/g;

const dim = (kg: number, m: number, s: number, A = 0, K = 0, mol = 0): Dimension => [kg, m, s, A, K, mol];

const NONE = dim(0, 0, 0);

const LENGTH = dim(0, 1, 0);
const SPEED = dim(0, 1, -1);
const FORCE = dim(1, 1, -2);
const FREQUENCY = dim(0, 0, -1);
const CHARGE = dim(0, 0, 1, 1);

/** Symbols used in NCEA and Scholarship physics, written the way a student types them. */
export const PHYSICS_SYMBOLS: SymbolTable = {
  v: SPEED,
  c: SPEED,
  a: dim(0, 1, -2),
  g: dim(0, 1, -2),
  F: FORCE,
  T: FORCE,
  m: dim(1, 0, 0),
  mu: dim(1, -1, 0),
  rho: dim(1, -3, 0),
  E: dim(1, 2, -2),
  P: dim(1, 2, -3),
  V: dim(1, 2, -3, -1),
  I: dim(0, 0, 0, 1),
  R: dim(1, 2, -3, -2),
  C: dim(-1, -2, 4, 2),
  L: dim(1, 2, -2, -2),
  B: dim(1, 0, -2, -1),
  q: CHARGE,
  e: CHARGE,
  h: dim(1, 2, -1),
  f: FREQUENCY,
  omega: FREQUENCY,
  lambda: LENGTH,
  x: LENGTH,
  d: LENGTH,
  r: LENGTH,
  A: dim(0, 2, 0),
  t: dim(0, 0, 1),
  k: dim(1, 0, -2),
  G: dim(-1, 3, -2),
  epsilon0: dim(-1, -3, 4, 2),
  mu0: dim(1, 1, -2, -2),
  theta: NONE,
  pi: NONE,
};

const multiply = (left: Dimension, right: Dimension, sign: 1 | -1): Dimension => left.map((exponent, index) => exponent + sign * (right[index] ?? 0));

const power = (base: Dimension, exponent: number): Dimension => base.map((value) => value * exponent);

export const isSameDimension = (left: Dimension, right: Dimension) => left.every((exponent, index) => exponent === right[index]);

export const formatDimension = (dimension: Dimension) => {
  const parts = BASE_UNITS.flatMap((unit, index) => {
    const exponent = dimension[index] ?? 0;
    if (exponent === 0) return [];

    return [exponent === 1 ? unit : `${unit}^${exponent}`];
  });

  return parts.length === 0 ? 'dimensionless' : parts.join(' ');
};

const tokenize = (text: string) => {
  const tokens = text.match(TOKEN) ?? [];
  if (tokens.join('') !== text.replace(/\s+/g, '')) throw new Error(`unexpected character in "${text}"`);

  return tokens;
};

/** Parses products, quotients, powers, sqrt() and sums, throwing a readable message when the text is not a dimension. */
const parse = (text: string, symbols: SymbolTable): Dimension => {
  const tokens = tokenize(text);
  let position = 0;

  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const expect = (token: string) => {
    if (take() !== token) throw new Error(`expected "${token}"`);
  };
  const isNumber = (token: string | undefined) => token !== undefined && /^\d/.test(token);
  const isName = (token: string | undefined) => token !== undefined && /^[A-Za-z]/.test(token);

  const parseNumber = () => {
    const token = take();
    if (!isNumber(token)) throw new Error('expected a number in the power');

    return Number(token);
  };

  const takeSign = () => {
    if (peek() !== '-') return 1;

    take();

    return -1;
  };

  /** A plain number, or a bracketed fraction such as (1/2) or (-3/2). */
  const parseExponent = () => {
    if (peek() !== '(') return parseNumber();

    take();
    const sign = takeSign();
    const numerator = parseNumber();
    let exponent = numerator;
    if (peek() === '/') {
      take();
      exponent = numerator / parseNumber();
    }
    expect(')');

    return sign * exponent;
  };

  const parseAtom = (): Dimension => {
    const token = take();
    if (token === undefined) throw new Error('the expression ends too soon');
    if (isNumber(token)) return NONE;
    if (token === '(') {
      const inner = parseSum();
      expect(')');

      return inner;
    }
    if (token === 'sqrt') {
      expect('(');
      const inner = parseSum();
      expect(')');

      return power(inner, 0.5);
    }

    const symbol = symbols[token];
    if (!symbol) throw new Error(`unknown symbol "${token}"`);

    return symbol;
  };

  const parseFactor = () => {
    const base = parseAtom();
    if (peek() !== '^') return base;

    take();
    const sign = takeSign();

    return power(base, sign * parseExponent());
  };

  const parseProduct = () => {
    let result = parseFactor();

    // A space between two factors multiplies them, as in "T mu".
    for (let next = peek(); next === '*' || next === '/' || next === '(' || isNumber(next) || isName(next); next = peek()) {
      const isDivision = next === '/';
      if (next === '*' || isDivision) take();
      result = multiply(result, parseFactor(), isDivision ? -1 : 1);
    }

    return result;
  };

  const parseSum = (): Dimension => {
    if (peek() === '-' || peek() === '+') take();
    const result = parseProduct();

    for (let next = peek(); next === '+' || next === '-'; next = peek()) {
      take();
      const term = parseProduct();
      const isAdding = next === '+';
      if (!isSameDimension(result, term)) throw new Error(`cannot ${isAdding ? 'add' : 'subtract'} ${formatDimension(term)} ${isAdding ? 'to' : 'from'} ${formatDimension(result)}`);
    }

    return result;
  };

  const result = parseSum();
  if (position < tokens.length) throw new Error(`unexpected "${peek()}"`);

  return result;
};

export const dimensionOf = (expression: string, symbols: SymbolTable = PHYSICS_SYMBOLS): DimensionResult => {
  try {
    return { kind: 'dimension', dimension: parse(expression, symbols) };
  } catch (error) {
    return { kind: 'error', message: error instanceof Error ? error.message : String(error) };
  }
};

export type Drill = {
  readonly left: string;
  readonly right: string;
  /** The equation as shown, in `$...$` TeX. `left` and `right` are what is typed into the checker. */
  readonly formula: string;
  readonly isConsistent: boolean;
  /** Shown with `$...$` maths. */
  readonly explanation: string;
};

export const DRILLS: readonly Drill[] = [
  { left: 'v', right: 'sqrt(T / mu)', formula: '$v = \\sqrt{T / \\mu}$', isConsistent: true, explanation: '$T / \\mu$ is N per kg per metre, which is $\\mathrm{m^2\\,s^{-2}}$, so the root is a speed.' },
  {
    left: 'v',
    right: 'sqrt(T mu)',
    formula: '$v = \\sqrt{T \\mu}$',
    isConsistent: false,
    explanation: '$T \\mu$ is $\\mathrm{kg^2\\,m^{-1}\\,s^{-2}}$, not a speed squared. The tension must be divided by the linear density.',
  },
  { left: 'E', right: '1 / 2 m v^2', formula: '$E = \\frac{1}{2} m v^2$', isConsistent: true, explanation: 'Kinetic energy: $\\mathrm{kg\\,m^2\\,s^{-2}}$ is a joule.' },
  { left: 'F', right: 'm a', formula: '$F = m a$', isConsistent: true, explanation: 'Newton second law: $\\mathrm{kg\\,m\\,s^{-2}}$ is a newton.' },
  { left: 'P', right: 'V I', formula: '$P = V I$', isConsistent: true, explanation: 'Electrical power in watts.' },
  { left: 'P', right: 'I^2 R', formula: '$P = I^2 R$', isConsistent: true, explanation: 'Heating power: $V I$ with $V = I R$.' },
  { left: 'E', right: 'm v', formula: '$E = m v$', isConsistent: false, explanation: '$m v$ is momentum, $\\mathrm{kg\\,m\\,s^{-1}}$, not energy.' },
  { left: 'F', right: 'q v B', formula: '$F = q v B$', isConsistent: true, explanation: 'Magnetic force on a moving charge.' },
  {
    left: 'c',
    right: '1 / sqrt(mu0 epsilon0)',
    formula: '$c = \\frac{1}{\\sqrt{\\mu_0 \\varepsilon_0}}$',
    isConsistent: true,
    explanation: '$\\mu_0 \\varepsilon_0$ has dimensions of $\\mathrm{s^2\\,m^{-2}}$, so its inverse root is a speed.',
  },
  { left: 'F', right: 'G m m / r', formula: '$F = \\frac{G m m}{r}$', isConsistent: false, explanation: 'Gravity needs $r$ squared: $G m m / r$ is a force times a length.' },
  {
    left: 'f',
    right: '1 / (2 pi) sqrt(k / m)',
    formula: '$f = \\frac{1}{2\\pi} \\sqrt{\\frac{k}{m}}$',
    isConsistent: true,
    explanation: 'Mass on a spring: $k / m$ is $\\mathrm{s^{-2}}$. The $2\\pi$ is a pure number.',
  },
  { left: 'x', right: 'v t + a t', formula: '$x = v t + a t$', isConsistent: false, explanation: '$v t$ is a length but $a t$ is a speed, so they cannot be added.' },
];
