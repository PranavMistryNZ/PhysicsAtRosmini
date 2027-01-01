import { describe, expect, test } from 'vitest';
import { soundWorking } from './soundMaths';

describe('sound interference working', () => {
  test('on the centre line the in-phase speakers give a zero path difference and loud sound', () => {
    const steps = soundWorking(340, 2, 0, 3.5, false);

    expect(steps.map((step) => step.title)).toEqual(['Wavelength', 'Distances to the listener', 'Path difference', 'In wavelengths', 'Loud or quiet', 'Sense check']);
    expect(steps[1]?.text).toContain('3.64');
    expect(steps[3]?.text).toContain('= 0$');
    expect(steps[4]?.text).toContain('**loud**');
  });

  test('antiphase swaps loud and quiet for the same position', () => {
    const steps = soundWorking(340, 2, 0, 3.5, true);

    expect(steps[4]?.text).toContain('antiphase');
    expect(steps[4]?.text).toContain('the result is **quiet**');
  });

  test('a half-wavelength path difference is quiet when in phase', () => {
    const steps = soundWorking(340, 1, 0.25, 0.0001, false);

    expect(steps[3]?.text).toContain('0.5');
    expect(steps[4]?.text).toContain('the result is **quiet**');
  });
});
