import { describe, expect, it } from 'vitest';
import type { Point } from '../../simulation/drawing';
import { terminalsAround, voltageArrowEnds } from './meterDrawing';

describe('voltage arrow', () => {
  it('puts the head at the higher-potential terminal, shifted to the chosen side', () => {
    const low: Point = [100, 50];
    const high: Point = [40, 50];

    expect(voltageArrowEnds(low, high, [0, -1], 44)).toEqual({ tail: [100, 6], tip: [40, 6] });
  });
});

describe('terminalsAround', () => {
  it('joins the same distance beyond each end of the part', () => {
    const [startJoin, endJoin] = terminalsAround(100, 160);

    expect(startJoin).toBeLessThan(100);
    expect(100 - startJoin).toBe(endJoin - 160);
  });
});
