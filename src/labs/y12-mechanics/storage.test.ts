import { beforeEach, describe, expect, it } from 'vitest';
import { readValue, writeValue } from '../../progress/storage';
import { ORDER_KEY, RATINGS_KEY, migrateRatings, snapshot } from './storage';

beforeEach(() => localStorage.clear());

describe('moving ratings to the new topic order', () => {
  it('moves each old launch rating to its new id and keeps the other ratings', () => {
    writeValue(RATINGS_KEY, { 'launch.0': 2, 'launch.1': 1, 'launch.3': 0, 'launch.6': 2, 'launch.8': 1, 'thrust.2': 2 });

    migrateRatings();

    expect(readValue(RATINGS_KEY)).toEqual({ 'vec.0': 2, 'launch.0': 1, 'proj.0': 0, 'launch.2': 2, 'launch.3': 1, 'thrust.2': 2 });
    expect(readValue(ORDER_KEY)).toBe(true);
  });

  it('does not move the ratings a second time', () => {
    writeValue(RATINGS_KEY, { 'launch.1': 2 });

    migrateRatings();
    migrateRatings();

    expect(readValue(RATINGS_KEY)).toEqual({ 'launch.0': 2 });
  });

  it('leaves ratings alone once order-2026 is set', () => {
    writeValue(ORDER_KEY, true);
    writeValue(RATINGS_KEY, { 'launch.1': 2 });

    migrateRatings();

    expect(readValue(RATINGS_KEY)).toEqual({ 'launch.1': 2 });
  });

  it('is done before the snapshot counts the ratings', () => {
    writeValue(RATINGS_KEY, { 'launch.7': 2 });

    expect(snapshot()).toMatchObject({ conf: 1, total: 30 });
    expect(readValue(RATINGS_KEY)).toEqual({ 'vec.1': 2 });
  });
});

describe('the snapshot', () => {
  it('has the old fields when nothing is saved', () => {
    expect(snapshot()).toMatchObject({ conf: 0, get: 0, not: 0, total: 30, hist: [], ceoDone: 0, ceoSum: 0, spot: null, rr: 0 });
  });

  it('lists the quizzes in the old order', () => {
    expect(snapshot().quiz?.map(([title]) => title)).toEqual([
      'Mixed challenge',
      'Motion quick check',
      'Vectors & relative motion quick check',
      'Forces, torque & springs quick check',
      'Momentum & impulse quick check',
      'Projectile motion quick check',
      'Circular motion quick check',
      'Work, energy & power quick check',
    ]);
  });
});
