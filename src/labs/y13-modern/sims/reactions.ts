import { fixed } from '../../../simulation/format';
import { texNumber } from '../../../simulation/texNumber';
import type { WorkingStep } from '../../../simulation/WorkingSteps';
import { LIGHT_SPEED } from './constants';
import { JOULES_PER_MEV, KG_PER_U, MEV_PER_U } from './nuclides';

export type Particle = {
  readonly symbol: string;
  /** Nucleon number. */
  readonly a: number;
  /** Charge in units of e. */
  readonly z: number;
  /** Atomic mass in u. An electron or antineutrino counts as 0. */
  readonly mass: number;
  readonly kind: 'nucleus' | 'neutron' | 'beta' | 'antineutrino';
};

export type Reaction = { readonly name: string; readonly before: readonly Particle[]; readonly after: readonly Particle[] };

const atom = (symbol: string, a: number, z: number, mass: number): Particle => ({ symbol, a, z, mass, kind: 'nucleus' });

const NEUTRON: Particle = { symbol: 'n', a: 1, z: 0, mass: 1.008665, kind: 'neutron' };
const ALPHA = atom('He', 4, 2, 4.002603);
/** The electron's mass is already inside the atomic mass of the product. */
const BETA: Particle = { symbol: 'e', a: 0, z: -1, mass: 0, kind: 'beta' };
const ANTINEUTRINO: Particle = { symbol: 'ν̄', a: 0, z: 0, mass: 0, kind: 'antineutrino' };
const DEUTERIUM = atom('H', 2, 1, 2.014102);
const URANIUM_235 = atom('U', 235, 92, 235.04393);

export const REACTIONS: readonly [Reaction, ...Reaction[]] = [
  { name: 'Deuterium–tritium fusion', before: [DEUTERIUM, atom('H', 3, 1, 3.016049)], after: [ALPHA, NEUTRON] },
  { name: 'Deuterium–deuterium fusion', before: [DEUTERIUM, DEUTERIUM], after: [atom('He', 3, 2, 3.016029), NEUTRON] },
  {
    name: 'Uranium-235 fission (barium + krypton)',
    before: [NEUTRON, URANIUM_235],
    after: [atom('Ba', 141, 56, 140.914411), atom('Kr', 92, 36, 91.926156), NEUTRON, NEUTRON, NEUTRON],
  },
  {
    name: 'Uranium-235 fission (xenon + strontium)',
    before: [NEUTRON, URANIUM_235],
    after: [atom('Xe', 140, 54, 139.921646), atom('Sr', 94, 38, 93.915361), NEUTRON, NEUTRON],
  },
  { name: 'Alpha decay of radium-226', before: [atom('Ra', 226, 88, 226.02541)], after: [atom('Rn', 222, 86, 222.017578), ALPHA] },
  { name: 'Alpha decay of uranium-238', before: [atom('U', 238, 92, 238.050788)], after: [atom('Th', 234, 90, 234.043601), ALPHA] },
  { name: 'Beta-minus decay of carbon-14', before: [atom('C', 14, 6, 14.003242)], after: [atom('N', 14, 7, 14.003074), BETA, ANTINEUTRINO] },
];

const total = (particles: readonly Particle[], pick: (particle: Particle) => number) => particles.reduce((sum, particle) => sum + pick(particle), 0);

export const nucleonTotal = (particles: readonly Particle[]) => total(particles, ({ a }) => a);
export const chargeTotal = (particles: readonly Particle[]) => total(particles, ({ z }) => z);
export const massTotal = (particles: readonly Particle[]) => total(particles, ({ mass }) => mass);

export type ReactionEnergy = {
  /** Mass lost in u. */
  readonly massDefect: number;
  readonly megaElectronvolts: number;
  readonly kilograms: number;
};

export const reactionEnergy = ({ before, after }: Reaction): ReactionEnergy => {
  const massDefect = massTotal(before) - massTotal(after);

  return { massDefect, megaElectronvolts: massDefect * MEV_PER_U, kilograms: massDefect * KG_PER_U };
};

const MASS_PLACES = 6;
const MEV_PLACES = 3;
const ENERGY_FIGURES = 3;

