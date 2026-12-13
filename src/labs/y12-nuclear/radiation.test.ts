import { describe, expect, it } from 'vitest';
import { BADGE_WINDOWS, RADIATION_FACTS, badgeDarkness, correctedCount, detectorReading, expectedCountPerMinute, headAfter, makeTrack, readingLabel, recordReading, revealText, type RadiationType } from './radiation';

const steady = () => 0.5;

describe('radiation facts', () => {
  it('gives alpha and beta masses in kilograms', () => {
    expect([RADIATION_FACTS.a.massKg, RADIATION_FACTS.b.massKg]).toEqual([6.64e-27, 9.11e-31]);
  });

  it('makes the more ionising radiation lose its energy in a shorter range', () => {
    const types: RadiationType[] = ['a', 'b', 'g'];
    const ions = types.map((type) => RADIATION_FACTS[type].ionPairsPerCm);
    const ranges = types.map((type) => RADIATION_FACTS[type].rangeCm);

    expect([ions, ranges]).toEqual([[...ions].sort((x, y) => y - x), [...ranges].sort((x, y) => x - y)]);
  });
});

describe('ionisation tracks', () => {
  it('runs an alpha track straight for its range of about 5 cm', () => {
    const { path } = makeTrack('a', 0, 20, steady);

    expect([path.at(-1)?.x, path.at(-1)?.y]).toEqual([5, 0]);
  });

  it('leaves far more ions on alpha than on beta over the same distance', () => {
    expect(makeTrack('a', 0, 20, steady).ions.length).toBeGreaterThan(makeTrack('b', 0, 5, steady).ions.length * 3);
  });

  it('stops a beta track at the chamber wall', () => {
    expect(makeTrack('b', 0, 10, steady).path.at(-1)?.x).toBeGreaterThanOrEqual(10);
  });

  it('slows the head of an alpha track as it ionises, until it stops at its range with no energy left', () => {
    const [first, second] = [headAfter('a', 0.5).cm, headAfter('a', 1).cm - headAfter('a', 0.5).cm];

    expect(second).toBeLessThan(first);
    expect(headAfter('a', 10)).toEqual({ cm: RADIATION_FACTS.a.rangeCm, energyLeft: 0 });
  });

  it('marks each ion with how far along the track it was made', () => {
    const { ions } = makeTrack('a', 0, 20, steady);

    expect(ions.every(({ x, cm }) => Math.abs(x - cm) < 1e-9)).toBe(true);
  });
});

describe('smoke detector', () => {
  const clean = { type: 'a', halfLife: 'long', years: 0, smoke: 0 } as const;

  it('stays quiet in clean air and sounds when smoke cuts the current', () => {
    expect([detectorReading(clean).isAlarm, detectorReading({ ...clean, smoke: 0.8 }).isAlarm]).toEqual([false, true]);
  });

  it('stays quiet after ten years with a long half-life alpha source', () => {
    expect(detectorReading({ ...clean, years: 10 }).isAlarm).toBe(false);
  });

  it('gives a false alarm once a short half-life source has decayed', () => {
    expect(detectorReading({ ...clean, halfLife: 'short', years: 1 }).isAlarm).toBe(true);
  });

  it('reads too low to work with a beta source, which also escapes the case', () => {
    expect(detectorReading({ ...clean, type: 'b' })).toMatchObject({ isAlarm: true, isSafe: false });
  });
});

describe('film badge', () => {
  const darkness = (received: RadiationType[]) => BADGE_WINDOWS.map(([window]) => Math.round(badgeDarkness(received, window) * 10));

  it('darkens only the open window for alpha', () => {
    expect(darkness(['a'])).toEqual([7, 0, 0, 0]);
  });

  it('darkens open and plastic windows for beta, with almost nothing behind aluminium', () => {
    expect(darkness(['b'])).toEqual([7, 7, 0, 0]);
  });

  it('darkens every window for gamma, least behind lead', () => {
    expect(darkness(['g'])).toEqual([7, 7, 7, 3]);
  });

  it('makes alpha plus beta darker in the open window than in the plastic one', () => {
    expect(darkness(['a', 'b'])).toEqual([9, 7, 0, 0]);
  });
});

describe('radiation lab counts', () => {
  it('counts only background behind lead for a beta source', () => {
    expect(expectedCountPerMinute(['b'], 'pb', false)).toBe(30);
  });

  it('lets beta through paper but stops alpha completely', () => {
    expect([Math.round(expectedCountPerMinute(['b'], 'paper', false)), expectedCountPerMinute(['a'], 'paper', false)]).toEqual([657, 30]);
  });

  it('bends beta away from the counter in a magnetic field but not gamma', () => {
    expect([Math.round(expectedCountPerMinute(['b'], 'none', true)), expectedCountPerMinute(['g'], 'none', true)]).toEqual([49, 450]);
  });

  it('never reports a negative corrected count', () => {
    expect([correctedCount(12), correctedCount(680)]).toEqual([0, 650]);
  });
});

describe('radiation lab record', () => {
  it('replaces the earlier reading for the same absorber and field', () => {
    const first = recordReading([], { label: readingLabel('paper', false), count: 600 });
    const second = recordReading(first, { label: readingLabel('paper', false), count: 640 });

    expect(second).toEqual([{ label: 'Paper', count: 640 }]);
  });

  it('labels a reading taken with the field on', () => {
    expect(readingLabel('al', true)).toBe('Aluminium, 3 mm + field');
  });

  it('names every radiation of the mystery source when revealed', () => {
    expect(revealText(['a', 'g'])).toBe('The mystery source emits alpha and gamma. Did your readings show that?');
  });
});
