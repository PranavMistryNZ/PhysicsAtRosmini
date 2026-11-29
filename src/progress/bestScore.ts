import type { Parse } from './usePersistentState';

/** A saved best quiz score. Anything that is not a number is ignored. */
export const parseBestScore: Parse<number> = (saved) => (typeof saved === 'number' ? saved : undefined);
