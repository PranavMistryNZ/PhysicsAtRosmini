import type { LabDefinition } from './LabDefinition';

export type LabId =
  | 'y13waves'
  | 'y13mech'
  | 'y13modern'
  | 'y13elec'
  | 'y12waves'
  | 'y12mech'
  | 'y12nuc'
  | 'y12elec'
  | 'y12prac'
  | 'schol';

export type YearId = 12 | 13 | 'schol';

export type LabMeta = {
  readonly id: LabId;
  readonly year: YearId;
  /** Used in the address, for example 'nuclear'. */
  readonly slug: string;
  readonly title: string;
  /** For example 'AS91525'. */
  readonly standard: string;
  /** One line for the home page card. */
  readonly blurb: string;
  readonly credits: number;
  /** External is an exam, internal is assessed in class. */
  readonly type: 'ext' | 'int';
  /** Whether a saved key belongs to this lab. Same rules as LABS in the old progress.js. */
  readonly ownsKey: (key: string) => boolean;
  /** Absent until the lab is moved onto the app. */
  readonly load?: () => Promise<{ readonly default: LabDefinition }>;
};

/** The address of a lab, without the base path. */
export const yearSegment = (year: YearId) => (year === 'schol' ? 'scholarship' : `y${year}`);

export const labPath = (lab: LabMeta) => `/${yearSegment(lab.year)}/${lab.slug}`;

/** For example 'Year 12' or 'Scholarship'. */
export const yearName = (year: YearId) => (year === 'schol' ? 'Scholarship' : `Year ${year}`);

/** Short form for tables and search, for example 'Y12'. */
export const yearCode = (year: YearId) => (year === 'schol' ? 'SCH' : `Y${year}`);

export const levelOf = (year: YearId) => (year === 'schol' ? 'NZ Scholarship' : `NCEA Level ${year - 10}`);

/** Old progress codes ('W13.' and so on) name the lab and leave the key prefix off for Year 12. */
export type LegacyCode = {
  readonly prefix: string;
  readonly labId: LabId;
  readonly keyPrefix: string;
};

const Y12_WAVES = 'y12waves-';
const Y12_MECH = 'y12mech-';
const Y12_NUCLEAR = 'y12nuc-';
const Y12_ELECTRICITY = 'y12elec-';
const Y12_PRACTICAL = 'y12prac-';

const Y12_WAVES_KEYS = /^(ratings|rr-done|ceo|spot|exam-last|exam-hist|best-[a-z]+|ex-[a-z0-9-]+|exm-[a-z0-9-]+)$/;
const Y12_PRACTICAL_KEYS = /^(ratings|rr-done|best-[a-z]+|ex-[a-z0-9-]+|exm-[a-z0-9-]+|investigation)$/;
const Y12_NUCLEAR_KEYS = /^(ratings|rr-done|best-[a-z]+|ex-[a-z0-9-]+|exm-[a-z0-9-]+|spot-powers)$/;
const Y12_MECH_KEYS = /^(ratings|order-2026|rr-done|ceo|spot|exam-last|exam-hist|best-[a-z]+)$/;
const Y12_ELECTRICITY_KEYS = /^(ratings|rr-done|ceo|spot|exam-last|exam-hist|best-[a-z]+)$/;

const matching = (rule: RegExp) => (key: string) => rule.test(key);
const prefixed = (prefix: string, rule: RegExp) => (key: string) => key.startsWith(prefix) && rule.test(key.slice(prefix.length));

