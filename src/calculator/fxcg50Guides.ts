/** One press, or several pressed in turn, then what the screen shows. Keys use the labels printed on the fx-CG50; a soft key is `F1` with its menu label in brackets. */
export type GuideStep = { readonly keys: readonly string[]; readonly then?: string };

export type Guide = {
  readonly id: string;
  readonly title: string;
  /** Why a physics student needs it. */
  readonly why: string;
  readonly steps: readonly GuideStep[];
  readonly mistake?: string;
};

/** Key sequences from the Casio fx-CG50 Software Version 3.70 User's Guide. */
export const MANUAL_URL = 'https://www.casio.com/content/dam/casio/global/support/manuals/calculators/pdf/004-en/f/fx-CG50_Soft_v370_EN.pdf';

export const SET_DEGREES: Guide = {
  id: 'degrees',
  title: 'Set degrees',
  why: 'Physics angles are in degrees. In radians, sin 30 gives -0.988 instead of 0.5 and every angle answer is wrong.',
  steps: [
    { keys: ['SHIFT', 'MENU (SET UP)'], then: 'The SET UP list opens.' },
    { keys: ['▼'], then: 'Press until Angle is highlighted.' },
    { keys: ['F1 (Deg)'] },
    { keys: ['EXIT'], then: 'The bar at the top of the screen shows Deg.' },
  ],
  mistake: 'Assuming the calculator is already in degrees. Check the top bar before the exam starts.',
};

export const RESET_GUIDES: readonly Guide[] = [
  {
    id: 'reset-all',
    title: 'Reset everything (Initialize All)',
    why: 'Exam rooms ask for a cleared calculator. This deletes every setting, stored value, program, file and add-in.',
    steps: [
      { keys: ['MENU'], then: 'The main menu opens.' },
      { keys: ['Arrow keys to System', 'EXE'] },
      { keys: ['F5 (RESET)'], then: 'Reset screen 1.' },
      { keys: ['F6 (▷)'], then: 'Reset screen 2.' },
      { keys: ['F2 (ALL)'], then: 'The calculator asks you to confirm.' },
      { keys: ['F1 (Yes)'], then: 'The reset runs. Then set degrees again.' },
    ],
    mistake: 'Pressing EXIT at the confirm screen. Nothing is reset until you press F1 (Yes).',
  },
  {
    id: 'reset-main',
    title: 'Clear settings and stored data only (MAIN)',
    why: 'Clears the settings and Main Memory (variables, lists, programs) but keeps add-in apps such as Physium. Ask your teacher which reset the exam needs.',
    steps: [
      { keys: ['MENU'], then: 'The main menu opens.' },
      { keys: ['Arrow keys to System', 'EXE'] },
      { keys: ['F5 (RESET)'], then: 'Reset screen 1.' },
      { keys: ['F2 (MAIN)'], then: 'The calculator asks you to confirm.' },
      { keys: ['F1 (Yes)'], then: 'The reset runs. Then set degrees again.' },
    ],
  },
];

/** SET UP lines that a reset can change, each set by SHIFT MENU (SET UP), ▼ to the line, the F-key, EXIT. */
export const SETUP_CHECKS: readonly { readonly line: string; readonly want: string; readonly why: string }[] = [
  { line: 'Angle', want: 'F1 (Deg)', why: 'Trig answers in degrees.' },
  { line: 'Input/Output', want: 'F1 (Math)', why: 'Fractions, powers and roots look as they do on paper, so brackets are easier to get right.' },
  { line: 'Frac Result', want: 'F1 (d/c)', why: 'Improper fractions. Mixed numbers (ab/c) are easy to misread.' },
  { line: 'Complex Mode', want: 'F1 (Real)', why: 'The square root of a negative number gives an error, which tells you a sign is wrong.' },
];

