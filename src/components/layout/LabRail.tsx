import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router';
import type { LabTopic } from '../../labs/LabDefinition';
import { RAIL_GAP, railCodeSx, railEndSx, railLinkSx, railTopSx } from './railStyles';
import { topicVars } from './topicVars';

export type LabRailProps = {
  readonly labPath: string;
  readonly label: string;
  readonly topics: readonly LabTopic[];
  readonly activeTopicId: string;
};

/** The topic links down the left side. Each topic opens its first view. */
export const LabRail = ({ labPath, label, topics, activeTopicId }: LabRailProps) => (
  <Box
    component="nav"
    aria-label={label}
    sx={[
      railTopSx,
      (theme) => ({
        display: 'flex',
        flexDirection: 'column',
        gap: RAIL_GAP,
        gridColumn: 1,
        gridRow: '1 / span 2',
        [theme.breakpoints.down('md')]: { gridRow: 2, gap: 0.75 },
      }),
    ]}
  >
    {topics.map((topic, topicNumber) => {
      const isActive = topic.id === activeTopicId;

      return (
        <Box
          key={topic.id}
          component={RouterLink}
          to={`${labPath}/${topic.id}/${topic.views[0].id}`}
          aria-current={isActive ? 'page' : undefined}
          sx={[
            railLinkSx(isActive),
            (theme) => ({
              ...topicVars(theme, topic.color, '--item'),
              bgcolor: 'var(--item)',
              color: 'var(--item-contrast)',
              overflowWrap: 'anywhere',
              [theme.breakpoints.down('md')]: { minHeight: 60, p: '8px 4px', fontSize: 10, borderRadius: '6px', alignItems: 'center', justifyContent: 'center', textAlign: 'center' },
            }),
          ]}
        >
          <Box component="span" sx={railCodeSx}>
            {topicNumber}
          </Box>{' '}
          <span>{topic.railLabel}</span>
        </Box>
      );
    })}
    <Box aria-hidden="true" sx={[railEndSx, { bgcolor: 'var(--topic)' }]} />
  </Box>
);
