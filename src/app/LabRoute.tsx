import { useLoaderData } from 'react-router';
import { LabLayout } from '../components/layout/LabLayout';
import type { LabRouteData } from './labLoader';

export const LabRoute = () => {
  const { lab, definition, topicId, viewId } = useLoaderData<LabRouteData>();

  return <LabLayout lab={lab} definition={definition} topicId={topicId} viewId={viewId} />;
};
