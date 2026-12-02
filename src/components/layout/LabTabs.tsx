import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router';
import type { LabTopic } from '../../labs/LabDefinition';
import { viewNumber } from '../../labs/viewNumber';
import { RAIL_GAP, tabTextSx } from './railStyles';

export type LabTabsProps = {
  readonly topicPath: string;
  readonly label: string;
  readonly topics: readonly LabTopic[];
  readonly topic: LabTopic;
  readonly activeViewId: string;
};

/** The views of the open topic. Each is a link, so a new tab, copy link and Back all work. */
export const LabTabs = ({ topicPath, label, topics, topic, activeViewId }: LabTabsProps) => (
  <Box
    component="nav"
    aria-label={label}
    sx={(theme) => ({
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: RAIL_GAP,
      mb: 1.9,
      [theme.breakpoints.down('md')]: { gridColumn: 2, gridRow: 2, alignSelf: 'start', display: 'flex', flexDirection: 'column', gap: 0.75, mb: 0 },
    })}
  >
    {topic.views.map((view) => {
      const isActive = view.id === activeViewId;

      return (
        <Box
          key={view.id}
          component={RouterLink}
          to={`${topicPath}/${view.id}`}
          aria-current={isActive ? 'page' : undefined}
          sx={(theme) => ({
            ...tabTextSx,
            p: '13px 18px',
            textAlign: 'center',
            textDecoration: 'none',
            fontVariantNumeric: 'lining-nums tabular-nums',
            borderRadius: '20px 20px 0 0',
            bgcolor: isActive ? 'var(--topic)' : 'surface.tab',
            color: isActive ? 'var(--topic-contrast)' : 'surface.tabText',
            transition: 'transform .15s, filter .15s',
            '&:hover, &:focus-visible': isActive ? {} : { transform: 'translateY(-3px)', filter: 'brightness(1.18)' },
            [theme.breakpoints.down('md')]: { fontSize: 11, p: '10px 12px', textAlign: 'left', borderRadius: '6px' },
          })}
        >
          {`${viewNumber(topics, topic, view)} ${view.title}`}
        </Box>
      );
    })}
  </Box>
);
