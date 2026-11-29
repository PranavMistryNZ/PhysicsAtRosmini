import type { Completed } from './completed';
import { rearrangeFormulas, type RearrangeFormula, type RearrangeStandard } from './formulas';

export type StandardChoice = RearrangeStandard | 'all';

export const formulasIn = (standard: StandardChoice) => rearrangeFormulas.filter((formula) => standard === 'all' || formula.standard === standard);

const firstOf = (formulas: readonly RearrangeFormula[]) => {
  const [first] = formulas;
  if (!first) throw new Error('choose a formula from an empty list');

  return first;
};

/** The first formula not done yet, or the first one when all are done. */
export const formulaToStart = (formulas: readonly RearrangeFormula[], completed: Completed) => formulas.find(({ id }) => !completed[id]) ?? firstOf(formulas);

/** The formula after this one, wrapping round to the first. */
export const formulaAfter = (formulas: readonly RearrangeFormula[], current: RearrangeFormula) => {
  const next = formulas[(formulas.indexOf(current) + 1) % formulas.length];

  return next ?? firstOf(formulas);
};
