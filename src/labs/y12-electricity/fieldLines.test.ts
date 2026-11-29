import { describe, expect, test } from 'vitest';
import { fieldAt, traceFieldLine, type PointCharge } from './fieldLines';

const positive: PointCharge = { x: 100, y: 100, sign: 1 };
const negative: PointCharge = { x: 300, y: 100, sign: -1 };

describe('field lines', () => {
  test('field points away from a positive charge and is finite at its centre', () => {
    const [fieldX] = fieldAt([positive], 150, 100);

    expect(fieldX).toBeGreaterThan(0);
    expect(fieldAt([positive], 100, 100).every(Number.isFinite)).toBe(true);
  });

  test('a line from a positive charge ends at a nearby negative charge', () => {
    const points = traceFieldLine([positive, negative], positive, 0, 400, 200, 1);
    const [lastX, lastY] = points.at(-1) ?? [0, 0];

    expect(Math.hypot(lastX - negative.x, lastY - negative.y)).toBeLessThan(20);
  });
});
