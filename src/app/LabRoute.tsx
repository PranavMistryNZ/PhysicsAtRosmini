import { useLoaderData } from 'react-router';
import { LabLayout } from '../components/layout/LabLayout';
import type { LabRouteData } from './labLoader';

/** Named Component so the router can load this file lazily and keep the lab layout out of the first download. */
export const Component = () => {
  const { lab, definition, topicId, viewId } = useLoaderData<LabRouteData>();

  return <LabLayout lab={lab} definition={definition} topicId={topicId} viewId={viewId} />;
};
