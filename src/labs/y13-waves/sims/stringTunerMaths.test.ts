import { describe, expect, it } from 'vitest';
import { fundamental, lengthForFrequency, tensionForFrequency, tuningAdvice, waveSpeed } from './stringTunerMaths';

describe('string tuner maths', () => {
  it('finds the wave speed from tension and linear density', () => {
    expect(waveSpeed(100, 0.0004)).toBeCloseTo(500, 6);
  });

  it('finds the fundamental from wave speed and vibrating length', () => {
    expect(fundamental(440, 0.5)).toBeCloseTo(440, 6);
  });

  it('shortening the string raises the fundamental', () => {
    expect(fundamental(400, 0.5)).toBeGreaterThan(fundamental(400, 0.6));
  });

  it('finds the length that gives a target frequency', () => {
    expect(fundamental(400, lengthForFrequency(400, 330))).toBeCloseTo(330, 6);
  });

  it('finds the tension that gives a target frequency', () => {
    const tension = tensionForFrequency(330, 0.65, 0.0005);

    expect(fundamental(waveSpeed(tension, 0.0005), 0.65)).toBeCloseTo(330, 6);
  });

  it('says which way the string is out of tune', () => {
    expect(tuningAdvice(333, 330)).toBe('sharp');
    expect(tuningAdvice(327, 330)).toBe('flat');
    expect(tuningAdvice(330.01, 330)).toBe('in tune');
  });
});