export const labs: readonly LabMeta[] = [
  {
    id: 'y13waves',
    year: 13,
    slug: 'waves',
    title: 'Wave Systems',
    standard: 'AS91523',
    blurb: 'Interference, gratings, standing waves, beats, Doppler.',
    credits: 4,
    type: 'ext',
    ownsKey: matching(/^nx-(scope|exam-last|exam-hist|ceo|spot|draw|best-(mixed|standing|em|doppler))$/),
    load: () => import('./y13-waves'),
  },
  {
    id: 'y13mech',
    year: 13,
    slug: 'mechanics',
    title: 'Mechanical Systems',
    standard: 'AS91524',
    blurb: 'Momentum, circular motion & gravity, rotation, SHM.',
    credits: 6,
    type: 'ext',
    ownsKey: matching(/^mech-(scope|exam-last|exam-hist|ceo|spot)$/),
    load: () => import('./y13-mechanics'),
  },
  {
    id: 'y13modern',
    year: 13,
    slug: 'modern',
    title: 'Modern Physics',
    standard: 'AS91525',
    blurb: 'Photoelectric effect, energy levels, nuclear reactions.',
    credits: 3,
    type: 'int',
    ownsKey: matching(/^modern-(scope|exam-last|exam-hist|ceo|spot)$/),
    load: () => import('./y13-modern'),
  },
  {
    id: 'y13elec',
    year: 13,
    slug: 'electrical',
    title: 'Electrical Systems',
    standard: 'AS91526',
    blurb: 'Resistors, capacitors and inductors in DC circuits; AC.',
    credits: 6,
    type: 'ext',
    ownsKey: matching(/^emag-(scope|exam-last|exam-hist|ceo|spot)$/),
    load: () => import('./y13-electrical'),
  },
  {
    id: 'y12waves',
    year: 12,
    slug: 'waves',
    title: 'Waves',
    standard: 'AS91170',
    blurb: 'Wave behaviour, reflection of light, refraction and lenses.',
    credits: 4,
    type: 'ext',
    ownsKey: prefixed(Y12_WAVES, Y12_WAVES_KEYS),
    load: () => import('./y12-waves'),
  },
  {
    id: 'y12mech',
    year: 12,
    slug: 'mechanics',
    title: 'Mechanics',
    standard: 'AS91171',
    blurb: 'Motion, projectiles, forces, torque, circular motion, momentum and energy.',
    credits: 6,
    type: 'ext',
    ownsKey: prefixed(Y12_MECH, Y12_MECH_KEYS),
    load: () => import('./y12-mechanics'),
  },
  {
    id: 'y12nuc',
    year: 12,
    slug: 'nuclear',
    title: 'Atomic & Nuclear Physics',
    standard: 'AS91172',
    blurb: 'Atomic structure, radioactivity, half-life, fission and fusion.',
    credits: 3,
    type: 'int',
    ownsKey: prefixed(Y12_NUCLEAR, Y12_NUCLEAR_KEYS),
    load: () => import('./y12-nuclear'),
  },
  {
    id: 'y12elec',
    year: 12,
    slug: 'electricity',
    title: 'Electricity & Electromagnetism',
    standard: 'AS91173',
    blurb: 'Electric fields, DC circuits, magnetism and induction.',
    credits: 6,
    type: 'ext',
    ownsKey: prefixed(Y12_ELECTRICITY, Y12_ELECTRICITY_KEYS),
    load: () => import('./y12-electricity'),
  },
  {
    id: 'y12prac',
    year: 12,
    slug: 'practical',
    title: 'Practical Investigation',
    standard: 'AS91168',
    blurb: 'Investigating a non-linear mathematical relationship.',
    credits: 4,
    type: 'int',
    ownsKey: prefixed(Y12_PRACTICAL, Y12_PRACTICAL_KEYS),
    load: () => import('./y12-practical'),
  },
  {
    id: 'schol',
    year: 'schol',
    slug: 'physics',
    title: 'Scholarship Physics',
    standard: '93103',
    blurb: 'Derivations, unfamiliar contexts and exam technique for NZ Scholarship.',
    // Scholarship carries no credits, so the home card leaves the credits chip out.
    credits: 0,
    type: 'ext',
    ownsKey: matching(/^schol-(scope|exam-last|exam-hist|ceo|spot|solver)$/),
    load: () => import('./schol-physics'),
  },
];

export const legacyCodes: readonly LegacyCode[] = [
  { prefix: 'W13.', labId: 'y13waves', keyPrefix: '' },
  { prefix: 'E13.', labId: 'y13elec', keyPrefix: '' },
  { prefix: 'W12.', labId: 'y12waves', keyPrefix: Y12_WAVES },
  { prefix: 'M12.', labId: 'y12mech', keyPrefix: Y12_MECH },
  { prefix: 'E12.', labId: 'y12elec', keyPrefix: Y12_ELECTRICITY },
  { prefix: 'N12.', labId: 'y12nuc', keyPrefix: Y12_NUCLEAR },
  { prefix: 'P12.', labId: 'y12prac', keyPrefix: Y12_PRACTICAL },
];
