import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import { Link as RouterLink } from 'react-router';
import type { LabMeta } from '../../labs/catalog';
import { formatDate } from '../../progress/report';
import { isStarted, type LabSummary } from '../../progress/summary';
import { labPath } from '../../labs/catalog';
import { LabCardFrame } from '../LabCardFrame';
import { RatingBar } from '../RatingBar';

const QUICK_CHECK_SUFFIX = / quick check$/;

const smallSx = { fontSize: 12.5, color: 'text.secondary' };

const Revise = ({ weak }: { readonly weak: readonly string[] }) => (
  <>
    <Box sx={{ fontSize: 11.5, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--c)', fontWeight: 700, mt: 0.25 }}>Revise next</Box>
    <Box component="ul" sx={{ m: 0, pl: 2.25, fontSize: 13 }}>
      {weak.map((topic) => (
        <li key={topic}>{topic}</li>
      ))}
    </Box>
  </>
);

const practiceLines = (summary: LabSummary): string[] => {
  const lines: string[] = [];
  const lastExam = summary.exams.at(-1);

  if (summary.quiz.length) lines.push(`Quiz bests: ${summary.quiz.map(([name, best, outOf]) => `${name.replace(QUICK_CHECK_SUFFIX, '')} ${best}/${outOf}`).join(' · ')}`);
  if (lastExam) lines.push(`Last exam set (${lastExam.d}): ${lastExam.g.join(', ')}`);
  if (summary.ceo) lines.push(`CEO answers built: ${summary.ceo[0]}`);

  return lines;
};

const OpenLab = ({ lab }: { readonly lab: LabMeta }) =>
  lab.load ? (
    <Link component={RouterLink} to={labPath(lab)} sx={{ ml: 'auto', fontSize: 13, fontWeight: 700, color: 'var(--c)', textDecoration: 'none' }}>
      Open lab →
    </Link>
  ) : (
    <Box component="span" sx={{ ml: 'auto', fontSize: 13, color: 'text.secondary' }}>
      Coming soon
    </Box>
  );

export type LabProgressCardProps = {
  readonly lab: LabMeta;
  readonly summary: LabSummary | undefined;
  /** Whether the lab has saved data even though it has published no summary. */
  readonly hasSavedData: boolean;
};

/** One lab on My progress: how far the student is, or why there is nothing to show yet. */
export const LabProgressCard = ({ lab, summary, hasSavedData }: LabProgressCardProps) => {
  const started = isStarted(summary) ? summary : undefined;

  return (
    <LabCardFrame lab={lab} isFaded={!started}>
      <Box component="span" sx={{ fontSize: 12, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--c)', fontWeight: 700 }}>
        {lab.standard} · Year {lab.year}
      </Box>
      <Box component="h3" sx={{ m: 0, fontSize: 19, lineHeight: 1.2, fontWeight: 400 }}>
        {lab.title}
      </Box>
      {started ? (
        <>
          <RatingBar summary={started} />
          <Box sx={smallSx}>
            {started.conf} of {started.total} confident · {started.get} getting there · {started.not} not yet
          </Box>
          {started.weak.length > 0 && <Revise weak={started.weak} />}
          {practiceLines(started).map((line) => (
            <Box key={line} sx={smallSx}>
              {line}
            </Box>
          ))}
        </>
      ) : (
        <Box component="p" sx={{ m: 0, fontSize: 13.5, color: 'text.secondary' }}>
          {hasSavedData ? 'You have progress saved for this topic. Open the lab once and its summary will appear here.' : 'Not started yet.'}
        </Box>
      )}
      <Box sx={{ mt: 'auto', display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
        {started?.t && <Chip size="small" variant="outlined" label={`last used ${formatDate(started.t)}`} />}
        <OpenLab lab={lab} />
      </Box>
    </LabCardFrame>
  );
};
