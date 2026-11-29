import { JOULES_PER_MEV_SHEET, KG_PER_U, energyFromMassLost } from './physics';
import { parseQuantity, texNumber } from '../../simulation/texNumber';

export type MassUnit = 'kg' | 'u';

const MASS_FIGURES = 5;

/** The U-235 fission the clinic starts with: (neutron + U-235) before, and the products after. */
export const EXAMPLE_FISSION = { before: '3.92083e-25', after: '3.91774e-25', reactionsPerSecond: '1e20' };

/** The lines of working for the mass-energy calculator, as text with $..$ maths, or the reason there is none. */
export const massEnergyWorking = (beforeText: string, afterText: string, reactionsText: string, unit: MassUnit): readonly string[] => {
  const before = parseQuantity(beforeText);
  const after = parseQuantity(afterText);
  const reactionsPerSecond = parseQuantity(reactionsText);
  if (!isFinite(before) || !isFinite(after)) return ['Enter both masses.'];

  const massLostKg = (before - after) * (unit === 'u' ? KG_PER_U : 1);
  if (massLostKg <= 0) return ['The mass after must be less than the mass before for energy to be released.'];

  const energy = energyFromMassLost(massLostKg);
  const lostInUnit = `${texNumber(before, MASS_FIGURES)} - ${texNumber(after, MASS_FIGURES)} = ${texNumber(before - after)}\\,\\mathrm{${unit}}`;
  const lines = [
    `Mass lost: $\\Delta m = ${lostInUnit}$${unit === 'u' ? ` $= ${texNumber(massLostKg)}\\,\\mathrm{kg}$` : ''}`,
    `Energy: $E = mc^{2} = ${texNumber(massLostKg)} \\times 9.00 \\times 10^{16} = ${texNumber(energy)}\\,\\mathrm{J}$`,
    `In MeV: $\\frac{${texNumber(energy)}}{1.60 \\times 10^{-13}} = ${texNumber(energy / JOULES_PER_MEV_SHEET)}\\,\\mathrm{MeV}$`,
  ];

  if (reactionsPerSecond > 0) {
    lines.push(`Power: $P = ${texNumber(reactionsPerSecond)}\\,\\mathrm{s^{-1}} \\times ${texNumber(energy)}\\,\\mathrm{J} = ${texNumber(energy * reactionsPerSecond)}\\,\\mathrm{W}$`);
  }

  return lines;
};
