import { describe, expect, it } from 'vitest';
import { circlePoint, circleVelocity, dopplerAhead, dopplerBehind, dopplerWorking, heardFrequency, shiftOf, speedTowards } from './dopplerMaths';

const FREQUENCY = 500;
const WAVE_SPEED = 340;
const SOURCE_SPEED = 90;
const ORIGIN = { x: 0, y: 0 };

describe('observed frequency from a velocity vector', () => {
  it('gives f v / (v - vs) for a source heading straight at the observer', () => {
    const heard = heardFrequency(FREQUENCY, WAVE_SPEED, { x: SOURCE_SPEED, y: 0 }, ORIGIN, { x: 100, y: 0 });

    expect(heard).toBeCloseTo(dopplerAhead(FREQUENCY, WAVE_SPEED, SOURCE_SPEED));
  });

  it('gives f v / (v + vs) for a source heading straight away from the observer', () => {
    const heard = heardFrequency(FREQUENCY, WAVE_SPEED, { x: SOURCE_SPEED, y: 0 }, ORIGIN, { x: -100, y: 0 });

    expect(heard).toBeCloseTo(dopplerBehind(FREQUENCY, WAVE_SPEED, SOURCE_SPEED));
  });

  it('gives the true frequency when the motion is across the line of sight', () => {
    const heard = heardFrequency(FREQUENCY, WAVE_SPEED, { x: SOURCE_SPEED, y: 0 }, ORIGIN, { x: 0, y: 80 });

    expect(heard).toBeCloseTo(FREQUENCY);
  });

  it('counts only the component of the velocity along the line to the observer', () => {
    const towards = speedTowards({ x: 60, y: 80 }, ORIGIN, { x: 10, y: 0 });

    expect(towards).toBeCloseTo(60);
  });
});

describe('source on a circle', () => {
  it('is heard at the true frequency at every moment by an observer at the centre', () => {
    const angles = [0, 0.7, 1.9, 3.1, 4.4, 5.8];

    for (const angle of angles) {
      const source = circlePoint(ORIGIN, 50, angle);
      const heard = heardFrequency(FREQUENCY, WAVE_SPEED, circleVelocity(SOURCE_SPEED, angle), source, ORIGIN);

      expect(heard).toBeCloseTo(FREQUENCY);
    }
  });

  it('is heard higher and lower at different moments by an observer outside the circle', () => {
    const outside = { x: 200, y: 0 };
    const heard = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle) =>
      heardFrequency(FREQUENCY, WAVE_SPEED, circleVelocity(SOURCE_SPEED, angle), circlePoint(ORIGIN, 50, angle), outside),
    );

    expect(Math.max(...heard)).toBeGreaterThan(FREQUENCY);
    expect(Math.min(...heard)).toBeLessThan(FREQUENCY);
  });
});

const workingText = (towards: number) => dopplerWorking(FREQUENCY, WAVE_SPEED, SOURCE_SPEED, towards).map((step) => step.text).join(' ');

describe('exam working for observer A', () => {
  it('uses v minus vs for an approaching source', () => {
    const steps = dopplerWorking(FREQUENCY, WAVE_SPEED, SOURCE_SPEED, 90);

    expect(steps.map((step) => step.title)).toEqual(['Emitted wavelength', 'Source speed along the line of sight', 'Apparent wavelength', 'Observed frequency', 'Check with the formula', 'Sense check']);
    expect(steps[0]?.text).toContain('observer A');
    expect(workingText(90)).toContain('0.68');
    expect(workingText(90)).toContain('0.5');
    expect(workingText(90)).toContain('680');
    expect(workingText(90)).toContain('approaching');
  });

  it('uses v plus vs for a receding source', () => {
    expect(workingText(-90)).toContain('0.86');
    expect(workingText(-90)).toContain('395.3');
    expect(workingText(-90)).toContain('receding');
  });

  it('keeps the true frequency when the motion is across the line of sight', () => {
    expect(workingText(0.5)).toContain('v_s \\approx 0');
    expect(workingText(0.5)).toContain('500');
    expect(workingText(0.5)).not.toContain('approaching');
  });
});

describe('shift description', () => {
  it('calls motion across the line of sight unchanged and a stopped source unchanged', () => {
    expect(shiftOf(0.5, SOURCE_SPEED)).toBe('unchanged');
    expect(shiftOf(0, 0)).toBe('unchanged');
  });

  it('calls approach higher and recession lower', () => {
    expect(shiftOf(40, SOURCE_SPEED)).toBe('higher');
    expect(shiftOf(-40, SOURCE_SPEED)).toBe('lower');
  });
});
