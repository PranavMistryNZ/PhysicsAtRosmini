import { describe, expect, test } from 'vitest';
import { checkRay, distanceToLine, type DiagramCase, type Ray } from './rayDrawing';
import { aimDash, aimIncoming, aimOutgoing, dashStart } from './rayGuide';

const REACH = 0.3;
const CONCAVE: DiagramCase = { optic: 'concave', objectDistance: 12 };
const CONVEX: DiagramCase = { optic: 'convex', objectDistance: 12 };

describe('aimIncoming', () => {
  test('a ruler turned close to F locks on, so the ray goes exactly through F', () => {
    const aim = aimIncoming(CONCAVE, [-4, 0.2], REACH);

    expect(aim?.lock?.label).toBe('F');
    expect(aim?.to).toEqual([0, -1]);
  });

  test('a nearly level ruler locks parallel to the axis', () => {
    const aim = aimIncoming(CONCAVE, [-3, 2.2], REACH);

    expect(aim?.lock?.label).toBe('parallel');
    expect(aim?.to).toEqual([0, 2]);
  });

  test('a ruler far from every marked point meets the line at the nearest half square', () => {
    const aim = aimIncoming(CONCAVE, [0.1, 1.4], REACH);

    expect(aim?.lock).toBeUndefined();
    expect(aim?.to).toEqual([0, 1.5]);
  });

  test('a press on the top of the object has no direction yet', () => {
    expect(aimIncoming(CONCAVE, [-12, 2.1], REACH)).toBeUndefined();
  });
});

describe('aimOutgoing', () => {
  test('a ruler turned the wrong way still sends the ray back in front of the mirror', () => {
    const aim = aimOutgoing(CONCAVE, [0, 2], [3, 1], REACH);

    expect(aim?.to[0]).toBeLessThan(0);
  });

  test('an unlocked outgoing ray follows the pointer exactly, not the nearest grid point', () => {
    const pointer: [number, number] = [-2, -1.6];
    const aim = aimOutgoing({ optic: 'plane', objectDistance: 5 }, [0, -1], pointer, REACH);
    if (aim === undefined) throw new Error('no aim');

    expect(aim.lock).toBeUndefined();
    expect(distanceToLine(pointer, aim.from, aim.to)).toBeCloseTo(0);
  });

  test('the parallel ray locked through F is marked correct', () => {
    const hit: [number, number] = [0, 2];
    const aim = aimOutgoing(CONCAVE, hit, [-4.1, 0.1], REACH);
    if (aim === undefined) throw new Error('no aim');

    expect(aim.lock?.label).toBe('F');
    expect(checkRay(CONCAVE, { hit, through: aim.to }, []).isCorrect).toBe(true);
  });
});

describe('aimDash', () => {
  const parallelRay: Ray = { hit: [0, 2], through: [-4, 4] };

  test('a dash started near a ray turning point starts exactly on it', () => {
    expect(dashStart(CONVEX, [parallelRay], [0.1, 1.9], REACH)).toEqual([0, 2]);
  });

  test('a dash dragged along a ray extends it exactly, so the virtual image ray is marked correct', () => {
    const aim = aimDash(CONVEX, [parallelRay], [0, 2], [3.1, 0.6], REACH);
    if (aim === undefined) throw new Error('no aim');

    expect(checkRay(CONVEX, parallelRay, [[aim.from, aim.to]]).isCorrect).toBe(true);
  });

  test('a dash away from every ray and marked point ends on the nearest half square', () => {
    const aim = aimDash(CONVEX, [parallelRay], [-6, -3], [-2.1, -4.6], REACH);

    expect(aim?.lock).toBeUndefined();
    expect(aim?.to).toEqual([-2, -4.5]);
  });
});
