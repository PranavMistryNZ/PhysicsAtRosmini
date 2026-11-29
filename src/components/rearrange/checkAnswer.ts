import { fmt } from '../../simulation/format';
import { ExpressionError } from './ExpressionError';
import { evaluate, parseExpression, usesVariable, type Expression, type Values } from './expression';
import { variablesOf, variableName, type RearrangeFormula, type RearrangeTrap } from './formulas';

export type AnswerResult = { readonly kind: 'correct'; readonly expression: Expression } | { readonly kind: 'incorrect'; readonly message: string };

type Incorrect = Extract<AnswerResult, { kind: 'incorrect' }>;

type Sample = {
  readonly values: Values;
  readonly got: number;
  readonly want: number;
  /** The most that rounding can move a result when the variables are this big, so a value near zero is not failed for it. */
  readonly rounding: number;
};

const SAMPLE_COUNT = 6;
const RELATIVE_TOLERANCE = 1e-6;
const ROUNDING_SHARE_OF_LARGEST_VALUE = 1e-13;

const LEFT_SIDE_MESSAGE = 'Only type the right-hand side. The left side is already written for you.';
const CANNOT_WORK_OUT_MESSAGE = "Your expression can't be worked out (it divides by zero or square-roots a negative number). Check the order of the terms.";
const TRY_AGAIN_MESSAGE = 'Not quite. Try again, or open a hint.';

/** A product on the bottom of the answer, such as ΔE/(E d), is a common place to forget brackets. */
const PRODUCT_DENOMINATOR = /^(.*)\/\(([^()+-]+ [^()+-]+)\)$/;

const incorrect = (message: string): Incorrect => ({ kind: 'incorrect', message });

/** Relative to the bigger value, so a small answer is held to the same standard as a large one. */
const isClose = (a: number, b: number, rounding = 0) => Math.abs(a - b) <= RELATIVE_TOLERANCE * Math.max(Math.abs(a), Math.abs(b)) + rounding;

/** The right-hand side of what was typed, or the reason it cannot be accepted. Only unreadable text is turned into a message. */
const readAnswer = (text: string, variables: readonly string[], target: string): Expression | Incorrect => {
  const sides = text.split('=');
  const [leftSide] = sides;

  if (sides.length > 1 && leftSide !== undefined && isReadableOtherVariable(leftSide, variables, target)) return incorrect(LEFT_SIDE_MESSAGE);

  try {
    return parseExpression(sides.at(-1) ?? '', variables);
  } catch (error) {
    if (error instanceof ExpressionError) return incorrect(error.message);
    throw error;
  }
};

/** True when the left side reads as something other than the target. One that cannot be read is ignored, as the old checker did. */
const isReadableOtherVariable = (leftSide: string, variables: readonly string[], target: string) => {
  try {
    const left = parseExpression(leftSide.trim(), variables);

    return !(left.kind === 'variable' && left.name === target);
  } catch (error) {
    if (error instanceof ExpressionError) return false;
    throw error;
  }
};

const trapsFor = (formula: RearrangeFormula, target: string): readonly RearrangeTrap[] => {
  if (target !== formula.target) return [];

  const bracketTrap = PRODUCT_DENOMINATOR.exec(formula.answer);
  if (!bracketTrap) return formula.traps ?? [];

  const [, top, bottom] = bracketTrap;
  const message = `Check your brackets: when you divide by two things multiplied together, put them in brackets: …/(${bottom}).`;

  return [...(formula.traps ?? []), { expression: `${top}/${bottom}`, message }];
};

/** What kind of wrong answer it is, judged from how it relates to the right answer at every sample. */
const feedbackFor = (formula: RearrangeFormula, target: string, variables: readonly string[], samples: readonly Sample[], workable: readonly Sample[]) => {
  const relatesBy = (relation: (want: number) => number) => workable.every(({ got, want }) => isClose(got, relation(want)));

  if (relatesBy((want) => -want)) return 'So close: the sign is wrong. Check each step where you moved a term or a minus sign.';
  if (relatesBy((want) => 1 / want)) return 'Your answer is upside down: the top and bottom have been swapped.';
  if (relatesBy((want) => want * want)) return "You've found the square of the answer. Square root the whole side as the last step.";
  if (relatesBy((want) => Math.sqrt(Math.abs(want)))) return "You've square-rooted something that wasn't squared.";

  const trap = trapsFor(formula, target).find(({ expression }) => {
    const trapExpression = parseExpression(expression, variables);

    return samples.every(({ values, got, rounding }) => {
      const trapValue = evaluate(trapExpression, values);

      return isFinite(got) && isFinite(trapValue) && isClose(got, trapValue, rounding);
    });
  });
  if (trap) return trap.message;

  const [first] = workable;
  if (first === undefined) return TRY_AGAIN_MESSAGE;

  const factor = first.got / first.want;
  if (workable.every(({ got, want }) => isClose(got / want, factor))) return `Nearly: your answer is out by a constant factor (× ${fmt(factor, 3)}). Check any 2s or ½s.`;

  return TRY_AGAIN_MESSAGE;
};

/**
 * Checks typed text against the formula at random values from the formula's own generator, so any correct form passes.
 * The text may start with "target =". The target of an extra challenge may be any variable of the formula.
 */
export const checkAnswer = (formula: RearrangeFormula, target: string, text: string): AnswerResult => {
  const variables = variablesOf(formula);
  const expression = readAnswer(text, variables, target);
  if (expression.kind === 'incorrect') return expression;

  if (usesVariable(expression, target)) {
    return incorrect(`Your answer still contains ${variableName(target)}. The variable you are solving for must end up on its own on the left.`);
  }

  const samples = Array.from({ length: SAMPLE_COUNT }, (): Sample => {
    const values = formula.generateValues();
    const rounding = ROUNDING_SHARE_OF_LARGEST_VALUE * Math.max(...Object.values(values).map(Math.abs));

    return { values, got: evaluate(expression, values), want: values[target] ?? Number.NaN, rounding };
  });
  const workable = samples.filter(({ got }) => isFinite(got));
  if (!workable.length) return incorrect(CANNOT_WORK_OUT_MESSAGE);

  const isEverySampleRight = workable.length === samples.length && workable.every(({ got, want, rounding }) => isClose(got, want, rounding));
  if (isEverySampleRight) return { kind: 'correct', expression };

  return incorrect(feedbackFor(formula, target, variables, samples, workable));
};
