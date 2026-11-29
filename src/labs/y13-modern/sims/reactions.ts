import { KG_PER_U, MEV_PER_U } from './nuclides';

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

export type ParticleGroup = { readonly particle: Particle; readonly count: number };

/** Identical particles gathered together, in first-seen order, for writing "3 n". */
export const grouped = (particles: readonly Particle[]): ParticleGroup[] =>
  particles.reduce<ParticleGroup[]>((groups, particle) => {
    const existing = groups.find((group) => group.particle.symbol === particle.symbol && group.particle.a === particle.a);
    if (!existing) return [...groups, { particle, count: 1 }];

    return groups.map((group) => (group === existing ? { ...group, count: group.count + 1 } : group));
  }, []);
