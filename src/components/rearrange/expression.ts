import { ExpressionError } from './ExpressionError';
import { tokenize, type FunctionName, type Token } from './tokenize';

export type BinaryOperator = '+' | '-' | '*' | '/' | '^';

/** What a student typed, read as maths. A group keeps the brackets they typed so the preview can echo them. */
export type Expression =
  | { readonly kind: 'number'; readonly value: number }
  | { readonly kind: 'pi' }
  | { readonly kind: 'variable'; readonly name: string }
  | { readonly kind: 'group'; readonly inner: Expression }
  | { readonly kind: 'negate'; readonly operand: Expression }
  | { readonly kind: 'binary'; readonly operator: BinaryOperator; readonly left: Expression; readonly right: Expression }
  | { readonly kind: 'function'; readonly name: FunctionName; readonly argument: Expression };

export type Values = Readonly<Record<string, number>>;

const RADIANS_PER_DEGREE = Math.PI / 180;

const startsOperand = (token: Token | undefined) => {
  if (token === undefined) return false;

  const isValue = token.kind === 'number' || token.kind === 'pi' || token.kind === 'variable';
  const isFunction = token.kind === 'function';
  const isOpeningBracket = token.kind === 'symbol' && token.symbol === '(';

  return isValue || isFunction || isOpeningBracket;
};

const isSymbol = (token: Token | undefined, ...symbols: readonly string[]) => token?.kind === 'symbol' && symbols.includes(token.symbol);

/**
 * Reads typed algebra. Multiplication may be implied (2ad, v t, 2(a+b)), trigonometry is in degrees.
 * Throws an ExpressionError whose message is written for the student.
 */
export const parseExpression = (text: string, variables: readonly string[]): Expression => {
  const tokens = tokenize(text, variables);
  if (!tokens.length) throw new ExpressionError('Type an expression first.');

  let position = 0;

  const sum = (): Expression => {
    let left = product();

    for (let next = tokens[position]; next?.kind === 'symbol' && (next.symbol === '+' || next.symbol === '-'); next = tokens[position]) {
      position++;
      left = { kind: 'binary', operator: next.symbol, left, right: product() };
    }

    return left;
  };

  const product = (): Expression => {
    let left = unary();

    for (;;) {
      const next = tokens[position];

      if (next?.kind === 'symbol' && (next.symbol === '*' || next.symbol === '/')) {
        position++;
        left = { kind: 'binary', operator: next.symbol, left, right: unary() };
      } else if (startsOperand(next)) {
        left = { kind: 'binary', operator: '*', left, right: power() };
      } else {
        return left;
      }
    }
  };

  const unary = (): Expression => {
    if (isSymbol(tokens[position], '-')) {
      position++;
      return { kind: 'negate', operand: unary() };
    }

    if (isSymbol(tokens[position], '+')) {
      position++;
      return unary();
    }

    return power();
  };

  const power = (): Expression => {
    const base = primary();
    if (!isSymbol(tokens[position], '^')) return base;

    position++;
    return { kind: 'binary', operator: '^', left: base, right: unary() };
  };

  const closeBracket = () => {
    if (!isSymbol(tokens[position], ')')) throw new ExpressionError("A bracket isn't closed.");
    position++;
  };

  const primary = (): Expression => {
    const token = tokens[position++];
    if (!token) throw new ExpressionError('Your expression stops too early.');

    switch (token.kind) {
      case 'number':
        return token;
      case 'pi':
        return token;
      case 'variable':
        return { kind: 'variable', name: token.name };
      case 'function': {
        if (!isSymbol(tokens[position], '(')) return { kind: 'function', name: token.name, argument: power() };

        position++;
        const argument = sum();
        closeBracket();
        return { kind: 'function', name: token.name, argument };
      }
      case 'symbol': {
        if (token.symbol !== '(') throw new ExpressionError(`"${token.symbol}" is in the wrong place.`);

        const inner = sum();
        closeBracket();
        return { kind: 'group', inner };
      }
    }
  };

  const expression = sum();
  const leftover = tokens[position];
  if (leftover) throw new ExpressionError(isSymbol(leftover, ')') ? "There's an extra closing bracket." : 'Check the end of your expression.');

  return expression;
};

const applyFunction = (name: FunctionName, x: number) => {
  switch (name) {
    case 'sqrt':
      return Math.sqrt(x);
    case 'asin':
      return Math.asin(x) / RADIANS_PER_DEGREE;
    case 'sin':
      return Math.sin(x * RADIANS_PER_DEGREE);
    case 'cos':
      return Math.cos(x * RADIANS_PER_DEGREE);
    case 'tan':
      return Math.tan(x * RADIANS_PER_DEGREE);
  }
};

const applyOperator = (operator: BinaryOperator, left: number, right: number) => {
  switch (operator) {
    case '+':
      return left + right;
    case '-':
      return left - right;
    case '*':
      return left * right;
    case '/':
      return left / right;
    case '^':
      return left ** right;
  }
};

/** Not a number, or infinite, when the expression divides by zero or roots a negative. */
export const evaluate = (expression: Expression, values: Values): number => {
  switch (expression.kind) {
    case 'number':
      return expression.value;
    case 'pi':
      return Math.PI;
    case 'variable':
      return values[expression.name] ?? Number.NaN;
    case 'group':
      return evaluate(expression.inner, values);
    case 'negate':
      return -evaluate(expression.operand, values);
    case 'binary':
      return applyOperator(expression.operator, evaluate(expression.left, values), evaluate(expression.right, values));
    case 'function':
      return applyFunction(expression.name, evaluate(expression.argument, values));
  }
};

export const usesVariable = (expression: Expression, variable: string): boolean => {
  switch (expression.kind) {
    case 'number':
    case 'pi':
      return false;
    case 'variable':
      return expression.name === variable;
    case 'group':
      return usesVariable(expression.inner, variable);
    case 'negate':
      return usesVariable(expression.operand, variable);
    case 'binary':
      return usesVariable(expression.left, variable) || usesVariable(expression.right, variable);
    case 'function':
      return usesVariable(expression.argument, variable);
  }
};
