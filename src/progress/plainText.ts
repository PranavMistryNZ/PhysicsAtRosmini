const GREEK: Readonly<Record<string, string>> = {
  Delta: 'Δ',
  lambda: 'λ',
  theta: 'θ',
  omega: 'ω',
  Omega: 'Ω',
  phi: 'φ',
  varphi: 'φ',
  Phi: 'Φ',
  mu: 'μ',
  tau: 'τ',
  pi: 'π',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  epsilon: 'ε',
  varepsilon: 'ε',
  rho: 'ρ',
  sigma: 'σ',
  Sigma: 'Σ',
  circ: '°',
  infty: '∞',
  times: '×',
  cdot: '·',
  le: '≤',
  leq: '≤',
  ge: '≥',
  geq: '≥',
  pm: '±',
  approx: '≈',
};

const FRACTION = /\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g;
const SQUARE_ROOT = /\\sqrt\{([^{}]*)\}/g;
const TEXT_WRAPPER = /\\(?:text|mathrm|textrm|mathbf|operatorname)\{([^{}]*)\}/g;
const MATH_DELIMITERS = /\\\(|\\\)|\\\[|\\\]|\$/g;
const COMMAND = /\\([A-Za-z]+)/g;
const SUPERSCRIPT_GROUP = /\^\{([^{}]*)\}/g;
const SUBSCRIPT_GROUP = /_\{([^{}]*)\}/g;

/** Nested groups need repeated passes: the same three passes as the old site. */
const NESTING_PASSES = 3;

/** TeX to plain text, for reports and summaries. Unknown commands are dropped. */
export const plainText = (tex: unknown): string => {
  let text = String(tex ?? '');

  for (let pass = 0; pass < NESTING_PASSES; pass++) {
    text = text.replace(FRACTION, '($1)/($2)').replace(SQUARE_ROOT, '√($1)').replace(TEXT_WRAPPER, '$1');
  }

  return text
    .replace(MATH_DELIMITERS, '')
    .replace(COMMAND, (_match, command: string) => GREEK[command] ?? '')
    .replace(SUPERSCRIPT_GROUP, '^$1')
    .replace(SUBSCRIPT_GROUP, '$1')
    .replace(/[{}]/g, '')
    .replace(/_/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};
