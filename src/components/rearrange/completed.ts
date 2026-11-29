import { isRecord } from '../../progress/guards';
import type { Parse } from '../../progress/usePersistentState';

/** Formula id to true, as the old site saved it. Ids that are not in today's list are kept. */
export type Completed = Readonly<Record<string, true>>;

export const NO_COMPLETED: Completed = {};

/** Keeps each entry that is true and ignores the rest, so one bad value never costs the student the others. */
export const parseCompleted: Parse<Completed> = (saved) => {
  if (!isRecord(saved)) return undefined;

  const completed: Record<string, true> = {};
  for (const [id, isDone] of Object.entries(saved)) {
    if (isDone === true) completed[id] = true;
  }

  return completed;
};
