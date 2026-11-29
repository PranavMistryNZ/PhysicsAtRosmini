import { MathText } from '../content/MathText';

/** Typesets TeX that the expression code made. A KaTeX error throws, so a bad formula fails loudly. */
export const Tex = ({ children }: { readonly children: string }) => <MathText>{`$${children}$`}</MathText>;
