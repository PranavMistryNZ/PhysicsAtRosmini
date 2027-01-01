import type { ScopeGroup } from '../../components/content/ScopeChecklist';

export type ScopeTopic = 'field' | 'dc' | 'mag' | 'induct';

export type ScopeStatement = {
  /** Starts with a capital, as saved reports and the weak-spot list show it. May hold $...$ maths. */
  readonly statement: string;
  /** 'topic/view' of the section that teaches it. */
  readonly to: string;
};

/** The order is the order of the ratings and of the old snapshot. A rating id is the topic and the position, such as 'field.0'. */
export const SCOPE: Readonly<Record<ScopeTopic, readonly ScopeStatement[]>> = {
  field: [
    { statement: 'Draw field lines for parallel plates and point charges, and state the direction of the force on positive and negative charges', to: 'field/intro' },
    { statement: 'Use $E = \\frac{V}{d}$ and $F = Eq$', to: 'field/plates' },
    { statement: 'Calculate the change in potential energy $\\Delta E_{p} = Eqd$ and the speed a charge gains', to: 'field/plates' },
    { statement: 'Use balanced forces ($Eq = mg$) for a charged particle held still', to: 'field/problems' },
  ],
  dc: [
    { statement: 'Use $\\mathrm{I} = \\frac{q}{t}$ and $V = \\frac{\\Delta E}{q}$, including the number of electrons', to: 'dc/intro' },
    { statement: "Use $V = \\mathrm{I}R$, and describe ohmic and non-ohmic V–I graphs", to: 'dc/intro' },
    { statement: 'Find the total resistance, currents and voltages in series and parallel circuits', to: 'dc/circuit' },
    { statement: 'Solve combination circuits step by step', to: 'dc/clinic' },
    { statement: 'Calculate power and energy with $P = \\mathrm{I}V$ and $P = \\frac{\\Delta E}{t}$, and link power to brightness', to: 'dc/circuit' },
    { statement: 'Explain how adding or removing a branch changes the currents and the brightness', to: 'dc/clinic' },
    { statement: 'Connect an ammeter in series and a voltmeter across a component, and say what goes wrong if they are swapped', to: 'dc/meters' },
    { statement: 'Explain why a voltmeter has a very high resistance and an ammeter has almost none', to: 'dc/meters' },
    { statement: 'Derive and use the series and parallel rules from conservation of charge and energy', to: 'dc/rules' },
    { statement: 'Use $\\frac{1}{R_{T}} = \\frac{1}{R_{1}} + \\frac{1}{R_{2}}$ and $R_{T} = R_{1} + R_{2}$, and explain why adding a branch lowers the total resistance', to: 'dc/rules' },
  ],
  mag: [
    { statement: 'Draw the field round a straight wire and a coil using the right-hand grip rule', to: 'mag/intro' },
    { statement: 'Use $F = BIL$ and find the direction of the force on a wire', to: 'mag/force' },
    { statement: 'Use $F = Bqv$ and find the direction of the force on a positive or negative charge', to: 'mag/force' },
    { statement: 'Explain why a charge moves in a circle at constant speed in a magnetic field', to: 'mag/intro' },
    { statement: 'Explain why a coil carrying a current turns in a magnetic field, and what the split-ring commutator does', to: 'mag/motor' },
  ],
  induct: [
    { statement: 'Explain why a voltage is induced across a conductor moving through a magnetic field', to: 'induct/intro' },
    { statement: 'Use $V = BvL$ and $\\mathrm{I} = \\frac{V}{R}$ for a moving rod', to: 'induct/rails' },
    { statement: "Use Lenz's law to find the direction of the induced current and the opposing force", to: 'induct/rails' },
    { statement: 'Explain the energy changes when a rod is pushed through a field, or a magnet into a coil', to: 'induct/intro' },
    { statement: 'Explain how a turning coil induces a voltage, and why slip rings give AC', to: 'induct/coil' },
  ],
};

export const SCOPE_TOPICS: readonly ScopeTopic[] = ['field', 'dc', 'mag', 'induct'];

