import katex from 'katex';
import { Fragment, useMemo } from 'react';

const MATH_PATTERN = /\$([^$]+)\$/;

const BOLD_MARK = '**';

// split() with one capture group alternates text, formula, text, formula.
const withMaths = (text: string) =>
  text
    .split(MATH_PATTERN)
    .map((part, index) =>
      index % 2 === 0 ? <Fragment key={index}>{part}</Fragment> : <span key={index} dangerouslySetInnerHTML={{ __html: katex.renderToString(part, { throwOnError: true }) }} />,
    );

/**
 * Plain text with $...$ maths and **bold**, for strings kept in TypeScript data such as quiz options.
 * Text is rendered as text, never as HTML. A formula KaTeX cannot read throws.
 */
export const MathText = ({ children }: { readonly children: string }) => {
  const parts = useMemo(() => children.split(BOLD_MARK), [children]);

  // Splitting on the bold mark alternates plain and bold text.
  return parts.map((part, index) => (index % 2 === 0 ? <Fragment key={index}>{withMaths(part)}</Fragment> : <strong key={index}>{withMaths(part)}</strong>));
};
