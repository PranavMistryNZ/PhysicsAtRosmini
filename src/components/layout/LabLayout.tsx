import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { Suspense } from 'react';
import type { LabDefinition, LabTopic, LabView } from '../../labs/LabDefinition';
import type { LabMeta } from '../../labs/catalog';
import { usePublishSummary } from '../../progress/usePublishSummary';
import { MdxProvider } from '../content/MdxProvider';
import { LabHeader } from './LabHeader';
import { LabPathContext } from './LabPath';
import { LabRail } from './LabRail';
import { LabSearch } from './LabSearch';
import { LabTabs } from './LabTabs';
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

  const labPath = `/y${lab.year}/${lab.slug}`;
  const { Content } = view;

  return (
    <LabPathContext value={labPath}>
      <title>{`${view.title} - ${lab.title} - Physics@Rosmini`}</title>
      <Box sx={(theme) => ({ ...topicVars(theme, topic.color), p: '16px', [theme.breakpoints.down('md')]: { p: '10px' } })}>
        <LabHeader eyebrow={definition.eyebrow} title={lab.title} details={[lab.standard, ...definition.details]} />
        <Box
          sx={(theme) => ({
            display: 'grid',
            gridTemplateColumns: '145px 1fr',
            columnGap: 2,
            [theme.breakpoints.down('md')]: { gridTemplateColumns: '92px 1fr', columnGap: 1 },
          })}
        >
          <LabRail labPath={labPath} label={`${lab.title} topics`} topics={definition.topics} activeTopicId={topic.id} />
          <Box sx={(theme) => ({ minWidth: 0, [theme.breakpoints.down('md')]: { display: 'contents' } })}>
            <LabTabs topicPath={`${labPath}/${topic.id}`} label={`${topic.title} views`} views={topic.views} activeViewId={view.id} />
            <LabSearch labPath={labPath} definition={definition} />
            <Box
              component="main"
              sx={(theme) => ({
                bgcolor: 'background.paper',
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                p: '18px',
                [theme.breakpoints.down('md')]: { gridColumn: '1 / -1', p: '12px' },
              })}
            >
              <MdxProvider>
                {/* The key makes each view a new boundary, so its loading state shows here while the router keeps the page in place. */}
                <Suspense key={`${topic.id}/${view.id}`} fallback={<CircularProgress aria-label="Loading" />}>
                  <Content />
                </Suspense>
              </MdxProvider>
            </Box>
          </Box>
        </Box>
      </Box>
    </LabPathContext>
  );
};
