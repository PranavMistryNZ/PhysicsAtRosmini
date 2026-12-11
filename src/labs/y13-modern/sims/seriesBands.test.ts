import { describe, expect, it } from 'vitest';
import { checkBand, VISIBLE_BAND, type BandResult, type SeriesName } from './seriesBands';

const BELOW = VISIBLE_BAND.first - 0.1;
const INSIDE = (VISIBLE_BAND.first + VISIBLE_BAND.last) / 2;
const ABOVE = VISIBLE_BAND.last + 0.1;

describe('checkBand', () => {
  it.for<[SeriesName, number, BandResult]>([
    ['Paschen', BELOW, 'correct'],
    ['Paschen', INSIDE, 'too high'],
    ['Balmer', BELOW, 'too low'],
    ['Balmer', INSIDE, 'correct'],
    ['Balmer', ABOVE, 'too high'],
    ['Lyman', INSIDE, 'too low'],
    ['Lyman', ABOVE, 'correct'],
  ])('puts infrared Paschen below, visible Balmer inside and ultraviolet Lyman above the visible band: %s at %d is %s', ([series, fraction, result]) => {
    expect(checkBand(series, fraction)).toBe(result);
  });

  it('reports a label left in the tray as not placed', () => {
    expect(checkBand('Lyman', undefined)).toBe('not placed');
  });
});
