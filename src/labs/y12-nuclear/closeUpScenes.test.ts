import { describe, expect, it } from 'vitest';
import { CLOSE_UPS, energyAt, placeAt, stageSpan } from './closeUpScenes';
import type { RadiationType } from './radiation';

const TYPES: RadiationType[] = ['a', 'b', 'g'];

describe('ionisation close-up', () => {
  it.for(TYPES)('never gives %s radiation back kinetic energy, and leaves it none at the end', (type) => {
    const { energy } = CLOSE_UPS[type];

    expect(energy).toEqual([...energy].sort((x, y) => y - x));
    expect(energy.at(-1)).toBe(0);
  });

  it.for(TYPES)('lists one kinetic energy for each place of the %s radiation', (type) => {
    const { energy, particle } = CLOSE_UPS[type];

    expect(energy).toHaveLength(particle.length);
  });

  it.for(TYPES)('makes an ion wherever %s radiation frees an electron', (type) => {
    const { freed, ions } = CLOSE_UPS[type];

    expect(freed.every(({ atom, releasedAt }) => ions.some((ion) => ion.atom === atom && ion.at === releasedAt && ion.sign === '+'))).toBe(true);
  });

  it('turns a stopped alpha particle into a helium atom by capturing two electrons', () => {
    expect(CLOSE_UPS.a.freed.filter(({ capturedBy }) => capturedBy === 'particle')).toHaveLength(2);
  });

  it('makes a negative ion of the atom that captures a stopped beta particle', () => {
    const { capturedBy, ions } = CLOSE_UPS.b;

    expect(ions.some(({ atom, sign }) => atom === capturedBy && sign === '−')).toBe(true);
  });

  it('loses kinetic energy only when the radiation reaches an atom', () => {
    expect([energyAt(CLOSE_UPS.a, 1), energyAt(CLOSE_UPS.a, 1.3)]).toEqual([1, 0.6]);
  });

  it('moves in a straight line between places and stays at the last', () => {
    const keys = [
      [1, 0, 0],
      [3, 1, 0.5],
    ] as const;

    expect([placeAt(keys, 0), placeAt(keys, 2), placeAt(keys, 9)]).toEqual([undefined, { x: 0.5, y: 0.25 }, { x: 1, y: 0.5 }]);
  });

  it.for(TYPES)('plays each %s stage up to just before the next, and the last to the end', (type) => {
    const scene = CLOSE_UPS[type];
    const spans = scene.stages.map((_, index) => stageSpan(scene, index));

    expect(spans.every(({ from, to }, index) => from < to && to < (scene.stages[index + 1]?.at ?? Infinity))).toBe(true);
    expect(spans.at(-1)?.to).toBe(scene.seconds);
  });

  it('holds the ionise stage before the next ionisation, so its last frame shows one ion', () => {
    const { to } = stageSpan(CLOSE_UPS.a, 1);

    expect(CLOSE_UPS.a.ions.filter(({ at }) => at <= to)).toHaveLength(1);
  });
});
