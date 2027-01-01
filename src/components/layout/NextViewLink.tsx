import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router';
import type { LabTopic, LabView } from '../../labs/LabDefinition';
import { nextView, viewNumber } from '../../labs/viewNumber';
import { tabTextSx } from './railStyles';

export type NextViewLinkProps = {
  readonly labPath: string;
  readonly topics: readonly LabTopic[];
  readonly topic: LabTopic;
  readonly view: LabView;
};

/** Leads the student on to the next tab, so the lab reads in order without hunting for it. */
export const NextViewLink = ({ labPath, topics, topic, view }: NextViewLinkProps) => {
  const next = nextView(topics, topic, view);
  if (!next) return null;

  const label = `Next: ${viewNumber(topics, next.topic, next.view)} ${next.view.title} →`;

  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
      <Box
        component={RouterLink}
        to={`${labPath}/${next.topic.id}/${next.view.id}`}
        sx={{
          ...tabTextSx,
          p: '10px 16px',
          borderRadius: '20px',
          textDecoration: 'none',
          bgcolor: 'var(--topic)',
          color: 'var(--topic-contrast)',
          transition: 'filter .15s',
          '&:hover, &:focus-visible': { filter: 'brightness(1.12)' },
        }}
      >
        {label}
      </Box>
    </Box>
  );
};