export const SKILL_GUIDES: readonly Guide[] = [
  {
    id: 'standard-form',
    title: 'Enter standard form',
    why: 'Most physics values are in standard form, such as $3.2 \\times 10^{5}$.',
    steps: [{ keys: ['3', '.', '2', '×10^x', '5', 'EXE'] }],
    mistake: 'Typing × 1 0 ^ 5 instead. In a fraction like 1 ÷ (2 × 10^5), it divides by 2 and then multiplies by 10^5.',
  },
  {
    id: 'answer',
    title: 'Use the last answer',
    why: 'Keeps every figure of a result for the next step, so you only round at the end.',
    steps: [{ keys: ['SHIFT', '(-) (Ans)'], then: 'Ans appears in the line, holding the last result.' }],
  },
  {
    id: 'inverse-trig',
    title: 'Find an angle from sin, cos or tan',
    why: 'Angles from components, such as $\\theta = \\sin^{-1}(0.5)$.',
    steps: [{ keys: ['SHIFT', 'sin', '0', '.', '5', 'EXE'], then: '30 in degrees. If it shows 0.5235..., the calculator is in radians.' }],
  },
  {
    id: 'graph',
    title: 'Draw a graph',
    why: 'Check the shape of a relationship, such as how range changes with launch angle.',
    steps: [
      { keys: ['MENU', 'Graph', 'EXE'] },
      { keys: ['Type the expression, using X,θ,T for x', 'EXE'], then: 'It is stored as Y1.' },
      { keys: ['SHIFT', 'F3 (V-Win)'], then: 'Set Xmin, Xmax, Ymin and Ymax to fit your values.' },
      { keys: ['EXIT'] },
      { keys: ['F6 (DRAW)'] },
    ],
    mistake: 'Leaving the window at -10 to 10 when your values run to 1000. The graph looks empty.',
  },
  {
    id: 'graph-solve',
    title: 'Find a maximum, root or crossing on a graph',
    why: 'Read exact values off a graph: the angle for the greatest range, where two lines meet.',
    steps: [
      { keys: ['Draw the graph first'] },
      { keys: ['SHIFT', 'F5 (G-Solv)'] },
      { keys: ['F1 (ROOT)', 'or F2 (MAX)', 'or F3 (MIN)', 'or F5 (INTSECT)'], then: 'The point and its x and y values show at the bottom.' },
      { keys: ['▶'], then: 'Moves to the next root or crossing, if there is one.' },
    ],
  },
  {
    id: 'graph-value',
    title: 'Read y for an x (or x for a y) on a graph',
    why: 'Find a value from a curve without reading the grid by eye.',
    steps: [
      { keys: ['Draw the graph first'] },
      { keys: ['SHIFT', 'F5 (G-Solv)', 'F6 (▷)'] },
      { keys: ['F1 (Y-CAL)', 'or F2 (X-CAL)'] },
      { keys: ['Type the value', 'EXE'] },
    ],
  },
  {
    id: 'best-fit',
    title: 'Line of best fit from data',
    why: 'Practicals: the gradient $a$ and intercept $b$ of $y = ax + b$ from your results.',
    steps: [
      { keys: ['MENU', 'Statistics', 'EXE'] },
      { keys: ['Type each x value in List 1', 'EXE'] },
      { keys: ['▶'], then: 'Move to List 2.' },
      { keys: ['Type each y value in List 2', 'EXE'] },
      { keys: ['F2 (CALC)', 'F3 (REG)', 'F1 (X)', 'F1 (ax+b)'], then: 'Shows a (gradient), b (intercept), r and r².' },
      { keys: ['F6 (DRAW)'], then: 'Draws the points and the line.' },
    ],
    mistake: 'Lists of different lengths give a Dimension ERROR. Count your values.',
  },
  {
    id: 'solver',
    title: 'Solve a formula for one unknown',
    why: 'Find any one quantity in a formula without rearranging it first, such as $T$ in $v = \\sqrt{T/\\mu}$.',
    steps: [
      { keys: ['MENU', 'Equation', 'EXE'] },
      { keys: ['F3 (SOLVER)'] },
      { keys: ['Type the formula, using SHIFT . for =', 'EXE'], then: 'A list of its letters appears.' },
      { keys: ['Type each known value', 'EXE'] },
      { keys: ['Highlight the unknown', 'F6 (SOLVE)'], then: 'Shows the unknown. Lft and Rgt should be equal.' },
    ],
    mistake: 'A value left over from an earlier problem. Check every letter before you press SOLVE.',
  },
];
