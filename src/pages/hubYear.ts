import { useSearchParams } from 'react-router';
import type { YearId } from '../labs/catalog';
import { StorageError, writeRawStrict } from '../progress/storage';
import { usePersistentState } from '../progress/usePersistentState';

export type HubYear = 'all' | '12' | '13' | 'schol';

const YEAR_KEY = 'hub-year';
const isHubYear = (text: string): text is HubYear => ['all', '12', '13', 'schol'].includes(text);

const YEAR_IDS = { 12: 12, 13: 13, schol: 'schol' } as const satisfies Record<Exclude<HubYear, 'all'>, YearId>;

/** The catalog's year for a rail choice that names one. */
export const yearIdOf = (year: Exclude<HubYear, 'all'>): YearId => YEAR_IDS[year];

/** The old site saved the plain text 12, 13 or all, so a saved year may read back as a number. */
const parseYear = (saved: unknown): HubYear | undefined => {
  const text = String(saved);

  return isHubYear(text) ? text : undefined;
};

/** Saved as plain text, the way the old site did. */
export const saveYear = (year: HubYear) => {
  try {
    writeRawStrict(YEAR_KEY, year);
  } catch (error) {
    // The year is still in the address, so a refused preference is not worth an error page.
    if (!(error instanceof StorageError)) throw error;
  }
};

/** The year in the address, else the year saved last time, else all. */
export const useHubYear = (): HubYear => {
  const [params] = useSearchParams();
  const [saved] = usePersistentState<HubYear>(YEAR_KEY, parseYear, 'all');

  return parseYear(params.get('year')) ?? saved;
};
