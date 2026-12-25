export type AngleUnit = 'deg' | 'rad';

export type Token = string;

export class CalcError extends Error {
  constructor(message: 'Syntax ERROR' | 'Math ERROR') {
    super(message);
    this.name = 'CalcError';
  }
}

const TRIG_SNAP = 1e-12;
const SIG_FIGS = 10;
const SCI_LOW = 0.01;
const SCI_HIGH = 1e10;

const FUNCTIONS = new Set(['√(', 'sin(', 'cos(', 'tan(', 'sin⁻¹(', 'cos⁻¹(', 'tan⁻¹(', 'ln(', 'log(']);
const CONSTANTS = new Set(['π', 'e', 'Ans']);

const isDigit = (token: Token): boolean => token.length === 1 && token >= '0' && token <= '9';

const canStartPrimary = (token: Token): boolean =>
  isDigit(token) || token === '.' || token === '(' || FUNCTIONS.has(token) || CONSTANTS.has(token);

const snapZero = (value: number): number => (Math.abs(value) < TRIG_SNAP ? 0 : value);

/** Evaluates calculator tokens using Casio precedence: sum > product > unary minus > power > primary. */
export const evaluate = (tokens: readonly Token[], angle: AngleUnit, ans: number): number => {
  if (tokens.length === 0) throw new CalcError('Syntax ERROR');

  let pos = 0;
  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token => {
    const token = tokens[pos];
    if (token === undefined) throw new CalcError('Syntax ERROR');
    pos += 1;
    return token;
  };

  const consumeOptionalCloseParen = (): void => {
    if (peek() === ')') {
      consume();
      return;
    }
    // Casio auto-closes open brackets left at the end of the expression.
    if (pos === tokens.length) return;
    throw new CalcError('Syntax ERROR');
  };

  const toRadians = (value: number): number => (angle === 'deg' ? (value * Math.PI) / 180 : value);
  const fromRadians = (value: number): number => (angle === 'deg' ? (value * 180) / Math.PI : value);

  const applyFunction = (fn: Token, arg: number): number => {
    switch (fn) {
      case '√(':
        if (arg < 0) throw new CalcError('Math ERROR');
        return Math.sqrt(arg);
      case 'ln(':
        if (arg <= 0) throw new CalcError('Math ERROR');
        return Math.log(arg);
      case 'log(':
        if (arg <= 0) throw new CalcError('Math ERROR');
        return Math.log10(arg);
      case 'sin(':
        return snapZero(Math.sin(toRadians(arg)));
      case 'cos(':
        return snapZero(Math.cos(toRadians(arg)));
      case 'tan(': {
        const rad = toRadians(arg);
        if (Math.abs(Math.cos(rad)) < TRIG_SNAP) throw new CalcError('Math ERROR');
        return snapZero(Math.tan(rad));
      }
      case 'sin⁻¹(':
        if (arg < -1 || arg > 1) throw new CalcError('Math ERROR');
        return snapZero(fromRadians(Math.asin(arg)));
      case 'cos⁻¹(':
        if (arg < -1 || arg > 1) throw new CalcError('Math ERROR');
        return snapZero(fromRadians(Math.acos(arg)));
      case 'tan⁻¹(':
        return snapZero(fromRadians(Math.atan(arg)));
      default:
        throw new CalcError('Syntax ERROR');
    }
  };

  const parseNumber = (): number => {
    let raw = '';
    let hasDot = false;
    let hasDigit = false;

    while (true) {
      const token = peek();
      if (token !== undefined && isDigit(token)) {
        raw += consume();
        hasDigit = true;
      } else if (token === '.') {
        if (hasDot) throw new CalcError('Syntax ERROR');
        hasDot = true;
        raw += consume();
      } else {
        break;
      }
    }

    if (!hasDigit) throw new CalcError('Syntax ERROR');

    if (peek() === 'ᴇ') {
      consume();
      let expSign = '';
      if (peek() === '−' || peek() === '-') {
        expSign = '-';
        consume();
      }
      let expDigits = '';
      while (true) {
        const token = peek();
        if (token !== undefined && isDigit(token)) {
          expDigits += consume();
        } else {
          break;
        }
      }
      if (expDigits.length === 0 || peek() === '.' || peek() === 'ᴇ') {
        throw new CalcError('Syntax ERROR');
      }
      raw += `e${expSign}${expDigits}`;
    }

    const value = Number(raw);
    if (!Number.isFinite(value)) throw new CalcError('Math ERROR');
    return value;
  };

  const parsePrimary = (): number => {
    const token = peek();
    if (token === undefined) throw new CalcError('Syntax ERROR');

    if (isDigit(token) || token === '.') return parseNumber();

    if (token === 'π') {
      consume();
      return Math.PI;
    }
    if (token === 'e') {
      consume();
      return Math.E;
    }
    if (token === 'Ans') {
      consume();
      return ans;
    }
    if (token === '(') {
      consume();
      const value = parseSum();
      consumeOptionalCloseParen();
      return value;
    }
    if (FUNCTIONS.has(token)) {
      const fn = consume();
      const arg = parseSum();
      consumeOptionalCloseParen();
      return applyFunction(fn, arg);
    }

    throw new CalcError('Syntax ERROR');
  };

  const parseRightPower = (base: number): number => {
    consume();
    const exponent = parseSum();
    consumeOptionalCloseParen();
    const right = peek() === '^(' ? parseRightPower(exponent) : exponent;
    return base ** right;
  };

  const parsePower = (): number => {
    let base = parsePrimary();
    while (peek() === '²') {
      consume();
      base **= 2;
    }
    if (peek() === '^(') {
      base = parseRightPower(base);
      while (peek() === '²') {
        consume();
        base **= 2;
      }
    }
    return base;
  };

  const parseUnary = (): number => {
    if (peek() === '−' || peek() === '-') {
      consume();
      return -parseUnary();
    }
    return parsePower();
  };

  const parseProduct = (): number => {
    let left = parseUnary();
    while (true) {
      const token = peek();
      if (token === '×') {
        consume();
        left *= parseUnary();
      } else if (token === '÷') {
        consume();
        const right = parseUnary();
        if (right === 0) throw new CalcError('Math ERROR');
        left /= right;
      } else if (token !== undefined && canStartPrimary(token)) {
        left *= parsePower();
      } else {
        break;
      }
    }
    return left;
  };

  const parseSum = (): number => {
    let left = parseProduct();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseProduct();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const result = parseSum();
  if (pos < tokens.length) throw new CalcError('Syntax ERROR');
  if (!Number.isFinite(result)) throw new CalcError('Math ERROR');
  return result === 0 ? 0 : result;
};

/** Formats a result in Casio Norm 1 style: 10 significant figures, scientific form outside [0.01, 1e10). */
export const formatResult = (value: number): string => {
  if (!Number.isFinite(value)) throw new CalcError('Math ERROR');
  if (value === 0) return '0';

  const rounded = Number(value.toPrecision(SIG_FIGS));
  if (rounded === 0) return '0';

  const abs = Math.abs(rounded);
  if (abs < SCI_LOW || abs >= SCI_HIGH) {
    const [mantissa = '0', exp = '0'] = rounded.toExponential().split('e');
    return `${mantissa}×10^${exp.replace(/^\+/, '')}`;
  }

  return String(rounded);
};
