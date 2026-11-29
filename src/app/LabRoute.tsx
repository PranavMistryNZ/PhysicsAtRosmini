import { useLoaderData } from 'react-router';
import { LabLayout } from '../components/layout/LabLayout';
import type { LabRouteData } from './labLoader';

/** Named Component so the router can load this file lazily and keep the lab layout out of the first download. */
export const Component = () => {
  const { lab, definition, topic, view } = useLoaderData<LabRouteData>();

  // The key starts fresh state (search text, open results) when the lab changes. The old layout unmounts, which publishes its pending summary.
  return <LabLayout key={lab.id} lab={lab} definition={definition} topic={topic} view={view} />;
};
