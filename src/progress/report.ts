import { labs, levelOf, yearName, type LabMeta } from '../labs/catalog';
import { isStarted, type LabSummary } from './summary';

type Summaries = Readonly<Partial<Record<LabMeta['id'], LabSummary>>>;

const LOCALE = 'en-NZ';

export const formatDate = (time: number | undefined) =>
  time ? new Date(time).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' }) : '';

const labLines = (lab: LabMeta, summary: LabSummary): string[] => {
  const unrated = Math.max(0, summary.total - summary.conf - summary.get - summary.not);
  const lastUsed = summary.t ? ` · last used ${formatDate(summary.t)}` : '';
  const lines = [
    `${lab.title} (${lab.standard})${lastUsed}`,
    `  Self-ratings: ${summary.conf} of ${summary.total} confident · ${summary.get} getting there · ${summary.not} not yet · ${unrated} not rated`,
  ];

  if (summary.weak.length) lines.push('  Weakest:', ...summary.weak.map((weak) => `   - ${weak}`));

  if (summary.quiz.length) {
    lines.push(`  Quiz best scores: ${summary.quiz.map(([name, best, outOf]) => `${name} ${best}/${outOf}`).join(' · ')}`);
  }

  const practice: string[] = [];
  if (summary.ceo) practice.push(`CEO answers built ${summary.ceo[0]}`);
  if (summary.spot != null) practice.push(`spot the mistake ${summary.spot} found first time`);
  if (summary.draw) practice.push(`standing-wave diagrams ${summary.draw}`);
  if (summary.rr) practice.push(`formulae rearranged ${summary.rr}`);
  if (practice.length) lines.push(`  Answer practice: ${practice.join(' · ')}`);

  if (summary.exams.length) {
    const sets = summary.exams.map((exam) => `${exam.d}${exam.timed ? ' timed' : ''}: ${exam.q.map((question, index) => `${question} = ${exam.g[index]}`).join(', ')}`);
    lines.push(`  Exam sets (self-marked): ${sets.join(' | ')}`);
  }

  return [...lines, ''];
};

/** The plain-text progress report a student sends to a teacher. */
export const report = (name: string, summaries: Summaries, code?: string): string => {
  const today = new Date().toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });
  const lines = ['Physics@Rosmini · revision progress', `Student: ${name || '(no name given)'}`, `Date: ${today}`, ''];
  const notStarted: string[] = [];

  for (const year of [13, 12, 'schol'] as const) {
    const yearLabs = labs.filter((lab) => lab.year === year);
    const done = yearLabs.filter((lab) => isStarted(summaries[lab.id]));
    // Scholarship is optional, so it is never listed as not started.
    if (year !== 'schol') yearLabs.filter((lab) => !isStarted(summaries[lab.id])).forEach((lab) => notStarted.push(`${yearName(year)} ${lab.title}`));
    if (!done.length) continue;

    lines.push(`${yearName(year)} · ${levelOf(year)}`.toUpperCase());
    for (const lab of done) {
      const summary = summaries[lab.id];
      if (summary) lines.push(...labLines(lab, summary));
    }
  }

  if (notStarted.length) lines.push(`Not started yet: ${notStarted.join(', ')}`, '');

  lines.push('These results are self-rated and self-marked by the student on the Physics@Rosmini website.');
  if (code) lines.push('', 'Progress code (paste it into the teacher page to see these results in the class table):', code);

  return lines.join('\n');
};
