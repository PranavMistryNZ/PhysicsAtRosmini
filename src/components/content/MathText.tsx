import katex from 'katex';
import { Fragment, useMemo } from 'react';

const MATH_PATTERN = /\$([^$]+)\$/;

/**
 * Plain text with $...$ maths, for strings kept in TypeScript data such as quiz options.
 * Text is rendered as text, never as HTML. A formula KaTeX cannot read throws.
 */
export const MathText = ({ children }: { readonly children: string }) => {
  const parts = useMemo(() => children.split(MATH_PATTERN), [children]);

  // split() with one capture group alternates text, formula, text, formula.
  return parts.map((part, index) =>
    index % 2 === 0 ? (
      <Fragment key={index}>{part}</Fragment>
    ) : (
      <span key={index} dangerouslySetInnerHTML={{ __html: katex.renderToString(part, { throwOnError: true }) }} />
    ),
  );
};
