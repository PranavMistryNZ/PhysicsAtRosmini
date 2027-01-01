import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import { Link as RouterLink } from 'react-router';
import { labPath } from '../../labs/catalog';
import { formatDate } from '../../progress/report';
import { shortQuizName, type RevisePick } from '../../progress/reviseNext';
import { hubColor, yearColor } from '../hubColors';
import { Panel } from '../Panel';

const adviceLines = ({ weak, lowQuizzes, staleSince }: RevisePick): string[] => [
  ...weak,
  ...lowQuizzes.map(([name, best, outOf]) => `Retry the ${shortQuizName(name)} quiz (best ${best}/${outOf})`),
  ...(staleSince === undefined ? [] : [`Not opened since ${formatDate(staleSince)}`]),
];

/** What to revise next across every lab, from the student's own ratings, quiz bests and last visits. */
export const ReviseNextPanel = ({ picks }: { readonly picks: readonly RevisePick[] }) => (
  <Panel accent="primary" title="Revise next" noPrint>
    {picks.map((pick) => (
      <Box key={pick.lab.id}>
        <Link component={RouterLink} to={labPath(pick.lab)} sx={(theme) => ({ fontWeight: 700, textDecoration: 'none', color: hubColor(theme, yearColor(pick.lab.year)) })}>
          {pick.lab.title} →
        </Link>
        <Box component="ul" sx={{ m: 0, pl: 2.25, fontSize: 13.5 }}>
          {adviceLines(pick).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </Box>
      </Box>
    ))}
  </Panel>
);
