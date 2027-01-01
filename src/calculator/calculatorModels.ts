import { MANUAL_URL, RESET_GUIDES, SET_DEGREES, type Guide } from './fxcg50Guides';

export type CalculatorModel = {
  readonly id: string;
  /** Tab label. */
  readonly name: string;
  /** The models one card covers. */
  readonly covers: string;
  /** Where the screen shows the angle mode. */
  readonly angleCheck: string;
  readonly setDegrees: Guide;
  readonly resets: readonly Guide[];
  readonly problems: readonly Guide[];
  readonly manual: { readonly url: string; readonly label: string };
};

const CHECK_AFTER_RESET = 'The reset runs. Then check the angle mode.';

const casioGraphics: CalculatorModel = {
  id: 'casio-graphics',
  name: 'Casio graphics',
  covers: 'fx-CG50, fx-9750GIII, fx-9860GIII',
  angleCheck: 'The bar at the top of the screen shows Deg or Rad. On the fx-CG50 (software version 3.70) a reset sets Rad. On the fx-9750GIII and fx-9860GIII the reset keys are the same; if a soft-key label differs, press the F-key under ALL or MAIN.',
  setDegrees: { ...SET_DEGREES, id: 'casio-graphics-degrees' },
  resets: RESET_GUIDES.map((guide) => ({ ...guide, id: `casio-graphics-${guide.id}` })),
  problems: [
    {
      id: 'casio-graphics-math',
      title: 'Fractions or roots instead of decimals',
      why: 'Input/Output is set to Math, which can show exact answers such as $\\sqrt{2}$.',
      steps: [{ keys: ['S⇔D'], then: 'Swaps the answer between exact and decimal.' }],
    },
    {
      id: 'casio-graphics-complex',
      title: 'An answer with i in it',
      why: 'Complex Mode is not Real, so the square root of a negative number gives an answer instead of an error.',
      steps: [{ keys: ['SHIFT', 'MENU (SET UP)'] }, { keys: ['▼'], then: 'Press until Complex Mode is highlighted.' }, { keys: ['F1 (Real)', 'EXIT'] }],
    },
  ],
  manual: { url: MANUAL_URL, label: "Casio fx-CG50 Software Version 3.70 User's Guide" },
};

const fx8200: CalculatorModel = {
  id: 'fx-8200',
  name: 'fx-8200 AU',
  covers: 'Casio fx-8200 AU',
  angleCheck: 'The top of the screen shows D (degrees), R (radians) or G (gradians). A reset sets D.',
  setDegrees: {
    id: 'fx-8200-degrees',
    title: 'Set degrees',
    why: 'Physics angles are in degrees.',
    steps: [{ keys: ['SHIFT', 'MENU (SETTINGS)'] }, { keys: ['Highlight Calc Settings', 'OK'] }, { keys: ['Highlight Angle Unit', 'OK'] }, { keys: ['Highlight Degree', 'OK'], then: 'D shows at the top of the screen.' }],
  },
  resets: [
    {
      id: 'fx-8200-reset',
      title: 'Reset everything (Initialize All)',
      why: 'Clears every setting, variable and memory.',
      steps: [{ keys: ['SHIFT', 'MENU (SETTINGS)'] }, { keys: ['Highlight Reset', 'OK'] }, { keys: ['Highlight Initialize All', 'OK'] }, { keys: ['Highlight Yes', 'OK'], then: CHECK_AFTER_RESET }],
    },
  ],
  problems: [
    {
      id: 'fx-8200-decimal',
      title: 'Fractions or roots instead of decimals',
      why: 'Input/Output is MathI/MathO, the default.',
      steps: [{ keys: ['SHIFT', 'MENU (SETTINGS)'] }, { keys: ['Highlight Calc Settings', 'OK'] }, { keys: ['Highlight Input/Output', 'OK'] }, { keys: ['Highlight MathI/DecimalO', 'OK'] }],
    },
  ],
  manual: { url: 'https://support.casio.com/global/en/calc/manual/fx-8200AU_en/', label: "Casio fx-8200 AU User's Guide" },
};

