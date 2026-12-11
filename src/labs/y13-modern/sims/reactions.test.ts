import { describe, expect, it } from 'vitest';
import { NUCLIDES, findNuclide, massText, summarise } from './nuclides';
import { REACTIONS, chargeTotal, grouped, nucleonTotal, reactionEnergy } from './reactions';

const reaction = (name: string) => REACTIONS.find((candidate) => candidate.name.startsWith(name))!;

describe('reactions', () => {
  it.each(REACTIONS.map((candidate) => [candidate.name, candidate] as const))('%s balances nucleons and charge', (_name, candidate) => {
    expect(nucleonTotal(candidate.before)).toBe(nucleonTotal(candidate.after));
    expect(chargeTotal(candidate.before)).toBe(chargeTotal(candidate.after));
  });

  it('releases 17.6 MeV in deuterium-tritium fusion', () => {
    expect(reactionEnergy(reaction('Deuterium–tritium')).megaElectronvolts).toBeCloseTo(17.59, 2);
  });

  it('gives the 0.186033 u mass defect the lesson quotes for uranium-235 fission into barium and krypton', () => {
    expect(reactionEnergy(reaction('Uranium-235 fission (barium')).massDefect).toBeCloseTo(0.186033, 6);
  });

  it('releases 0.156 MeV in the beta-minus decay of carbon-14', () => {
    expect(reactionEnergy(reaction('Beta-minus')).megaElectronvolts).toBeCloseTo(0.156, 3);
  });

  it('groups identical particles so three neutrons are written as one term', () => {
    const groups = grouped(reaction('Uranium-235 fission (barium').after);

    expect(groups.map(({ particle, count }) => `${count} ${particle.symbol}`)).toEqual(['1 Ba', '1 Kr', '3 n']);
  });
});

describe('binding energy', () => {
  it('has every nuclide with fewer protons than nucleons', () => {
    NUCLIDES.forEach(({ a, z }) => expect(z).toBeLessThan(a));
  });

  it('gives iron-56 a total binding energy of 492.2 MeV and 30 neutrons', () => {
    const iron = summarise(findNuclide('Fe-56'));

    expect(iron.neutrons).toBe(30);
    expect(iron.totalBinding).toBeCloseTo(492.24, 2);
    expect(iron.massDefect).toBeCloseTo(0.5284, 4);
  });
});

describe('massText', () => {
  it('writes a mass in u unchanged', () => {
    expect(massText(4.002603, 'u', 6)).toBe('4.002603 u');
  });

  it('writes a mass in kg as a multiple of 10^-27 kg, the way exam papers give it', () => {
    expect(massText(4.002603, 'kg', 5)).toBe('6.64648 × 10⁻²⁷ kg');
  });
});
