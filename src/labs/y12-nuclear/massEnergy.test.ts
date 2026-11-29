import { describe, expect, it } from 'vitest';
import { EXAMPLE_FISSION, massEnergyWorking } from './massEnergy';

const { before, after, reactionsPerSecond } = EXAMPLE_FISSION;

describe('mass-energy calculator', () => {
  it('works the loaded fission example out to the figures printed on the page', () => {
    expect(massEnergyWorking(before, after, reactionsPerSecond, 'kg').slice(1)).toEqual([
      'Energy: $E = mc^{2} = 3.09 \\times 10^{-28} \\times 9.00 \\times 10^{16} = 2.78 \\times 10^{-11}\\,\\mathrm{J}$',
      'In MeV: $\\frac{2.78 \\times 10^{-11}}{1.60 \\times 10^{-13}} = 174\\,\\mathrm{MeV}$',
      'Power: $P = 1.00 \\times 10^{20}\\,\\mathrm{s^{-1}} \\times 2.78 \\times 10^{-11}\\,\\mathrm{J} = 2.78 \\times 10^{9}\\,\\mathrm{W}$',
    ]);
  });

  it('converts atomic mass units to kilograms before finding the energy', () => {
    expect(massEnergyWorking('236.05259', '235.86656', '', 'u')[0]).toContain('= 3.09 \\times 10^{-28}\\,\\mathrm{kg}$');
  });

  it('leaves out the power line when no reaction rate is given', () => {
    expect(massEnergyWorking(before, after, '', 'kg')).toHaveLength(3);
  });

  it('says when no mass is lost', () => {
    expect(massEnergyWorking('3.9e-25', '3.9e-25', '', 'kg')).toEqual(['The mass after must be less than the mass before for energy to be released.']);
  });

  it('asks for both masses', () => {
    expect(massEnergyWorking('3.9e-25', '', '', 'kg')).toEqual(['Enter both masses.']);
  });
});
