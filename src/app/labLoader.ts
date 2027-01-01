import { replace, type LoaderFunctionArgs } from 'react-router';
import type { LabDefinition, LabTopic, LabView } from '../labs/LabDefinition';
import { labPath, labs, yearSegment, type LabMeta } from '../labs/catalog';

export type LabRouteData = {
  readonly lab: LabMeta;
  readonly definition: LabDefinition;
  readonly topic: LabTopic;
  readonly view: LabView;
};

const notFound = () => new Response('Not found', { status: 404, statusText: 'Not Found' });

/** Checks the address against the catalog and the lab's own topics. A short address replaces itself with the first view, so Back does not return to it. */
export const labLoader = async ({ params }: LoaderFunctionArgs): Promise<LabRouteData> => {
  const lab = labs.find((candidate) => yearSegment(candidate.year) === params.year && candidate.slug === params.lab);
  if (!lab?.load) throw notFound();

  const { default: definition } = await lab.load();

  const topic = params.topic === undefined ? definition.topics[0] : definition.topics.find((candidate) => candidate.id === params.topic);
  const view = params.view === undefined ? topic?.views[0] : topic?.views.find((candidate) => candidate.id === params.view);

  if (!topic || !view) {
    const { moved } = definition;
    const target = params.topic === undefined ? undefined : moved?.[`${params.topic}/${params.view}`] ?? moved?.[params.topic];
    if (target) throw replace(`${labPath(lab)}/${target}`);

    throw notFound();
  }

  if (params.topic === undefined || params.view === undefined) throw replace(`${labPath(lab)}/${topic.id}/${view.id}`);

  return { lab, definition, topic, view };
};
