import Box from '@mui/material/Box';
import type { Theme } from '@mui/material/styles';
import { useId } from 'react';
import { Link as RouterLink } from 'react-router';
import type { LabTopic, LabView } from '../../labs/LabDefinition';
import { viewNumber } from '../../labs/viewNumber';
import { RAIL_GAP, SEARCH_BUTTON_SPACE_PX, shortScreen, tabTextSx } from './railStyles';

/** Course map views for revision near the exam, shown apart so a new student starts with the lessons. */
const EXAM_VIEW_IDS: ReadonlySet<string> = new Set(['skills', 'challenge', 'explain', 'exam']);

const tabGridSx = (theme: Theme) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
  gap: RAIL_GAP,
  [shortScreen(theme)]: { display: 'flex', flexWrap: 'wrap', gap: 0.5 },
  [theme.breakpoints.down('md')]: { display: 'flex', flexDirection: 'column', gap: 0.75 },
});

export type LabTabsProps = {
  readonly topicPath: string;
  readonly label: string;
  readonly topics: readonly LabTopic[];
  readonly topic: LabTopic;
  readonly activeViewId: string;
};

/** The views of the open topic. Each is a link, so a new tab, copy link and Back all work. */
export const LabTabs = ({ topicPath, label, topics, topic, activeViewId }: LabTabsProps) => {
  const examLabelId = useId();

  // The groups only move tabs on screen: each keeps its number from the tab order, which saved links and lesson text use.
  const isCourseMap = topic === topics[0];
  const examViews = isCourseMap ? topic.views.filter((view) => EXAM_VIEW_IDS.has(view.id)) : [];
  const lessonViews = topic.views.filter((view) => !examViews.includes(view));

  const tab = (view: LabView) => {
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
          [shortScreen(theme)]: { flex: '1 1 auto', p: '5px 10px', fontSize: 12, whiteSpace: 'nowrap', borderRadius: '14px 14px 0 0' },
          [theme.breakpoints.down('md')]: { fontSize: 11, p: '10px 12px', textAlign: 'left', borderRadius: '6px' },
        })}
      >
        {`${viewNumber(topics, topic, view)} ${view.title}`}
      </Box>
    );
  };

  return (
    <Box
      component="nav"
      aria-label={label}
      sx={(theme) => ({ mb: 1.9, [shortScreen(theme)]: { mb: 0.75, pr: `${SEARCH_BUTTON_SPACE_PX}px` }, [theme.breakpoints.down('md')]: { gridColumn: 2, gridRow: 2, alignSelf: 'start', mb: 0, pr: 0 } })}
    >
      <Box sx={tabGridSx}>{lessonViews.map(tab)}</Box>
      {examViews.length > 0 && (
        <Box
          role="group"
          aria-labelledby={examLabelId}
          sx={(theme) => ({ mt: 1.25, pt: 1, borderTop: '2px dashed', borderColor: 'divider', [shortScreen(theme)]: { mt: 0.5, pt: 0.5 } })}
        >
          <Box
            id={examLabelId}
            sx={(theme) => ({ ...tabTextSx, fontSize: 11.5, letterSpacing: '.12em', textTransform: 'uppercase', color: 'text.secondary', mb: 0.75, [shortScreen(theme)]: { mb: 0.25 } })}
          >
            For the exam
          </Box>
          <Box sx={tabGridSx}>{examViews.map(tab)}</Box>
        </Box>
      )}
    </Box>
  );
};
