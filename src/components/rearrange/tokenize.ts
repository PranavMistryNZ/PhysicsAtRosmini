import { ExpressionError } from './ExpressionError';

export type FunctionName = 'sqrt' | 'asin' | 'sin' | 'cos' | 'tan';

export type Token =
  | { readonly kind: 'number'; readonly value: number }
  | { readonly kind: 'pi' }
  | { readonly kind: 'variable'; readonly name: string }
  | { readonly kind: 'function'; readonly name: FunctionName }
  | { readonly kind: 'symbol'; readonly symbol: SymbolCharacter };

type SymbolCharacter = (typeof SYMBOLS)[number];

const FUNCTION_NAMES: readonly FunctionName[] = ['sqrt', 'asin', 'sin', 'cos', 'tan'];
const SYMBOLS = ['+', '-', '*', '/', '^', '(', ')'] as const;
const PI_SPELLINGS = ['π', 'pi'];
const NUMBER_CHARACTERS = /[0-9.]/;
const NUMBER = /^(\d+\.?\d*|\.\d+)$/;

/** Rewrites the other ways of typing a symbol into one spelling and drops spaces. */
const normalise = (text: string) =>
  text
    .replace(/sin⁻¹|arcsin|sin\^-1/g, 'asin')
    .replace(/×|·/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–]/g, '-')
    .replace(/²/g, '^2')
    .replace(/√/g, 'sqrt')
    .replace(/theta/g, 'θ')
    .replace(/lambda/g, 'λ')
    .replace(/delta/gi, 'Δ')
    .replace(/\s+/g, '');

/** The ways a student may type a variable: v_f, vf, and Dt for Δt. */
const spellings = (variable: string) => {
  const withoutUnderscore = variable.replace('_', '');
  const found = new Set([variable, withoutUnderscore]);

  if (variable.startsWith('Δ')) {
    found.add(`D${variable.slice(1)}`);
    found.add(`D${withoutUnderscore.slice(1)}`);
  }

  return [...found];
};

/** Longest spelling first, so ΔE_p is not read as ΔE then p. */
const spellingTable = (variables: readonly string[]) =>
  variables.flatMap((variable) => spellings(variable).map((spelling) => ({ spelling, variable }))).sort((a, b) => b.spelling.length - a.spelling.length);

const readNumber = (text: string, start: number) => {
  let end = start;
  while (end < text.length && NUMBER_CHARACTERS.test(text.charAt(end))) end++;

  const digits = text.slice(start, end);
  if (!NUMBER.test(digits)) throw new ExpressionError(`"${digits}" is not a number.`);

  return { value: Number(digits), end };
};

export const tokenize = (text: string, variables: readonly string[]): Token[] => {
  const source = normalise(text);
  const table = spellingTable(variables);
  const tokens: Token[] = [];
  let index = 0;

  while (index < source.length) {
    const character = source.charAt(index);

    if (NUMBER_CHARACTERS.test(character)) {
      const { value, end } = readNumber(source, index);
      tokens.push({ kind: 'number', value });
      index = end;
      continue;
    }

    const functionName = FUNCTION_NAMES.find((name) => source.startsWith(name, index));
    if (functionName) {
      tokens.push({ kind: 'function', name: functionName });
      index += functionName.length;
      continue;
    }

    const piSpelling = PI_SPELLINGS.find((spelling) => source.startsWith(spelling, index));
    if (piSpelling) {
      tokens.push({ kind: 'pi' });
      index += piSpelling.length;
      continue;
    }

    const match = table.find(({ spelling }) => source.startsWith(spelling, index));
    if (match) {
      tokens.push({ kind: 'variable', name: match.variable });
      index += match.spelling.length;
      continue;
    }

    const symbol = SYMBOLS.find((candidate) => candidate === character);
    if (symbol) {
      tokens.push({ kind: 'symbol', symbol });
      index++;
      continue;
    }

    const unknown = character === '_' ? source.slice(index, index + 3) : character;
    throw new ExpressionError(`I don't recognise "${unknown}". Use the keypad for symbols.`);
  }

  return tokens;
};
