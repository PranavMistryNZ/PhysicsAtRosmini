import { lazy } from 'react';
import type { LabDefinition } from '../LabDefinition';
import { snapshot } from './storage';

const searchSources = import.meta.glob<string>('./views/**/*.mdx', { query: '?search', import: 'default' });

const SEARCH_PATH = /^\.\/views\/([^/]+)\/([^/]+)\.mdx$/;

const loadSearchSources = async () => {
  const entries = await Promise.all(
    Object.entries(searchSources).map(async ([path, load]) => {
      const [, topic, view] = SEARCH_PATH.exec(path) ?? [];

      return [`${topic}/${view}`, await load()] as const;
    }),
  );

  return Object.fromEntries(entries);
};

const Summary = lazy(() => import('./views/map/summary.mdx'));
const Scope = lazy(() => import('./views/map/scope.mdx'));
const Skills = lazy(() => import('./views/map/skills.mdx'));
const Formulas = lazy(() => import('./views/map/formulas.mdx'));
const Terms = lazy(() => import('./views/map/terms.mdx'));
const Challenge = lazy(() => import('./views/map/challenge.mdx'));

const definition: LabDefinition = {
  eyebrow: 'Physics Level 2',
  details: ['Atomic & nuclear physics', '3 credits', 'internal'],
  topics: [
    {
      id: 'map',
      title: 'SUMMARY & COURSE MAP',
      railLabel: 'Summary & course map',
      color: { dark: '#ff4d58', light: '#1d4ed8' },
      views: [
        { id: 'summary', title: 'Summary', Content: Summary },
        { id: 'scope', title: 'Course map', Content: Scope },
        { id: 'skills', title: 'Assessment skills', Content: Skills },
        { id: 'formulas', title: 'Formula & data sheet', Content: Formulas },
        { id: 'terms', title: 'Key terms', Content: Terms },
        { id: 'challenge', title: 'Mixed challenge', Content: Challenge },
      ],
    },
  ],
  snapshot,
  loadSearchSources,
};

export default definition;
