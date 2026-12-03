import { describe, expect, it } from 'vitest';
import { phaseCaption, radiansText, sweepPhase, sweepSecondsAt } from './phaseSweepMaths';

describe('sweepPhase', () => {
  it.for<[number, number]>([
    [0, 0],
    [1.4, 0],
    [3.5, 90],
    [4.9, 90],
    [10.5, 270],
  ])('holds at each quarter cycle before moving on (%s s)', ([seconds, phase]) => {
    expect(sweepPhase(seconds)).toBe(phase);
  });

  it('slides between stops', () => {
    expect(sweepPhase(2.5)).toBe(45);
  });

  it('starts again after a full cycle', () => {
    expect(sweepPhase(14)).toBe(0);
  });
});

describe('sweepSecondsAt', () => {
  it.for([0, 45, 90, 135, 180, 300])('resumes the sweep from the phase the slider left it at (%s deg)', (phase) => {
    expect(sweepPhase(sweepSecondsAt(phase))).toBeCloseTo(phase);
  });
});

describe('phaseCaption', () => {
  it('explains quarter cycles, with 360 degrees back in phase', () => {
    expect(phaseCaption(180)).toMatch(/out of phase/);
    expect(phaseCaption(360)).toBe(phaseCaption(0));
  });

  it('has no caption between quarter cycles', () => {
    expect(phaseCaption(45)).toBeUndefined();
  });
});

describe('radiansText', () => {
  it('writes zero without a stray pi', () => {
    expect(radiansText(0)).toBe('0 rad');
  });

  it('writes other phases as a multiple of pi', () => {
    expect(radiansText(90)).toBe('0.5π rad');
  });
});
