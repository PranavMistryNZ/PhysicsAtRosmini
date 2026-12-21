import Box from '@mui/material/Box';
import type { LabId, LabMeta } from '../../labs/catalog';
import { isStarted, type LabSummary } from '../../progress/summary';

export type ProgressFactsProps = {
  readonly summaries: Readonly<Partial<Record<LabId, LabSummary>>>;
  /** The labs to count: those of the year on show. */
  readonly labs: readonly LabMeta[];
};

/** The three numbers at the top of My progress, counted over the labs the student has started. */
export const ProgressFacts = ({ summaries, labs }: ProgressFactsProps) => {
  const started = labs.flatMap((lab) => {
    const summary = summaries[lab.id];

    return isStarted(summary) ? [summary] : [];
  });
  const confident = started.reduce((sum, { conf }) => sum + conf, 0);
  const statements = started.reduce((sum, { total }) => sum + total, 0);
  const examSets = started.reduce((sum, { exams }) => sum + exams.length, 0);

  const facts = [
    ['Topics started', `${started.length} of ${labs.length}`],
    ['Statements confident', statements ? `${confident} of ${statements}` : 'none rated'],
    ['Exam sets marked', String(examSets)],
  ];

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 1.25 }}>
      {facts.map(([label, value]) => (
        <Box key={label} sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 1.5, p: '10px 12px' }}>
          <Box component="span" sx={{ display: 'block', fontSize: 11.5, letterSpacing: '.12em', textTransform: 'uppercase', color: 'text.secondary' }}>
            {label}
          </Box>
          <Box component="b" sx={{ fontSize: 22 }}>
            {value}
          </Box>
        </Box>
      ))}
    </Box>
  );
};
