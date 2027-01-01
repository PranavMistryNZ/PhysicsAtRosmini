/** Canvas typesetter: symbols in KaTeX fonts. Current is written I and shown as i. */

type Font = 'math' | 'main';
type Token = { readonly text: string; readonly font: Font; readonly position?: 'sub' | 'sup' };
export type TextAlign = 'left' | 'center' | 'right';
export type TextBase = 'alphabetic' | 'middle' | 'top' | 'bottom';

/** Letter pairs that are products of single symbols, such as 'mv' for m times v. */
const PRODUCTS = new Set(['mv', 'mg', 'mr', 'GM', 'Fr', 'kx', 'hf', 'hc','mc', 'Iw', 'Mm', 'IR', 'VI', 'LI', 'BA', 'BvL', 'BIL', 'RC', 'LC', 'QV', 'CV', 'iR', 'ir', 'fL', 'fC', 'ie']);
const GREEK_SYMBOLS = 'ετωφπλθ';
const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉';
const SUPERSCRIPT_CHARS: Readonly<Record<string, string>> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '−' };
/** Unit prefixes: a number followed by one of these is still a number with a unit. */
const UNIT_PREFIXES = 'µkMmnp';

const SUBSCRIPT_RUN = /^[A-Za-z0-9]+/;
const SUPERSCRIPT_RUN = /^[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/;
const NUMBER_RUN = /^[0-9.]+/;
const WORD_RUN = /^[A-Za-z]+/;
const ZERO_WIDTH_SPACE = '​';
const SUB_OR_SUP_SCALE = 0.74;
const FONT_SCALE = 1.08;
const MATH_SPACING = 0.04;
const ALIGN_SHIFT: Readonly<Record<TextAlign, number>> = { left: 0, center: 0.5, right: 1 };
/** Where the equals-sign axis sits relative to the baseline position, in text sizes. */
const AXIS_OFFSET: Readonly<Record<TextBase, number>> = { alphabetic: -0.3, middle: 0, top: 0.55, bottom: -0.45 };
const POSITION_SHIFT: Readonly<Record<'sub' | 'sup', number>> = { sub: 0.3, sup: -0.38 };

const take = (text: string, start: number, pattern: RegExp) => pattern.exec(text.slice(start))?.[0] ?? '';
const symbol = (letter: string) => (letter === 'I' ? 'i' : letter);

export const tokenize = (text: string): Token[] => {
  const tokens: Token[] = [];
  let index = 0;
  let afterNumber = false;
  let afterSpace = false;

  while (index < text.length) {
    const char = text[index] ?? '';
    const next = text[index + 1] ?? '';

    if (char === '_' && /[A-Za-z0-9]/.test(next)) {
      const run = take(text, index + 1, SUBSCRIPT_RUN);
      tokens.push({ text: symbol(run), font: run.length === 1 && /[A-Za-z]/.test(run) ? 'math' : 'main', position: 'sub' });
      index += run.length + 1;
      afterNumber = false;
      afterSpace = false;
    } else if (char === '^' && next === '{' && text.includes('}', index)) {
      const close = text.indexOf('}', index);
      tokens.push({ text: text.slice(index + 2, close), font: 'math', position: 'sup' });
      index = close + 1;
      afterNumber = false;
      afterSpace = false;
    } else if (SUBSCRIPT_DIGITS.includes(char)) {
      tokens.push({ text: String(SUBSCRIPT_DIGITS.indexOf(char)), font: 'main', position: 'sub' });
      index++;
    } else if (char === 'ᵣ') {
      tokens.push({ text: 'r', font: 'math', position: 'sub' });
      index++;
    } else if (SUPERSCRIPT_CHARS[char]) {
      const run = take(text, index, SUPERSCRIPT_RUN);
      tokens.push({ text: [...run].map((c) => SUPERSCRIPT_CHARS[c] ?? c).join(''), font: 'main', position: 'sup' });
      index += run.length;
    } else if (/[0-9]/.test(char) || (char === '.' && /[0-9]/.test(next))) {
      const run = take(text, index, NUMBER_RUN);
      tokens.push({ text: run, font: 'main' });
      index += run.length;
      afterNumber = true;
      afterSpace = false;
    } else if (/[A-Za-z]/.test(char)) {
      const word = take(text, index, WORD_RUN);
      const isUnit: boolean = afterNumber && afterSpace && word.length <= 3;

      if (isUnit) tokens.push({ text: word, font: 'main' });
      else if (word.length === 1) tokens.push({ text: symbol(word), font: 'math' });
      else if (PRODUCTS.has(word)) [...word].forEach((letter) => tokens.push({ text: symbol(letter), font: 'math' }));
      else tokens.push({ text: word, font: 'main' });

      index += word.length;
      afterNumber = isUnit;
      afterSpace = false;
    } else if (GREEK_SYMBOLS.includes(char)) {
      tokens.push({ text: char, font: 'math' });
      index++;
      afterNumber = false;
      afterSpace = false;
    } else if (char === ' ') {
      tokens.push({ text: ' ', font: 'main' });
      afterSpace = true;
      index++;
    } else {
      tokens.push({ text: char === '-' ? '−' : char, font: 'main' });
      if (!UNIT_PREFIXES.includes(char)) afterNumber = false;
      afterSpace = false;
      index++;
    }
  }

  return tokens;
};

const fontFor = (token: Token, size: number) => {
  const pixels = Math.round((token.position ? size * SUB_OR_SUP_SCALE : size) * FONT_SCALE);

  return token.font === 'math' ? `italic ${pixels}px KaTeX_Math, "Times New Roman", serif` : `${pixels}px KaTeX_Main, "Times New Roman", serif`;
};

const measureTokens = (context: CanvasRenderingContext2D, text: string, size: number) => {
  const tokens: Token[] = text.startsWith(ZERO_WIDTH_SPACE) ? [{ text: text.slice(1), font: 'main' }] : tokenize(text);
  const widths = tokens.map((token) => {
    context.font = fontFor(token, size);
    const extra = token.font === 'math' && !token.position ? size * MATH_SPACING : 0;

    return context.measureText(token.text).width + extra;
  });

  return { tokens, widths, total: widths.reduce((sum, width) => sum + width, 0) };
};

/** Marks a label to be drawn as it is, without typesetting. */
export const plain = (text: string) => `${ZERO_WIDTH_SPACE}${text}`;

/** Draws a label. A text starting with a zero-width space is drawn as it is, without typesetting. */
export const drawRichText = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  size: number,
  align: TextAlign = 'left',
  base: TextBase = 'alphabetic',
) => {
  const { tokens, widths, total } = measureTokens(context, text, size);

  let left = x - total * ALIGN_SHIFT[align];
  context.fillStyle = color;
  context.textAlign = 'left';
  context.textBaseline = base;

  const pixelRatio = window.devicePixelRatio || 1;
  const axisY = y + size * AXIS_OFFSET[base];

  tokens.forEach((token, index) => {
    const width = widths[index] ?? 0;
    const { position } = token;
    context.font = fontFor(token, size);

    if (token.text === '=' && !position) {
      const gap = Math.max((3 / pixelRatio) * 1.5, size * 0.27);
      const thickness = Math.max(1.2 / pixelRatio, size * 0.085);
      const inset = width * 0.12;
      const bar = (centerY: number) => context.fillRect(left + inset, Math.round(((centerY - thickness / 2) * pixelRatio)) / pixelRatio, width - 2 * inset, thickness);

      bar(axisY - gap / 2);
      bar(axisY + gap / 2);
    } else {
      context.fillText(token.text, left, y + (position ? size * POSITION_SHIFT[position] : 0));
    }

    left += width;
  });
};

const BACKDROP_PADDING = 3;

/** Draws a label on a filled box sized to the text, so lines behind it do not cross it. Alphabetic baseline. */
export const drawRichTextOnBackdrop = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  size: number,
  backdrop: string,
  align: TextAlign = 'left',
) => {
  const { total } = measureTokens(context, text, size);
  const left = x - total * ALIGN_SHIFT[align];

  context.fillStyle = backdrop;
  context.fillRect(left - BACKDROP_PADDING, y - size - BACKDROP_PADDING, total + 2 * BACKDROP_PADDING, size * 1.4 + 2 * BACKDROP_PADDING);
  drawRichText(context, text, x, y, color, size, align);
};
