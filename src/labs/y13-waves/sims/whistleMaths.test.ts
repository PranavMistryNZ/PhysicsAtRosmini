import { describe, expect, it } from 'vitest';
import { SOUND_SPEED } from './dopplerGraphMaths';
import { heardAt, heardCurve, heardLimits, heardRange, whistleSpeed, type WhistleSettings } from './whistleMaths';

const settings: WhistleSettings = { radius: 1, turnsPerSecond: 2, frequency: 1000, distance: 5 };

describe('whistle on a string', () => {
  it('keeps the heard frequency between the straight-towards and straight-away values', () => {
    const { high, low } = heardLimits(settings);

    for (const [, heard] of heardCurve(settings, 0, 1, 200)) {
      expect(heard).toBeLessThanOrEqual(high);
      expect(heard).toBeGreaterThanOrEqual(low);
    }
  });

  it('hears the emitted frequency when the whistle moves across the line of sight', () => {
    expect(heardAt(settings, 0)).toBeCloseTo(settings.frequency, 6);
  });

  it('reaches nearly f c / (c - v) when the observer is far away', () => {
    const far = { ...settings, distance: 20 };
    const expected = (far.frequency * SOUND_SPEED) / (SOUND_SPEED - whistleSpeed(far));

    expect(heardRange(far).max / expected).toBeGreaterThan(0.99);
  });
});