const fx82: CalculatorModel = {
  id: 'fx-82',
  name: 'fx-82AU PLUS II',
  covers: 'Casio fx-82AU PLUS II',
  angleCheck: 'The top of the screen shows D, R or G. A reset sets D.',
  setDegrees: {
    id: 'fx-82-degrees',
    title: 'Set degrees',
    why: 'Physics angles are in degrees.',
    steps: [{ keys: ['SHIFT', 'MODE (SETUP)'], then: 'The setup list opens.' }, { keys: ['Press the number next to Deg'], then: 'D shows at the top of the screen.' }],
  },
  resets: [
    {
      id: 'fx-82-reset',
      title: 'Reset everything',
      why: 'Clears every setting and memory.',
      steps: [{ keys: ['SHIFT', '9 (CLR)'] }, { keys: ['3 (All)'] }, { keys: ['='], then: 'Confirms.' }, { keys: ['AC'], then: CHECK_AFTER_RESET }],
    },
  ],
  problems: [
    {
      id: 'fx-82-decimal',
      title: 'Fractions or roots instead of decimals',
      why: 'The display is in MathO, which shows exact answers.',
      steps: [{ keys: ['S⇔D'], then: 'Swaps the answer between exact and decimal.' }],
    },
  ],
  manual: { url: 'https://support.casio.com/global/en/calc/manual/fx-82AUPLUSII_en/', label: "Casio fx-82AU PLUS II User's Guide" },
};

const ti84: CalculatorModel = {
  id: 'ti-84',
  name: 'TI-84 Plus CE',
  covers: 'Texas Instruments TI-84 Plus CE',
  angleCheck: 'The bar at the top of the screen shows DEGREE or RADIAN. A RAM reset sets DEGREE.',
  setDegrees: {
    id: 'ti-84-degrees',
    title: 'Set degrees',
    why: 'Physics angles are in degrees.',
    steps: [{ keys: ['mode'] }, { keys: ['▼'], then: 'Press until the RADIAN DEGREE line.' }, { keys: ['▶'], then: 'DEGREE is highlighted.' }, { keys: ['enter'] }, { keys: ['2nd', 'mode (quit)'], then: 'DEGREE shows at the top.' }],
  },
  resets: [
    {
      id: 'ti-84-reset',
      title: 'Clear RAM (All RAM)',
      why: 'Clears variables and lists and restores the default settings. Apps and archived files stay.',
      steps: [{ keys: ['2nd', '+ (mem)'] }, { keys: ['7 (Reset)'] }, { keys: ['1 (All RAM)'] }, { keys: ['2 (Reset)'], then: CHECK_AFTER_RESET }],
    },
  ],
  problems: [
    {
      id: 'ti-84-normal',
      title: 'Every answer in SCI or ENG notation',
      why: 'The mode screen is set to SCI or ENG instead of NORMAL.',
      steps: [{ keys: ['mode'] }, { keys: ['Highlight NORMAL', 'enter'] }, { keys: ['2nd', 'mode (quit)'] }],
    },
    {
      id: 'ti-84-float',
      title: 'Answers rounded to a fixed number of places',
      why: 'FLOAT is changed to a number from 0 to 9.',
      steps: [{ keys: ['mode'] }, { keys: ['Highlight FLOAT', 'enter'] }, { keys: ['2nd', 'mode (quit)'] }],
    },
  ],
  manual: { url: 'https://education.ti.com/en-US/guidebooks/search/ti-84-plus-ce', label: 'TI-84 Plus CE guidebooks' },
};

const hp10s: CalculatorModel = {
  id: 'hp-10s',
  name: 'HP 10s+',
  covers: 'HP 10s+, the HP calculator on the NZQA approved list',
  angleCheck: 'The top of the screen shows Deg, Rad or Grad. A reset sets Deg.',
  setDegrees: {
    id: 'hp-10s-degrees',
    title: 'Set degrees',
    why: 'Physics angles are in degrees.',
    steps: [{ keys: ['MODE'], then: 'Press until the Deg Rad Grad screen.' }, { keys: ['1 (Deg)'] }],
  },
  resets: [
    {
      id: 'hp-10s-reset',
      title: 'Reset everything',
      why: 'Clears memory and every variable, and sets every mode back to its default.',
      steps: [{ keys: ['SHIFT', 'MODE (CLR)'] }, { keys: ['3 (ALL)'] }, { keys: ['='], then: CHECK_AFTER_RESET }],
    },
  ],
  problems: [
    {
      id: 'hp-10s-norm',
      title: 'Answers stuck in Fix, Sci or Eng',
      why: 'The display format was changed from Norm.',
      steps: [{ keys: ['MODE'], then: 'Press until the Fix Sci Norm screen.' }, { keys: ['3 (Norm)'] }, { keys: ['1'] }],
    },
    {
      id: 'hp-10s-comp',
      title: 'Stuck in a statistics mode (SD or REG)',
      why: 'The calculation mode is not COMP.',
      steps: [{ keys: ['MODE'] }, { keys: ['1 (COMP)'] }],
    },
  ],
  manual: { url: 'https://literature.hpcalc.org/official/hp10splus-ug-en.pdf', label: "HP 10s+ User's Guide" },
};

export const CALCULATOR_MODELS: readonly CalculatorModel[] = [casioGraphics, fx8200, fx82, ti84, hp10s];
