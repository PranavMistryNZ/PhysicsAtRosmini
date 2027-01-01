import { labs, type LabId, type LabMeta } from '../../labs/catalog';
import { isStarted, type LabSummary } from '../../progress/summary';

export type Year = LabMeta['year'];

/** The year the student works in: that of the most recently used lab, else of any lab with saved data; undefined for a new student. */
export const studentYear = (summaries: Readonly<Partial<Record<LabId, LabSummary>>>, labsWithData: ReadonlySet<LabId>): Year | undefined => {
  const started = labs.flatMap((lab) => {
    const summary = summaries[lab.id];

    return isStarted(summary) ? [{ year: lab.year, usedAt: summary.t ?? 0 }] : [];
  });
  const latest = started.toSorted((a, b) => b.usedAt - a.usedAt)[0];

  return latest?.year ?? labs.find((lab) => labsWithData.has(lab.id))?.year;
};
