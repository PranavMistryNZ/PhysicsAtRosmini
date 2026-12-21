export type Curve = {
  /** Drawn on the canvas, so it uses the canvas typesetter's symbols, not TeX. */
  readonly label: string;
  readonly color: 'cyan' | 'orange';
  readonly at: (x: number) => number;
};

/** A dashed line at a limit: a value of x (a vertical line) or of y (a horizontal one). The label is drawn on the canvas. */
export type LimitMarker = { readonly axis: 'x' | 'y'; readonly value: number; readonly label: string };

/** Text shown in the page (name, formula, guesses, explanation) is `$...$` TeX. Axis labels are drawn on the canvas. */
export type LimitsPreset = {
  readonly id: string;
  readonly name: string;
  readonly formula: string;
  readonly xLabel: string;
  readonly yLabel: string;
  /** The smallest x is above zero so the log scale works. */
  readonly xMin: number;
  readonly xMax: number;
  readonly yMin: number;
  readonly yMax: number;
  readonly curves: readonly Curve[];
  readonly markers: readonly LimitMarker[];
  /** Three sketch descriptions, one of which is right. */
  readonly guesses: readonly [string, string, string];
  readonly answerIndex: 0 | 1 | 2;
  readonly explanation: string;
};

export const LIMIT_PRESETS: readonly LimitsPreset[] = [
  {
    id: 'power',
    name: 'Power in the load',
    formula: '$P = \\frac{\\varepsilon^2 R}{(R + r)^2}$, shown as $P / (\\varepsilon^2/r)$ against $R / r$',
    xLabel: 'R / r',
    yLabel: 'P / (ε²/r)',
    xMin: 0.02,
    xMax: 20,
    yMin: 0,
    yMax: 0.3,
    curves: [{ label: 'P', color: 'cyan', at: (ratio) => ratio / (1 + ratio) ** 2 }],
    markers: [
      { axis: 'x', value: 1, label: 'R = r: maximum power' },
      { axis: 'y', value: 0, label: 'P → 0' },
    ],
    guesses: ['rises then falls to 0', 'rises and levels off', 'falls steadily to 0'],
    answerIndex: 0,
    explanation:
      'With $R$ very small the current is large but the load has almost no voltage across it, so $P$ is near zero. With $R$ very large the current is tiny, so $P$ is near zero again. In between there is a peak, and setting $\\frac{\\mathrm{d}P}{\\mathrm{d}R} = 0$ puts it at $R = r$, where the maximum power is $\\frac{\\varepsilon^2}{4r}$.',
  },
  {
    id: 'doppler-source',
    name: 'Doppler: source approaching',
    formula: "$f' = \\frac{f v_w}{v_w - v_s}$, shown as $f' / f$ against $v_s / v_w$",
    xLabel: 'v_s / v_w',
    yLabel: "f' / f",
    xMin: 0.01,
    xMax: 1,
    yMin: 0,
    yMax: 10,
    curves: [{ label: "f'", color: 'cyan', at: (ratio) => 1 / (1 - ratio) }],
    markers: [
      { axis: 'x', value: 1, label: 'v_s = v_w: asymptote' },
      { axis: 'y', value: 1, label: "f' = f at rest" },
    ],
    guesses: ['rises slowly, then shoots up without limit', 'rises and levels off at $2f$', 'falls towards 0'],
    answerIndex: 0,
    explanation:
      'The source keeps up with its own wavefronts as it nears the wave speed, so the waves bunch up and the wavelength in front shrinks towards zero. The frequency heard rises without limit as $v_s$ approaches $v_w$, which is the shock wave of a sonic boom.',
  },
  {
    id: 'doppler-observer',
    name: 'Doppler: observer approaching',
    formula: "$f' = \\frac{f (v_w + v_o)}{v_w}$, shown as $f' / f$ against $v_o / v_w$",
    xLabel: 'v_o / v_w',
    yLabel: "f' / f",
    xMin: 0.01,
    xMax: 1,
    yMin: 1,
    yMax: 2.2,
    curves: [{ label: "f'", color: 'orange', at: (ratio) => 1 + ratio }],
    markers: [
      { axis: 'y', value: 2, label: "f' → 2f at v_o = v_w" },
      { axis: 'y', value: 1, label: "f' = f at rest" },
    ],
    guesses: ['a straight line rising to $2f$', 'rises without limit', 'rises then levels off below $2f$'],
    answerIndex: 0,
    explanation:
      'The wavelength is unchanged here: the observer just meets the wavefronts faster. The rate is $\\frac{v_w + v_o}{\\lambda}$, which is linear in $v_o$. At $v_o = v_w$ the observer meets wavefronts at twice the rate, so the frequency heard is $2f$.',
  },
  {
    id: 'rolling',
    name: 'Rolling down a slope',
    formula: '$v = \\sqrt{\\frac{2gh}{1 + k}}$, $k = \\frac{I}{mr^2}$, shown as $v / v_{\\text{sliding}}$ against $k$',
    xLabel: 'I / (m r²)',
    yLabel: 'v / v_sliding',
    xMin: 0.01,
    xMax: 20,
    yMin: 0,
    yMax: 1.1,
    curves: [{ label: 'v', color: 'cyan', at: (inertia) => 1 / Math.sqrt(1 + inertia) }],
    markers: [
      { axis: 'y', value: 1, label: 'k = 0: sliding, no spin' },
      { axis: 'y', value: 0, label: 'v → 0 as k grows' },
    ],
    guesses: ['falls steadily from 1 towards 0', 'falls then levels off at a fixed speed', 'rises with $k$'],
    answerIndex: 0,
    explanation:
      'All of the energy $mgh$ is shared between moving and spinning. A larger $k$ puts a larger share into spin, leaving less for the speed. With no spin at all ($k = 0$) the speed is the sliding speed, and as $k$ grows the speed tends to zero but never reaches it.',
  },
  {
    id: 'collision',
    name: 'Elastic collision',
    formula: '$v_1 = \\frac{(n - 1) u}{n + 1}$, $v_2 = \\frac{2n u}{n + 1}$, $n = \\frac{m_1}{m_2}$, $m_2$ at rest',
    xLabel: 'n = m₁ / m₂',
    yLabel: 'v / u',
    xMin: 0.05,
    xMax: 20,
    yMin: -1.3,
    yMax: 2.4,
    curves: [
      { label: 'v₁', color: 'cyan', at: (ratio) => (ratio - 1) / (ratio + 1) },
      { label: 'v₂', color: 'orange', at: (ratio) => (2 * ratio) / (ratio + 1) },
    ],
    markers: [
      { axis: 'y', value: 2, label: 'v₂ → 2u' },
      { axis: 'y', value: 1, label: 'v₁ → u' },
      { axis: 'y', value: -1, label: 'v₁ → -u' },
    ],
    guesses: ['$v_1$ goes from $-u$ up to $u$, and $v_2$ rises from 0 to $2u$', 'both rise from 0 to $u$', '$v_1$ falls from $u$ to 0, and $v_2$ stays at $u$'],
    answerIndex: 0,
    explanation:
      'A very light $m_1$ bounces straight back at about $-u$ and hardly moves $m_2$. At $n = 1$ the masses swap: $v_1 = 0$ and $v_2 = u$. A very heavy $m_1$ barely slows, so $v_1$ tends to $u$, and it throws $m_2$ off at the largest speed possible, $2u$, like a ball off a moving wall.',
  },
  {
    id: 'pipe',
    name: 'Open pipe with end correction',
    formula: '$f = \\frac{v}{2(L + 1.2r)}$, shown as $f / f_0$ against $r / L$, where $f_0 = \\frac{v}{2L}$',
    xLabel: 'r / L',
    yLabel: 'f / f₀',
    xMin: 0.01,
    xMax: 2,
    yMin: 0,
    yMax: 1.1,
    curves: [{ label: 'f', color: 'cyan', at: (ratio) => 1 / (1 + 1.2 * ratio) }],
    markers: [
      { axis: 'y', value: 1, label: 'r → 0: f = f₀' },
      { axis: 'y', value: 0, label: 'f → 0 for a very wide pipe' },
    ],
    guesses: ['stays constant', 'falls from $f_0$ towards 0', 'rises with radius'],
    answerIndex: 1,
    explanation:
      'The air vibrates a little beyond each open end, so the pipe acts longer than $L$ by about $0.6r$ at each end. A very thin pipe matches the simple formula, $f_0$. A wider pipe is effectively longer, so its note is lower, and for a pipe much wider than it is long the note drops towards zero.',
  },
];