export type ParticleGroup = { readonly particle: Particle; readonly count: number };

/** Identical particles gathered together, in first-seen order, for writing "3 n". */
export const grouped = (particles: readonly Particle[]): ParticleGroup[] =>
  particles.reduce<ParticleGroup[]>((groups, particle) => {
    const existing = groups.find((group) => group.particle.symbol === particle.symbol && group.particle.a === particle.a);
    if (!existing) return [...groups, { particle, count: 1 }];

    return groups.map((group) => (group === existing ? { ...group, count: group.count + 1 } : group));
  }, []);

const tex = ({ kind, a, z, symbol }: Particle) => {
  if (kind === 'nucleus') return `{}^{${a}}_{${z}}\\mathrm{${symbol}}`;
  if (kind === 'neutron') return '{}^{1}_{0}\\mathrm{n}';
  if (kind === 'beta') return '{}^{0}_{-1}\\mathrm{e}';

  return '\\bar{\\nu}';
};

const sideTex = (particles: readonly Particle[]) => grouped(particles).map(({ particle, count }) => `${count > 1 ? count : ''}${tex(particle)}`).join(' + ');

const sumText = (particles: readonly Particle[], pick: (particle: Particle) => number) => `${particles.map(pick).join(' + ')} = ${total(particles, pick)}`;

/** Exam working for the chosen reaction, from the same sums and constants the sim reads out. */
export const reactionWorking = (reaction: Reaction): readonly WorkingStep[] => {
  const { before, after } = reaction;
  const { massDefect, megaElectronvolts, kilograms } = reactionEnergy(reaction);
  const joules = kilograms * LIGHT_SPEED ** 2;
  const massBefore = massTotal(before);
  const massAfter = massTotal(after);
  const isBeta = after.some(({ kind }) => kind === 'beta');
  const betaNote = isBeta ? ' These are atomic masses, so the new atom already includes the electron that balances the beta particle: do not add its mass again.' : '';
  const joulesRoute = fixed(joules / JOULES_PER_MEV, MEV_PLACES);

  return [
    { title: 'Balance', text: `$${sideTex(before)} \\rightarrow ${sideTex(after)}$. Nucleons: $${sumText(before, ({ a }) => a)}$ before, $${sumText(after, ({ a }) => a)}$ after. Charge: $${sumText(before, ({ z }) => z)}$ before, $${sumText(after, ({ z }) => z)}$ after.` },
    { title: 'Mass before and after', text: `Before: $${fixed(massBefore, MASS_PLACES)}\\,\\mathrm{u}$. After: $${fixed(massAfter, MASS_PLACES)}\\,\\mathrm{u}$.${betaNote}` },
    { title: 'Mass defect', text: `$\\Delta m = m_{\\mathrm{before}} - m_{\\mathrm{after}} = ${fixed(massBefore, MASS_PLACES)} - ${fixed(massAfter, MASS_PLACES)} = ${texNumber(massDefect, 3)}\\,\\mathrm{u}$.` },
    { title: 'Convert to kg', text: `$\\Delta m = ${texNumber(massDefect, 3)} \\times ${texNumber(KG_PER_U)} = ${texNumber(kilograms, 3)}\\,\\mathrm{kg}$.` },
    { title: 'Energy in joules', text: `$E = \\Delta m c^{2} = ${texNumber(kilograms, 3)} \\times (${texNumber(LIGHT_SPEED)})^{2} = ${texNumber(joules, ENERGY_FIGURES)}\\,\\mathrm{J}$.` },
    { title: 'Energy in MeV', text: `$E = ${texNumber(massDefect, 3)} \\times ${MEV_PER_U} = ${fixed(megaElectronvolts, MEV_PLACES)}\\,\\mathrm{MeV}$. Dividing the joules by $${texNumber(JOULES_PER_MEV)}\\,\\mathrm{J\\,MeV^{-1}}$ gives $${joulesRoute}\\,\\mathrm{MeV}$, so both routes agree.` },
    { title: 'Sense check', text: 'The products are lighter than the reactants, so $\\Delta m > 0$ and energy is released, as kinetic energy of the products. Trap: keep every decimal place in the masses until after the subtraction.' },
  ];
};
