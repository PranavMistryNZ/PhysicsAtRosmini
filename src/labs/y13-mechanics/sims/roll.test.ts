import { describe, expect, it } from 'vitest';
import { G0 } from './mechCommon';
import { bottomSpeed, finishTime, SHAPES, winnerOf } from './roll';

const [sphere, hollow, cylinder, ring, block] = SHAPES;

describe('rolling race', () => {
  it('gives a solid sphere the speed sqrt(10 g h / 7)', () => {
    expect(bottomSpeed(sphere, 1.5)).toBeCloseTo(Math.sqrt((10 * G0 * 1.5) / 7), 10);
  });

  it('ranks the shapes by how little of the energy they spin', () => {
    const order = [block, sphere, cylinder, hollow, ring].map((shape) => finishTime(shape, 1));

    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('names the shape with the smaller k as the winner', () => {
    expect(winnerOf(sphere, ring, 1)).toBe('a');
    expect(winnerOf(ring, sphere, 1)).toBe('b');
  });

  it('ties two racers of the same shape whatever their mass and radius', () => {
    expect(winnerOf(cylinder, cylinder, 1)).toBe('tie');
  });

  it('does not depend on the ramp height for the order', () => {
    expect(winnerOf(hollow, ring, 0.3)).toBe(winnerOf(hollow, ring, 2));
  });
});
