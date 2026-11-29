import { describe, expect, it } from 'vitest';
import { NO_COUNTS, atomPositions, countLeaver, moveAlpha, verdict, type Alpha } from './goldFoil';

const alphaGoing = (vx: number, vy: number): Alpha => ({ x: 0, y: 0, vx, vy, trail: [] });

describe('gold foil counts', () => {
  it('counts a particle leaving within 10 degrees as almost straight', () => {
    expect(countLeaver(NO_COUNTS, alphaGoing(240, 20))).toEqual({ fired: 1, straight: 1, medium: 0, back: 0 });
  });

  it('counts a particle leaving at 45 degrees as deflected', () => {
    expect(countLeaver(NO_COUNTS, alphaGoing(100, 100)).medium).toBe(1);
  });

  it('counts a particle heading back towards the source as bounced back', () => {
    expect(countLeaver(NO_COUNTS, alphaGoing(-100, 10)).back).toBe(1);
  });
});

describe('gold foil models', () => {
  const atoms = atomPositions({ width: 900, height: 420 });
  const headOn = (): Alpha => {
    const [atomX, atomY] = atoms[0] as [number, number];

    return { x: atomX - 30, y: atomY + 0.1, vx: 240, vy: 0, trail: [] };
  };

  it('Rutherford nucleus turns a head-on alpha particle back', () => {
    const alpha = headOn();
    for (let frame = 0; frame < 60; frame++) moveAlpha(alpha, 0.01, atoms, 'rutherford');

    expect(alpha.vx).toBeLessThan(0);
  });

  it('Thomson pudding only nudges an alpha particle and never turns it back', () => {
    const alpha = headOn();
    for (let frame = 0; frame < 20; frame++) moveAlpha(alpha, 0.01, atoms, 'thomson', () => 0.3);

    expect(alpha.vx).toBeGreaterThan(0);
  });
});

describe('gold foil verdict', () => {
  it('waits for 30 particles before judging a model', () => {
    expect(verdict({ ...NO_COUNTS, fired: 29 }, 'thomson').severity).toBe('info');
  });

  it('accepts Rutherford and rejects Thomson once 30 have been fired', () => {
    const counts = { ...NO_COUNTS, fired: 30 };

    expect([verdict(counts, 'rutherford').severity, verdict(counts, 'thomson').severity]).toEqual(['success', 'error']);
  });
});