export const TOPIC_NAMES: Readonly<Record<ScopeTopic, string>> = {
  field: 'Electric fields',
  dc: 'DC electricity',
  mag: 'Magnetism',
  induct: 'Electromagnetic induction',
};

export const ratingId = (topic: ScopeTopic, position: number) => `${topic}.${position}`;

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** The checklist finishes "I can...", so each statement starts with a small letter there. */
export const scopeGroups = (): readonly ScopeGroup[] =>
  SCOPE_TOPICS.map((topic) => ({
    title: TOPIC_NAMES[topic],
    items: SCOPE[topic].map(({ statement, to }, position) => ({ ratingId: ratingId(topic, position), text: lowerFirst(statement), to })),
  }));

const CHECK_TIP = 'Got one wrong? Read the explanation, then reopen the matching lab before trying a new set.';

const TIPS: Readonly<Record<string, string>> = {
  'field/intro': 'Field lines point the way a positive charge is pushed. For an electron, say clearly that the force is opposite to the field.',
  'field/lines': 'When you draw field lines, add arrows (away from +, towards −), never let lines cross, and draw them closer together where the field is stronger.',
  'field/millikan': "For a charge held still, write 'forces are balanced, so Eq = mg' before substituting. Then replace E with V/d if you are given the voltage.",
  'dc/vi': 'To show a component is non-ohmic, calculate R = V/I at two different points and show the values are different.',
  'dc/divider': 'Find the total resistance, then the current, then use V = IR for the resistor you are asked about. Check that the voltages add up to the supply.',
  'mag/fields': 'Name the rule you used (right-hand grip rule) and say what the thumb and fingers represent.',
  'induct/loop': 'Say which part of the loop is cutting field lines. No voltage is induced when the loop is fully inside a uniform field.',
  'field/plates': 'Convert the plate separation to metres before using $E = \\frac{V}{d}$. 5.0 mm is $5.0 \\times 10^{-3}\\,\\mathrm{m}$.',
  'field/problems': "For speed questions, link the two energies in words first: 'electric potential energy lost = kinetic energy gained', then substitute.",
  'dc/intro': "Say what stays the same: current in series, voltage across parallel branches. It's the first step of most explanations.",
  'dc/meters': 'Say where each meter goes and why: the ammeter in series because current must pass through it, the voltmeter across the component because voltage is between two points.',
  'dc/rules': 'Give the reason, not only the rule: series has one path so the current is the same, parallel joins the same two points so the voltage is the same.',
  'dc/circuit': 'Check your answers add up: series voltages add to the supply voltage, parallel currents add to the supply current.',
  'dc/clinic': "Excellence circuit answers follow a chain: total resistance → supply current → voltage share → brightness. Don't skip a link.",
  'dc/problems': 'Brightness means power. Compare the power before and after with a calculation, not just the current or the voltage.',
  'mag/intro': "Do the direction rule for a positive charge first, then reverse it for an electron. Say that you've done this.",
  'mag/force': "State the rule you used ('right-hand slap rule: fingers B, thumb movement of positive charge (I), palm F') so the marker can follow your direction.",
  'mag/motor': 'State which side you are looking at, the current direction in it and the slap rule; say the commutator reverses the current every half turn.',
  'mag/problems': 'For circular motion in a field, link: force at 90° to velocity → no work → constant speed → constant-size centripetal force → circle.',
  'induct/intro': 'Always explain an induced current with Lenz\'s law and energy: the current opposes the motion, so work must be done.',
  'induct/compare': 'Say what the thumb stands for before you use the slap rule: the current for the motor effect, the velocity of the conductor for the generator effect. If the wire is not at 90° to the field, use $F = BIL\\sin\\theta$.',
  'induct/coil': 'Say the sides cut the field lines; the induced voltage is biggest when the coil plane is along the field.',
  'induct/rails':'Find the direction of the current with the slap rule (thumb = movement of positive charge, the velocity of the rod), then check the force on the rod opposes the motion.',
  'induct/problems': "Show that the mechanical power $Fv$ equals the electrical power $V\\mathrm{I}$. It's the cleanest way to prove energy is conserved.",
};

export const examTip = (topic: ScopeTopic, view: string) => TIPS[`${topic}/${view}`] ?? CHECK_TIP;
