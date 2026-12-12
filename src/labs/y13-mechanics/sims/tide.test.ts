import { describe, expect, it } from 'vitest';
import { HARBOURS, angleForRise, heightAboveLow, isAngleRight, tideAmplitude, timeForAngle } from './tide';

const harbour = HARBOURS[0];

describe('tide', () => {
  it('has the still water level an amplitude above low tide', () => {
    expect(tideAmplitude(harbour)).toBeCloseTo(1.4, 6);
    expect(heightAboveLow(harbour, Math.PI / 2)).toBeCloseTo(1.4, 6);
  });

  it('round-trips a rise through the angle', () => {
    expect(heightAboveLow(harbour, angleForRise(harbour, 0.7))).toBeCloseTo(0.7, 6);
  });

  it('reaches high tide after half a period', () => {
    expect(timeForAngle(harbour, angleForRise(harbour, 2 * tideAmplitude(harbour)))).toBeCloseTo(harbour.period / 2, 6);
  });

  it('accepts a close angle and rejects a distant one', () => {
    const question = { harbour, rise: 0.7 };
    const right = angleForRise(harbour, 0.7);

    expect(isAngleRight(question, right + 0.05)).toBe(true);
    expect(isAngleRight(question, right + 0.5)).toBe(false);
  });
});
