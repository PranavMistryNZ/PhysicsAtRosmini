import katex from 'katex';
import { Fragment, useMemo } from 'react';

// Display maths first, so $$x$$ is not read as $x$ between two stray dollars.
const MATH_PATTERN = /(\$\$[^$]+\$\$|\$[^$]+\$)/;

const DISPLAY_MARK = '$$';

const BOLD_MARK = '**';

const renderFormula = (marked: string, key: number) => {
  const displayMode = marked.startsWith(DISPLAY_MARK);
  const mark = displayMode ? DISPLAY_MARK : '$';
  const html = katex.renderToString(marked.slice(mark.length, -mark.length), { displayMode, throwOnError: true });

  return <span key={key} dangerouslySetInnerHTML={{ __html: html }} />;
};

// split() with one capture group alternates text, formula, text, formula.
const withMaths = (text: string) => text.split(MATH_PATTERN).map((part, index) => (index % 2 === 0 ? <Fragment key={index}>{part}</Fragment> : renderFormula(part, index)));

/**
 * Plain text with $...$ maths, $$...$$ display maths and **bold**, for strings kept in TypeScript data such as quiz options.
 * Text is rendered as text, never as HTML. A formula KaTeX cannot read throws.
 */
export const MathText = ({ children }: { readonly children: string }) => {
  const parts = useMemo(() => children.split(BOLD_MARK), [children]);

  // Splitting on the bold mark alternates plain and bold text.
  return parts.map((part, index) => (index % 2 === 0 ? <Fragment key={index}>{withMaths(part)}</Fragment> : <strong key={index}>{withMaths(part)}</strong>));
};
