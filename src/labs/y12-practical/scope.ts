import type { ScopeGroup } from '../../components/content/ScopeChecklist';

export type ScopeTopic = 'err' | 'lin' | 'nonlin' | 'hw';

export type ScopeStatement = {
  /** Starts with a capital, as saved reports and the weak-spot list show it. */
  readonly statement: string;
  /** 'topic/view' of the section that teaches it. */
  readonly to: string;
};

/** The order is the order of the ratings and of the old snapshot. A rating id is the topic and the position, such as 'err.0'. */
export const SCOPE: Readonly<Record<ScopeTopic, readonly ScopeStatement[]>> = {
  err: [
    { statement: 'Name the independent, dependent and control variables in an experiment', to: 'err/intro' },
    { statement: 'Explain the difference between accuracy and precision', to: 'err/intro' },
    { statement: 'Recognise systematic errors (SCRAPZ) and say how to reduce each one', to: 'err/intro' },
    { statement: 'Reduce random errors by repeating and averaging, or timing many cycles', to: 'err/intro' },
  ],
  lin: [
    { statement: 'Draw a graph with a title, labelled axes, units and an even scale', to: 'lin/intro' },
    { statement: 'Find a gradient with a large triangle on the line, including its unit', to: 'lin/plotter' },
    { statement: 'Write the equation of a straight line and compare it with the theory', to: 'lin/problems' },
    { statement: "Carry out the Snell's law experiment and find the refractive index", to: 'lin/snell' },
  ],
  nonlin: [
    { statement: 'Choose a range of at least 5 values of the independent variable and justify its limits', to: 'nonlin/writeup' },
    { statement: 'Use the theory to decide what to calculate to linearise the data', to: 'nonlin/linearise' },
    { statement: 'Add a calculated column with the correct unit and significant figures', to: 'nonlin/linearise' },
    { statement: 'Find the equation of the relationship and the physical quantity from the gradient', to: 'nonlin/problems' },
    { statement: 'Justify the accuracy techniques and control variables for my experiment', to: 'nonlin/writeup' },
    { statement: 'Describe and explain an unexpected result', to: 'hw/bung' },
  ],
  hw: [
    { statement: 'Linearise an inverse-square relationship', to: 'hw/light' },
    { statement: 'Find a quantity from a gradient when the theory has a square root', to: 'hw/bung' },
    { statement: "Spot the mistakes in someone else's report", to: 'hw/revision' },
  ],
};

export const SCOPE_TOPICS: readonly ScopeTopic[] = ['err', 'lin', 'nonlin', 'hw'];

export const TOPIC_NAMES: Readonly<Record<ScopeTopic, string>> = {
  err: 'Variables & uncertainties',
  lin: 'Linear data',
  nonlin: 'Non-linear data',
  hw: 'Homework & revision',
};

export const ratingId = (topic: ScopeTopic, position: number) => `${topic}.${position}`;

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** The checklist finishes "I can...", so each statement starts with a small letter there. */
export const scopeGroups = (): readonly ScopeGroup[] =>
  SCOPE_TOPICS.map((topic) => ({
    title: TOPIC_NAMES[topic],
    items: SCOPE[topic].map(({ statement, to }, position) => ({ ratingId: ratingId(topic, position), text: lowerFirst(statement), to })),
  }));

const CHECK_TIP = 'Got one wrong? Read the explanation, then reopen the matching section before trying a new set.';

const TIPS: Readonly<Record<string, string>> = {
  'nonlin/graphs': 'Work the 13 steps in order: write the equation, choose the transform that gives a straight line, read the gradient with its units, then solve for the unknown.',
  'nonlin/experiment': 'Name the shape first, then the transform. Plot the chosen transform on the x-axis and check r². The gradient is only valid on the straight line.',
  'nonlin/shapes': 'Shape first: a curve that rises and steepens is y ∝ x²; one that rises and flattens is y ∝ √x; one that falls and flattens is y ∝ 1/x.',
  'nonlin/range': 'A narrow range can look straight. Use the whole valid range before deciding the relationship, and state the limits of your data.',
  'err/intro': 'Each accuracy technique needs three parts: what you did, why it was needed for this measurement, and how it improved accuracy.',
  'lin/intro': 'Draw the gradient triangle on the line of best fit, as big as you can. Never use two data points.',
  'lin/plotter': 'The plotter checks your work. You still need your own hand-drawn graphs, with titles, labels and units, in your report.',
  'lin/problems': 'Write the equation with the real quantities and the gradient\'s value, for example F = 10.2 m, not y = 10.2x.',
  'lin/snell': "Sines have no units, so the gradient of sin θᵢ against sin θᵣ has no unit either: it's the refractive index.",
  'nonlin/trolley': "Time each distance three times. If one reading is far from the other two, it's probably a mistake: repeat it.",
  'nonlin/linearise': 'Rearrange the theory so its subject is the quantity on your y-axis. Whatever happens to x tells you the calculated column.',
  'nonlin/problems': "Line up your equation underneath the theory. Whatever sits in the gradient's place equals the gradient.",
  'nonlin/writeup': 'Make every discussion point about your experiment: name the measurement, the size of the error and its effect on the graph.',
  'hw/light': 'Inverse-square data falls very steeply at first. Plotting against 1/d² spreads the points out and makes the line straight.',
  'hw/bung': 'An anomalous point should be mentioned, explained and, if you have a good reason, left out of the line of best fit.',
  'hw/revision': 'The fastest way to check a report is against the mark sheet: go through it row by row.',
  'hw/excel': 'Limits of the range: say what goes wrong just below the bottom value and just above the top value.',
  'hw/pole': 'Use the full sheet of graph paper and measure d to the nearest millimetre. Small d values have the biggest percentage error.',
};

export const examTip = (topic: ScopeTopic, view: string) => TIPS[`${topic}/${view}`] ?? CHECK_TIP;
