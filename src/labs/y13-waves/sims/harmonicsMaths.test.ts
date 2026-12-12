import { describe, expect, it } from 'vitest';
import { allowedHarmonics, envelopeAt, fundamentalsOf, harmonicNumber, harmonicsWorking, travellingWaves, wavelengthOf, type Resonator } from './harmonicsMaths';

const KINDS: readonly Resonator[] = ['string', 'open', 'closed'];

describe('allowed harmonics', () => {
  it('lists every harmonic for a string and an open pipe', () => {
    expect(allowedHarmonics('string')).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(allowedHarmonics('open')).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('lists only odd harmonics for a closed pipe', () => {
    expect(allowedHarmonics('closed')).toEqual([1, 3, 5, 7]);
  });

  it('maps closed pipe steps to the odd harmonics', () => {
    expect([1, 2, 3, 4].map((step) => harmonicNumber('closed', step))).toEqual([1, 3, 5, 7]);
  });
});

describe('wavelength from length and harmonic', () => {
  it('is 2L over n for a string and an open pipe, and 4L over n for a closed pipe', () => {
    expect(wavelengthOf('string', 1.2, 3)).toBeCloseTo(0.8);
    expect(wavelengthOf('open', 1.2, 4)).toBeCloseTo(0.6);
    expect(wavelengthOf('closed', 1.2, 3)).toBeCloseTo(1.6);
  });
});

describe('closed pipe against open pipe', () => {
  it('has a fundamental half that of an open pipe of the same length', () => {
    const { closed, open } = fundamentalsOf(0.85, 340);

    expect(closed).toBeCloseTo(100);
    expect(open).toBeCloseTo(200);
  });
});

describe('harmonics working', () => {
  const textOf = (steps: ReturnType<typeof harmonicsWorking>) => steps.map((step) => step.text).join(' ');

  it('sets out the steps for a closed pipe and explains why even harmonics fail', () => {
    const steps = harmonicsWorking('closed', 0.85, 340, 3);

    expect(steps.map((step) => step.title)).toEqual(['Boundary conditions', 'Length rule', 'Wavelength', 'Frequency', 'Fundamental', 'Sense check']);
    expect(textOf(steps)).toContain('N-A');
    expect(textOf(steps)).toContain('1.13');
    expect(textOf(steps)).toContain('300');
    expect(textOf(steps)).toContain('100');
    expect(textOf(steps)).toContain('Even $n$ cannot occur');
  });

  it('uses antinodes at both ends and L = n lambda over 2 for an open pipe', () => {
    const text = textOf(harmonicsWorking('open', 1.2, 340, 2));

    expect(text).toContain('A-A');
    expect(text).toContain('283');
    expect(text).not.toContain('cannot occur');
  });

  it('uses nodes at both ends for a string', () => {
    const text = textOf(harmonicsWorking('string', 1.2, 340, 3));

    expect(text).toContain('N-N');
    expect(text).toContain('0.8');
    expect(text).toContain('425');
  });
});

describe('incident and reflected waves', () => {
  it.each(KINDS)('add up to the standing wave for a %s', (kind) => {
    for (const harmonic of allowedHarmonics(kind)) {
      for (const u of [0, 0.13, 0.5, 0.77, 1]) {
        for (const phase of [0, 0.9, 2.4, 5]) {
          const { incident, reflected } = travellingWaves(kind, harmonic, u, phase);

          expect(incident + reflected).toBeCloseTo(envelopeAt(kind, harmonic, u) * Math.cos(phase));
        }
      }
    }
  });
});
