import type { ScopeGroup } from '../../components/content/ScopeChecklist';

export type ScopeTopic = 'wave' | 'mirror' | 'refr';

export type ScopeStatement = {
  /** Starts with a capital, as saved reports and the weak-spot list show it. May hold $...$ maths. */
  readonly statement: string;
  /** 'topic/view' of the section that teaches it. */
  readonly to: string;
};

/** The order is the order of the ratings and of the old snapshot. A rating id is the topic and the position, such as 'wave.0'. */
export const SCOPE: Readonly<Record<ScopeTopic, readonly ScopeStatement[]>> = {
  wave: [
    { statement: 'Describe transverse and longitudinal waves, and compare mechanical and electromagnetic waves', to: 'wave/intro' },
    { statement: "Use $v = f\\lambda$ and $f = \\frac{1}{T}$, and explain why the frequency doesn't change in a new medium", to: 'wave/machine' },
    { statement: 'Define wavelength, amplitude, period, frequency and phase, and read displacement–distance and displacement–time graphs', to: 'wave/intro' },
    { statement: 'Describe the reflection of pulses at fixed and free ends', to: 'wave/intro' },
    { statement: 'Explain the refraction of water waves going into shallow water', to: 'wave/intro' },
    { statement: 'Explain how the gap width and the wavelength affect diffraction', to: 'wave/ripple' },
    { statement: 'Explain two-source interference using nodal lines, antinodal lines and path difference', to: 'wave/ripple' },
    { statement: 'Explain where constructive and destructive interference happen using coherent sources, path difference, phase and superposition', to: 'wave/interfere' },
    { statement: 'Explain the loud and quiet places from two loudspeakers and the bright and dark bands from two slits', to: 'wave/interfere' },
  ],
  mirror: [
    { statement: 'Use the law of reflection and describe the image in a plane mirror', to: 'mirror/intro' },
    { statement: 'Draw ray diagrams for concave and convex mirrors', to: 'mirror/bench' },
    { statement: 'Describe an image as real or virtual, upright or inverted, magnified or diminished', to: 'mirror/bench' },
    { statement: 'Use the mirror formula and magnification, with a negative f or $d_{i}$ where needed', to: 'mirror/intro' },
  ],
  refr: [
    { statement: "Explain why light bends when its speed changes, and use Snell's law", to: 'refr/snell' },
    { statement: 'Use $\\frac{n_{1}}{n_{2}} = \\frac{v_{2}}{v_{1}} = \\frac{\\lambda_{2}}{\\lambda_{1}}$ to find speeds and wavelengths', to: 'refr/intro' },
    { statement: 'Calculate a critical angle and explain total internal reflection and optical fibres', to: 'refr/snell' },
    { statement: 'Draw ray diagrams for converging and diverging lenses', to: 'refr/lens' },
    { statement: 'Use the lens formula and magnification, and describe the image', to: 'refr/lens' },
  ],
};

export const SCOPE_TOPICS: readonly ScopeTopic[] = ['wave', 'mirror', 'refr'];

export const TOPIC_NAMES: Readonly<Record<ScopeTopic, string>> = { wave: 'Waves', mirror: 'Reflection of light', refr: 'Refraction' };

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
  'wave/refract': 'Write $v = f\\lambda$ for each region. Frequency is the same on both sides, so the wavelength ratio equals the speed ratio.',
  'wave/pulses': 'Say what the reflected pulse looks like (inverted or not) and why, using the boundary type (fixed, free, denser or less dense).',
  'wave/standing': 'Nodes are $\\frac{\\lambda}{2}$ apart. For n harmonics on a string fixed at both ends, $\\lambda = \\frac{2L}{n}$.',
  'refr/dispersion': 'Dispersion means the refractive index depends on the colour. Violet bends most, red least.',
  'wave/intro': 'In explanations, say what is set by the source (frequency) and what is set by the medium (speed). Then use $v = f\\lambda$ to link them.',
  'wave/machine': 'Wavelength is one whole cycle: crest to crest. If a diagram shows 2½ waves across 5.0 m, then $\\lambda = \\frac{5.0}{2.5} = 2.0\\,\\mathrm{m}$.',
  'wave/ripple':
    'For interference, always work out the path difference and divide by the wavelength. A whole number means antinode (loud, bright, big ripples); a half-number means node.',
  'wave/interfere':
    'Every interference explanation follows one chain: coherent sources → path difference in wavelengths → in phase or antiphase → constructive or destructive superposition → loud/bright or quiet/dark.',
  'wave/problems': 'Merit and Excellence answers explain why: name the behaviour, link it to the change in speed or path difference, then answer the question asked.',
  'mirror/intro': "State the sign you used. A negative image distance isn't a mistake: it tells you the image is virtual.",
  'mirror/bench': 'Draw rays from the top of the object, with a ruler, and put arrows on them. Real rays solid, extensions dashed.',
  'mirror/problems': 'Describe images with three words: real or virtual, upright or inverted, magnified, diminished or same size.',
  'refr/intro': "Never write that light bends because it 'hits' the glass. Write that it changes speed, and say which way it bends relative to the normal.",
  'refr/snell': "For a critical angle the answer to $\\frac{n_{2}}{n_{1}}$ must be less than 1. If it isn't, light is going into a higher n and TIR is impossible.",
  'refr/lens': 'Remember which side is which: for a lens a real image forms on the far side; for a mirror it forms in front.',
  'refr/draw': 'Draw rays with a ruler from the top of the object, with arrows. Real rays solid, extensions back to a virtual image dashed.',
  'refr/problems': 'Show Snell\'s law with the numbers substituted before taking sin⁻¹, so the marker can see your method.',
};

export const examTip = (topic: ScopeTopic, view: string) => TIPS[`${topic}/${view}`] ?? CHECK_TIP;
