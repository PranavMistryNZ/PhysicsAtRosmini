import { describe, expect, it } from 'vitest';
import { LINEAR_DENSITY, OPEN_LENGTH, STRING_REFERENCE, fundamental, lengthForFrequency, tensionForFrequency, tuningAdvice, tuningWorking, waveSpeed } from './stringTunerMaths';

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

  it('sets out the working for a sharp string', () => {
    const steps = tuningWorking(95, 0);
    const text = steps.map((step) => step.text).join(' ');

    expect(steps.map((step) => step.title)).toEqual(['Speed of waves on the string', 'Vibrating length', 'Fundamental frequency', 'Beat frequency', 'Which side of the reference', 'Tension for no beats']);
    expect(text).toContain('436');
    expect(text).toContain('335.3');
    expect(text).toContain('sharp');
    expect(text).toContain('92');
  });

  it('sets out the working for a flat string', () => {
    const text = tuningWorking(80, 0).map((step) => step.text).join(' ');

    expect(text).toContain('307.7');
    expect(text).toContain('flat');
  });

  it('says the string is in tune when there are no beats', () => {
    const tension = tensionForFrequency(STRING_REFERENCE, OPEN_LENGTH, LINEAR_DENSITY);
    const steps = tuningWorking(tension, 0);

    expect(steps[5]?.text).toContain('in tune');
  });

  it('says which way the string is out of tune', () => {
    expect(tuningAdvice(333, 330)).toBe('sharp');
    expect(tuningAdvice(327, 330)).toBe('flat');
    expect(tuningAdvice(330.01, 330)).toBe('in tune');
  });
});
