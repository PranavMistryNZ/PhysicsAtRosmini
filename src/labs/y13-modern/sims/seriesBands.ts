export const SERIES_NAMES = ['Lyman', 'Balmer', 'Paschen'] as const;

export type SeriesName = (typeof SERIES_NAMES)[number];

/** Where each series label sits along the sketched spectrum, as a fraction from the low-frequency end. */
export type BandPlacements = Partial<Record<SeriesName, number>>;

export type BandResult = 'correct' | 'too low' | 'too high' | 'not placed';

/** The visible band on the sketch, as fractions from the low-frequency end. */
export const VISIBLE_BAND = { first: 0.42, last: 0.58 } as const;

/** Parts of the sketch from low to high frequency: below the visible band, the band, above it. */
const ZONE_BELOW = 0;
const ZONE_VISIBLE = 1;
const ZONE_ABOVE = 2;

/** Paschen is infrared, Balmer's lines are visible and Lyman is ultraviolet. */
const SERIES_ZONE: Record<SeriesName, number> = { Paschen: ZONE_BELOW, Balmer: ZONE_VISIBLE, Lyman: ZONE_ABOVE };

const zoneAt = (fraction: number) => {
  if (fraction < VISIBLE_BAND.first) return ZONE_BELOW;

  return fraction > VISIBLE_BAND.last ? ZONE_ABOVE : ZONE_VISIBLE;
};

export const checkBand = (series: SeriesName, fraction: number | undefined): BandResult => {
  if (fraction === undefined) return 'not placed';

  const offset = zoneAt(fraction) - SERIES_ZONE[series];
  if (offset === 0) return 'correct';

  return offset < 0 ? 'too low' : 'too high';
};
