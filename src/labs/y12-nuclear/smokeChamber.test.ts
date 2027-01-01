import { describe, expect, it } from 'vitest';
import { seeded } from '../../simulation/random';
import type { DetectorSetup } from './radiation';
import { fire, newChamber, stepChamber } from './smokeChamber';

const CLEAN: DetectorSetup = { type: 'a', halfLife: 'long', years: 0, smoke: 0 };
const FRAME = 1 / 60;

const fireMany = (setup: DetectorSetup, shots: number) => {
  const chamber = newChamber();
  const random = seeded(3);
  for (let shot = 0; shot < shots; shot++) fire(chamber, setup, random);

  return chamber;
};

describe('smoke detector chamber', () => {
  it('makes every ion pair as a + ion and an electron in the same place', () => {
    const { charges } = fireMany(CLEAN, 20);
    const ions = charges.filter(({ sign }) => sign === '+');

    expect(ions.length * 2).toBe(charges.length);
  });

  it('drives + ions towards the − plate and electrons towards the + plate', () => {
    const chamber = fireMany(CLEAN, 1);
    const before = chamber.charges.map(({ x }) => x);
    stepChamber(chamber, { ...CLEAN, years: 1e6 }, FRAME, seeded(1));

    expect(chamber.charges.every(({ sign, x }, index) => (sign === '+' ? x > (before[index] ?? 0) : x < (before[index] ?? 1)))).toBe(true);
  });

  it('lands every charge on a plate in clean air', () => {
    const chamber = fireMany(CLEAN, 10);
    const made = chamber.charges.length;
    let landed = 0;
    for (let frame = 0; frame < 300; frame++) {
      stepChamber(chamber, { ...CLEAN, years: 1e6 }, FRAME, seeded(frame));
      landed += chamber.landings.filter(({ age }) => age === FRAME).length;
    }

    expect([made > 0, landed]).toEqual([true, made]);
  });

  it('lets full smoke take up about half of the charges, as the dial reading assumes', () => {
    const { charges } = fireMany({ ...CLEAN, smoke: 1 }, 400);
    const takenUp = charges.filter(({ grain }) => grain !== undefined).length / charges.length;

    expect(takenUp).toBeCloseTo(0.5, 1);
  });

  it('makes far fewer ion pairs with beta than with alpha', () => {
    expect(fireMany({ ...CLEAN, type: 'b' }, 400).charges.length * 20).toBeLessThan(fireMany(CLEAN, 400).charges.length);
  });
});
