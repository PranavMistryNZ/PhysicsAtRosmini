import { parseExpression, type Expression } from './expression';

/** Where the piece sits, so it knows whether it needs brackets round it. */
type Context = 'frac' | 'root' | 'fn' | 'mul' | 'neg';

type BinaryExpression = Extract<Expression, { kind: 'binary' }>;

const GREEK: Readonly<Record<string, string>> = { Δ: '\\Delta ', λ: '\\lambda ', θ: '\\theta ', π: '\\pi ', ω: '\\omega ', μ: '\\mu ', τ: '\\tau ' };
const NUMBER_PRECISION = 6;

const greekToTex = (text: string) =>
  [...text]
    .map((character) => GREEK[character] ?? character)
    .join('')
    .trim();

/** v_f becomes v with a subscript f; a longer subscript is upright text. */
export const variableTex = (variable: string) => {
  const [base = '', subscript] = variable.split('_');
  if (!subscript) return greekToTex(base);

  const subscriptTex = subscript.length > 1 ? `\\mathrm{${greekToTex(subscript)}}` : greekToTex(subscript);

  return `${greekToTex(base)}_{${subscriptTex}}`;
};

const unwrap = (expression: Expression): Expression => (expression.kind === 'group' ? unwrap(expression.inner) : expression);

const isNumeral = (expression: Expression) => {
  const { kind } = unwrap(expression);

  return kind === 'number' || kind === 'pi';
};

const brackets = (tex: string) => `\\left(${tex}\\right)`;

/** A numeral on the right needs a visible ×, a trigonometric function a thin space, anything else just a space. */
const multiplicationSeparator = (right: Expression) => {
  if (isNumeral(right)) return ' \\times ';

  const rightFunction = unwrap(right);
  const isTrigonometry = rightFunction.kind === 'function' && rightFunction.name !== 'sqrt';

  return isTrigonometry ? '\\,' : ' ';
};

const binaryTex = (expression: BinaryExpression, context: Context | undefined) => {
  const { operator, left, right } = expression;

  switch (operator) {
    case '+':
    case '-': {
      const tex = `${expressionTexIn(left)} ${operator} ${expressionTexIn(right)}`;

      return context === 'mul' || context === 'neg' ? brackets(tex) : tex;
    }
    case '*': {
      const separator = multiplicationSeparator(right);
      const rightTex = right.kind === 'negate' ? brackets(expressionTexIn(right)) : expressionTexIn(right, 'mul');

      return `${expressionTexIn(left, 'mul')}${separator}${rightTex}`;
    }
    case '/':
      return `\\frac{${expressionTexIn(unwrap(left), 'frac')}}{${expressionTexIn(unwrap(right), 'frac')}}`;
    case '^': {
      const isSimpleBase = left.kind === 'variable' || left.kind === 'number' || left.kind === 'pi';
      const base = isSimpleBase ? expressionTexIn(left) : brackets(expressionTexIn(unwrap(left)));

      return `{${base}}^{${expressionTexIn(unwrap(right))}}`;
    }
  }
};

const expressionTexIn = (expression: Expression, context?: Context): string => {
  switch (expression.kind) {
    case 'number':
      return String(Number(expression.value.toPrecision(NUMBER_PRECISION)));
    case 'pi':
      return '\\pi';
    case 'variable':
      return variableTex(expression.name);
    case 'group': {
      const inner = unwrap(expression.inner);
      const isInsideFraction = context === 'frac' || context === 'root' || context === 'fn';
      const isSingleItem = ['variable', 'number', 'pi', 'function'].includes(inner.kind);
      const isFraction = inner.kind === 'binary' && inner.operator === '/';
      const needsNoBrackets = isInsideFraction || isSingleItem || isFraction;

      return needsNoBrackets ? expressionTexIn(inner, context === 'mul' ? undefined : context) : brackets(expressionTexIn(inner));
    }
    case 'negate':
      return `-${expressionTexIn(expression.operand, 'neg')}`;
    case 'binary':
      return binaryTex(expression, context);
    case 'function': {
      const argument = unwrap(expression.argument);
      if (expression.name === 'sqrt') return `\\sqrt{${expressionTexIn(argument, 'root')}}`;

      const name = expression.name === 'asin' ? '\\sin^{-1}' : `\\${expression.name}`;

      return argument.kind === 'variable' ? `${name} ${expressionTexIn(argument)}` : `${name}${brackets(expressionTexIn(argument, 'fn'))}`;
    }
  }
};

export const expressionTex = (expression: Expression) => expressionTexIn(expression);

/** Typesets "a = b" as TeX, reading each side with the parser. Throws an ExpressionError if a side cannot be read. */
export const equationTex = (text: string, variables: readonly string[]) =>
  text
    .split('=')
    .map((side) => expressionTex(parseExpression(side.trim(), variables)))
    .join(' = ');
