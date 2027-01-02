import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { Suspense } from 'react';
import type { LabDefinition, LabTopic, LabView } from '../../labs/LabDefinition';
import { labPath, levelOf, type LabMeta } from '../../labs/catalog';
import { usePublishSummary } from '../../progress/usePublishSummary';
import { MdxProvider } from '../content/MdxProvider';
import { HomeCorner } from './HomeCorner';
import { LabGuide } from './LabGuide';
import { LabHeader } from './LabHeader';
import { LabPathContext } from './LabPath';
import { LabRail } from './LabRail';
import { LabSearch } from './LabSearch';
import { LabTabs } from './LabTabs';
import { NextViewLink } from './NextViewLink';
import { SiteFooter } from './SiteFooter';
import { FRAME_COLUMN_GAP, PHONE_CORNER_WIDTH, RAIL_WIDTH, shortScreen } from './railStyles';
import { topicVars } from './topicVars';

export type LabLayoutProps = {
  readonly lab: LabMeta;
  readonly definition: LabDefinition;
  /** The open topic and view, already checked against the address by the router. */
  readonly topic: LabTopic;
  readonly view: LabView;
};

/** The frame every lab shares. The header and rail stay put while a view downloads. */
export const LabLayout = ({ lab, definition, topic, view }: LabLayoutProps) => {
  usePublishSummary(lab, definition);

  const path = labPath(lab);
  const { Content } = view;
  const isFirstView = view === definition.topics[0].views[0];

  return (
    <LabPathContext value={path}>
      <title>{`${view.title} - ${lab.title} - ${levelOf(lab.year)} Physics ${lab.standard} - Physics@Rosmini`}</title>
      <Box sx={(theme) => ({ ...topicVars(theme, topic.color), p: '16px', [shortScreen(theme)]: { p: '8px' }, [theme.breakpoints.down('md')]: { p: '10px' } })}>
        <Box
          sx={(theme) => ({
            display: 'grid',
            gridTemplateColumns: `${RAIL_WIDTH} minmax(0, 1fr)`,
            gridTemplateRows: 'auto 1fr',
            columnGap: FRAME_COLUMN_GAP,
            [theme.breakpoints.down('md')]: { gridTemplateColumns: `${PHONE_CORNER_WIDTH}px minmax(0, 1fr)`, gridTemplateRows: 'none', columnGap: 1 },
          })}
        >
          <HomeCorner color="var(--topic)" contrast="var(--topic-contrast)" />
          <LabHeader eyebrow={definition.eyebrow} title={lab.title} details={[lab.standard, ...definition.details]} />
          <LabRail labPath={path} label={`${lab.title} topics`} topics={definition.topics} activeTopicId={topic.id} />
          <Box sx={(theme) => ({ gridColumn: 2, gridRow: 2, minWidth: 0, [shortScreen(theme)]: { position: 'relative' }, [theme.breakpoints.down('md')]: { display: 'contents' } })}>
            <LabTabs topicPath={`${path}/${topic.id}`} label={`${topic.title} views`} topics={definition.topics} topic={topic} activeViewId={view.id} />
            <LabSearch labPath={path} definition={definition} />
            <Box
              component="main"
              sx={(theme) => ({
                bgcolor: 'background.paper',
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                p: '18px',
                [shortScreen(theme)]: { p: '12px' },
                [theme.breakpoints.down('md')]: { gridColumn: '1 / -1', p: '12px' },
              })}
            >
              {isFirstView && <LabGuide />}
              <MdxProvider>
                {/* The key makes each view a new boundary, so its loading state shows here while the router keeps the page in place. */}
                <Suspense key={`${topic.id}/${view.id}`} fallback={<CircularProgress aria-label="Loading" />}>
                  <Content />
                </Suspense>
              </MdxProvider>
              <NextViewLink labPath={path} topics={definition.topics} topic={topic} view={view} />
            </Box>
            <SiteFooter color="var(--topic)" sx={(theme) => ({ [theme.breakpoints.down('md')]: { gridColumn: '1 / -1' } })} />
          </Box>
        </Box>
      </Box>
    </LabPathContext>
  );
};
