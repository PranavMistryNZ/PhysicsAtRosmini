import { Fragment } from 'react';
import { equationTex } from './expressionTex';
import { Tex } from './Tex';

const MATH_IN_BRACES = /\{([^}]+)\}/;

/** A worked step: plain text, with {maths} read by the parser and typeset. Maths the parser cannot read throws, as it is formula data. */
export const StepText = ({ step, variables }: { readonly step: string; readonly variables: readonly string[] }) =>
  // split() with one capture group alternates text, maths, text, maths.
  step.split(MATH_IN_BRACES).map((part, index) =>
    index % 2 === 0 ? <Fragment key={index}>{part}</Fragment> : <Tex key={index}>{equationTex(part, variables)}</Tex>,
  );
