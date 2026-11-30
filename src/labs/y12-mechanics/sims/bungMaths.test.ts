import { describe, expect, it } from 'vitest';
import { bungNote, bungPeriod, bungRow, judgeTiming } from './bungMaths';

describe('whirling bung equations', () => {
  it('finds F equal to Mg when the time is exact', () => {
    const row = bungRow(0.1, 0.6, 10 * bungPeriod(0.1, 0.6));

    expect(row.force).toBeCloseTo(0.1 * 9.8);
  });

  it('accepts a good time, rejects a wrong count and asks to stop the watch first', () => {
    const exact = 10 * bungPeriod(0.1, 0.6);

    expect(judgeTiming(0.1, 0.6, exact, false).row).not.toBeNull();
    expect(judgeTiming(0.1, 0.6, exact * 1.5, false).kind).toBe('bad');
    expect(judgeTiming(0.1, 0.6, exact, true).kind).toBe('info');
  });

  it('reports agreement once two readings are recorded', () => {
    const rows = [0.1, 0.15].map((mass) => bungRow(mass, 0.6, 10 * bungPeriod(mass, 0.6)));

    expect(bungNote([])).toContain('Record at least three');
    expect(bungNote(rows)).toContain('agree within 5%');
  });
});
