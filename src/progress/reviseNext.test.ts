import { describe, expect, it } from 'vitest';
import { labs, type LabId } from '../labs/catalog';
import { reviseNext, shortQuizName } from './reviseNext';
import type { LabSummary } from './summary';

const DAY_MS = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 2, 14, 12);

const summary = (id: LabId, fields: Partial<LabSummary> = {}): LabSummary => ({
  id,
  total: 3,
  conf: 1,
  get: 1,
  not: 1,
  weak: ['a statement'],
  quiz: [],
  quizN: 0,
  exams: [],
  ceo: null,
  spot: null,
  draw: 0,
  rr: 0,
  t: now,
  ...fields,
});
const pickedIds = (...summaries: LabSummary[]) => reviseNext(labs, Object.fromEntries(summaries.map((one) => [one.id, one])), now).map((pick) => pick.lab.id);

describe('reviseNext', () => {
  it('puts the lab with the most not-yet statements for its size first', () => {
    const mostlyConfident = summary('y13waves', { total: 10, conf: 8, get: 1, not: 1 });
    const mostlyNotYet = summary('y12mech', { total: 10, conf: 1, get: 1, not: 8 });

    expect(pickedIds(mostlyConfident, mostlyNotYet)).toEqual(['y12mech', 'y13waves']);
  });

  it('lists only quizzes whose best is under sixty percent', () => {
    const quiz = [['Mixed quick check', 5, 10], ['Doppler quick check', 6, 10]] as const;

    const [pick] = reviseNext(labs, { y13waves: summary('y13waves', { quiz }) }, now);

    expect(pick?.lowQuizzes).toEqual([['Mixed quick check', 5, 10]]);
  });

  it('mentions the last visit only once a lab has gone unopened for over two weeks', () => {
    const recent = summary('y13waves', { t: now - 13 * DAY_MS });
    const old = summary('y12mech', { t: now - 15 * DAY_MS });

    const picks = reviseNext(labs, { y13waves: recent, y12mech: old }, now);

    expect(picks.map((pick) => [pick.lab.id, pick.staleSince])).toEqual([
      ['y12mech', old.t],
      ['y13waves', undefined],
    ]);
  });

  it('leaves out labs not started and labs with nothing to revise', () => {
    const notStarted = summary('y13waves', { conf: 0, get: 0, not: 0, weak: [] });
    const allConfident = summary('y12mech', { conf: 3, get: 0, not: 0, weak: [] });

    expect(pickedIds(notStarted, allConfident)).toEqual([]);
  });

  it('shows at most three labs', () => {
    const ids: LabId[] = ['y13waves', 'y13mech', 'y13modern', 'y12mech'];

    expect(pickedIds(...ids.map((id) => summary(id)))).toHaveLength(3);
  });

  it('only looks at the labs it is given, so the home page can keep to one year', () => {
    const year12 = labs.filter((lab) => lab.year === 12);

    const picks = reviseNext(year12, { y13waves: summary('y13waves'), y12mech: summary('y12mech') }, now);

    expect(picks.map((pick) => pick.lab.id)).toEqual(['y12mech']);
  });
});

describe('shortQuizName', () => {
  it('drops the quick check every lab adds to its quiz names', () => {
    expect(shortQuizName('Doppler quick check')).toBe('Doppler');
  });
});
