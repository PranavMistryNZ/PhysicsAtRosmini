import type { ScopeGroup } from '../../components/content/ScopeChecklist';

export type ScopeTopic = 'atom' | 'radio' | 'energy';

export type ScopeStatement = {
  /** Starts with a capital, as saved reports and the weak-spot list show it. May hold $...$ maths. */
  readonly statement: string;
  /** 'topic/view' of the section that teaches it. */
  readonly to: string;
};

/** The order is the order of the ratings and of the old snapshot. A rating id is the topic and the position, such as 'atom.0'. */
export const SCOPE: Readonly<Record<ScopeTopic, readonly ScopeStatement[]>> = {
  atom: [
    { statement: "Describe Thomson's plum pudding model and Rutherford's nuclear model", to: 'atom/intro' },
    { statement: 'Describe the gold foil observations and explain what each one shows', to: 'atom/foil' },
    { statement: 'Use $^{A}_{Z}\\mathrm{X}$ notation to find numbers of protons, neutrons and electrons, and explain isotopes', to: 'atom/intro' },
    { statement: 'Explain how the strong nuclear force holds the nucleus together', to: 'atom/intro' },
  ],
  radio: [
    { statement: 'Compare alpha, beta and gamma: nature, charge, ionising and penetrating ability', to: 'radio/intro' },
    { statement: 'Explain why more ionising radiation is less penetrating', to: 'radio/intro' },
    { statement: 'Identify radiation from absorber and field experiments, allowing for background', to: 'radio/pen' },
    { statement: 'Write balanced alpha and beta decay equations', to: 'radio/equations' },
    { statement: 'Use half-life to find the amount or activity left, or the time taken', to: 'radio/halflife' },
    { statement: 'Link the properties and half-life of a radioisotope to its use and its safety', to: 'radio/uses' },
  ],
  energy: [
    { statement: 'Describe fission and fusion and write balanced equations for them', to: 'energy/intro' },
    { statement: 'Explain a chain reaction and how control rods and a moderator control it', to: 'energy/chain' },
    { statement: 'Use $E = mc^{2}$ with the mass lost to find the energy released', to: 'energy/clinic' },
    { statement: 'Use $P = \\frac{E}{t}$ for power stations and the Sun', to: 'energy/clinic' },
    { statement: 'Compare fission and fusion as energy sources', to: 'energy/problems' },
  ],
};

export const SCOPE_TOPICS: readonly ScopeTopic[] = ['atom', 'radio', 'energy'];

export const TOPIC_NAMES: Readonly<Record<ScopeTopic, string>> = { atom: 'Atomic structure', radio: 'Radioactivity', energy: 'Nuclear energy' };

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
  'atom/isotopes': 'Isotopes share Z. Write the notation $^{A}_{Z}\\mathrm{X}$ and say which of N or Z differs between them.',
  'radio/graph': 'Use $n = \\frac{t}{\\tau}$ first, then $N = N_{0}(\\tfrac{1}{2})^{n}$. Show the number of half-lives in your working.',
  'energy/bind':
    'A reaction releases energy when the products are more tightly bound per nucleon than the reactants. Say that, then give $\\Delta m c^{2}$.',
  'energy/station': 'Efficiency below 100% means more thermal energy, and so more fuel, for the same electrical output.',
  'atom/intro': 'Write the gold foil results as observation → conclusion pairs. Merit answers explain why each conclusion follows.',
  'atom/foil': 'A bounce-back needs a head-on collision with something both positive and much more massive than an alpha particle: say both.',
  'atom/problems':
    "Excellence answers connect the experiment to the model: what Thomson's model predicts, what was seen, and why only a tiny nucleus explains it.",
  'radio/intro': "Never just say 'alpha is the most dangerous'. Say when: inside the body (most ionising) or outside it (stopped by skin).",
  'radio/pen': 'Subtract the background, then look for the absorber that makes the biggest drop. That tells you which radiation was stopped.',
  'radio/uses': 'Why this source? Link its type (how ionising, what stops it) to its half-life (how long the activity stays useful) and to safety.',
  'radio/equations': 'Check both rows of numbers balance before you write the element. The new Z decides the element, not the new A.',
  'radio/halflife': 'Use a table: time, number of half-lives, amount left. It avoids most half-life mistakes.',
  'radio/problems': 'For a use of radiation, link three things: the type (what it can pass through), how ionising it is, and its half-life.',
  'energy/intro': 'Fission splits, fusion joins. In both, the energy comes from mass lost, $E = mc^{2}$.',
  'energy/chain': 'Control rods absorb neutrons; the moderator slows them. Mixing these up is the most common reactor mistake.',
  'energy/clinic': 'Mass in kg, time in seconds, energy in joules. Find the mass lost first, then use $E = mc^{2}$.',
  'energy/problems': "Show the mass lost before using $E = mc^{2}$, and say it's the mass lost, not the mass of the fuel.",
};

export const examTip = (topic: ScopeTopic, view: string) => TIPS[`${topic}/${view}`] ?? CHECK_TIP;
