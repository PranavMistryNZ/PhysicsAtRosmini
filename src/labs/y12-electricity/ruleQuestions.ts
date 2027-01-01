import type { QuizQuestion } from '../../components/content/Quiz';

/** Series and parallel questions at the end of the rules view. */
export const RULE_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'rules-series-current',
    prompt: 'Why is the current the same at every point in a series circuit?',
    options: [
      'The supply pushes the same current into every component',
      'There is only one path, and charge is not used up or stored, so the same charge per second passes every point',
      'Each component uses up some of the current',
      'Resistors in series have equal resistance',
    ],
    answerIndex: 1,
    explanation: 'Charge is conserved. With one path it cannot pile up or vanish between components, so the same number of coulombs per second pass every point.',
  },
  {
    id: 'rules-parallel-voltage',
    prompt: 'Why is the voltage the same across every branch of a parallel circuit?',
    options: [
      'Each branch has the same resistance',
      'The current is the same in every branch',
      'Every branch is connected to the same two points, so each coulomb gives up the same energy whichever branch it takes',
      'The voltage splits equally between branches',
    ],
    answerIndex: 2,
    explanation: 'Voltage is energy per coulomb between two points. Every branch joins the same two points, so a coulomb loses the same energy in any of them.',
  },
  {
    id: 'rules-series-total',
    prompt: 'Resistors of $4.0\\,\\Omega$ and $6.0\\,\\Omega$ are in series. What is the total resistance?',
    options: ['$2.4\\,\\Omega$', '$5.0\\,\\Omega$', '$10\\,\\Omega$', '$24\\,\\Omega$'],
    answerIndex: 2,
    explanation: 'In series $R_T = R_1 + R_2 = 4.0 + 6.0 = 10\\,\\Omega$.',
  },
  {
    id: 'rules-parallel-total',
    prompt: 'Resistors of $6.0\\,\\Omega$ and $12\\,\\Omega$ are in parallel. What is the total resistance?',
    options: ['$4.0\\,\\Omega$', '$9.0\\,\\Omega$', '$18\\,\\Omega$', '$72\\,\\Omega$'],
    answerIndex: 0,
    explanation: '$R_T = \\frac{R_1 R_2}{R_1 + R_2} = \\frac{6.0 \\times 12}{6.0 + 12} = \\frac{72}{18} = 4.0\\,\\Omega$, which is less than the smaller branch.',
  },
  {
    id: 'rules-add-branch',
    prompt: 'A third lamp is added in parallel with two lamps on an ideal supply. What happens?',
    options: [
      'The two original lamps get dimmer and the supply current falls',
      'The two original lamps are unchanged and the supply current rises',
      'The two original lamps get brighter and the supply current rises',
      'The supply current is unchanged',
    ],
    answerIndex: 1,
    explanation: 'Each branch is still across the full supply voltage, so its current is unchanged. The new branch adds its own current, so the total resistance falls and the supply current rises.',
  },
  {
    id: 'rules-series-share',
    prompt: 'A $10\\,\\Omega$ and a $30\\,\\Omega$ resistor are in series across 12 V. What is the voltage across the $30\\,\\Omega$ resistor?',
    options: ['3.0 V', '4.0 V', '9.0 V', '12 V'],
    answerIndex: 2,
    explanation: '$R_T = 40\\,\\Omega$ and $I = \\frac{12}{40} = 0.30\\,\\mathrm{A}$, so $V = IR = 0.30 \\times 30 = 9.0\\,\\mathrm{V}$. The bigger resistor takes the bigger share.',
  },
];
