import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router';
import type { LabTopic } from '../../labs/LabDefinition';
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
    sx={(theme) => ({
      display: 'flex',
      flexDirection: 'column',
      gap: 1.1,
      [theme.breakpoints.down('md')]: { gridColumn: 1, gridRow: 1, gap: 0.75 },
    })}
  >
    {topics.map((topic) => {
      const isActive = topic.id === activeTopicId;

      return (
        <Box
          key={topic.id}
          component={RouterLink}
          to={`${labPath}/${topic.id}/${topic.views[0].id}`}
          aria-current={isActive ? 'page' : undefined}
          sx={(theme) => ({
            ...topicVars(theme, topic.color, '--item'),
            display: 'block',
            bgcolor: 'var(--item)',
            color: '#0b0b19',
            textAlign: 'right',
            textDecoration: 'none',
            whiteSpace: 'pre-line',
            overflowWrap: 'anywhere',
            fontWeight: 800,
            fontSize: 12,
            letterSpacing: '.04em',
            minHeight: 58,
            p: '12px 10px',
            borderRadius: '0 18px 18px 0',
            filter: isActive ? 'none' : 'saturate(.75) brightness(.9)',
            outline: isActive ? '3px solid' : 'none',
            outlineColor: 'text.primary',
            outlineOffset: -6,
            transition: 'transform .15s, filter .15s',
            '&:hover, &:focus-visible': { filter: 'none', transform: 'translateX(3px)' },
            [theme.breakpoints.down('md')]: { minHeight: 60, p: '8px 4px', fontSize: 10, borderRadius: '6px', textAlign: 'center' },
          })}
        >
          {topic.railLabel}
        </Box>
      );
    })}
    <Box aria-hidden="true" sx={(theme) => ({ bgcolor: 'var(--topic)', flex: 1, minHeight: 55, borderRadius: '0 0 0 55px', [theme.breakpoints.down('md')]: { display: 'none' } })} />
  </Box>
);
