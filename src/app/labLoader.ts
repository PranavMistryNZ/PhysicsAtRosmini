import { replace, type LoaderFunctionArgs } from 'react-router';
import type { LabDefinition } from '../labs/LabDefinition';
import { labs, type LabMeta } from '../labs/catalog';

export type LabRouteData = {
  readonly lab: LabMeta;
  readonly definition: LabDefinition;
  readonly topicId: string;
  readonly viewId: string;
};

const notFound = () => new Response('Not found', { status: 404, statusText: 'Not Found' });

/** Checks the address against the catalog and the lab's own topics. A short address replaces itself with the first view, so Back does not return to it. */
export const labLoader = async ({ params }: LoaderFunctionArgs): Promise<LabRouteData> => {
  const lab = labs.find((candidate) => `y${candidate.year}` === params.year && candidate.slug === params.lab);
  if (!lab?.load) throw notFound();

  const { default: definition } = await lab.load();
  const labPath = `/y${lab.year}/${lab.slug}`;

  const topic = params.topic === undefined ? definition.topics[0] : definition.topics.find((candidate) => candidate.id === params.topic);
  if (!topic) throw notFound();

  const view = params.view === undefined ? topic.views[0] : topic.views.find((candidate) => candidate.id === params.view);
  if (!view) throw notFound();

  if (params.topic === undefined || params.view === undefined) throw replace(`${labPath}/${topic.id}/${view.id}`);

  return { lab, definition, topicId: topic.id, viewId: view.id };
};
