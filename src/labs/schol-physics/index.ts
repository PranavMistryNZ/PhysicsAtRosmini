import { lazy } from 'react';
import type { LabDefinition, LabTopic, LabView } from '../LabDefinition';
import { loadSearchTexts } from '../searchSources';
import { snapshot } from './storage';

const searchSources = import.meta.glob<string>('./views/**/*.mdx', { query: '?search', import: 'default' });

const view = (id: string, title: string, Content: LabView['Content']): LabView => ({ id, title, Content });

const topic = (id: string, title: string, railLabel: string, color: LabTopic['color'], views: LabTopic['views']): LabTopic => ({ id, title, railLabel, color, views });

/** Views that moved into the toolkit with the same id, by their old topic. */
const OLD_TOPICS = [
  ['mech', ['range', 'rolling', 'collide', 'orbit', 'shm']],
  ['waves', ['doppler', 'strings', 'pipes', 'films']],
  ['elec', ['power', 'cells', 'dielectric', 'rails', 'lcr']],
  ['modern', ['photo', 'closest', 'binding', 'photonp']],
  ['check', ['units', 'limits']],
] as const;

const lab: LabDefinition = {
  eyebrow: '93103 · NZ Scholarship · External',
  details: ['Scholarship Physics'],
  topics: [
    topic('map', 'Map', 'Map', { dark: '#f2d16b', light: '#8a6a00' }, [
      view('scope', 'Scope', lazy(() => import('./views/map/scope.mdx'))),
      view('examiners', 'What examiners say', lazy(() => import('./views/map/examiners.mdx'))),
      view('plan', 'Year plan', lazy(() => import('./views/map/plan.mdx'))),
      view('papers', 'Past papers', lazy(() => import('./views/map/papers.mdx'))),
      view('skills', 'Habits', lazy(() => import('./views/map/skills.mdx'))),
    ]),
    topic('solve', 'Past papers', 'Solve', { dark: '#78d9f7', light: '#0b6e8f' }, [
      view('browse', 'All papers', lazy(() => import('./views/solve/browse.mdx'))),
      view('p2025', '2025', lazy(() => import('./views/solve/p2025.mdx'))),
      view('p2024', '2024', lazy(() => import('./views/solve/p2024.mdx'))),
      view('p2021', '2021', lazy(() => import('./views/solve/p2021.mdx'))),
      view('p2016', '2016', lazy(() => import('./views/solve/p2016.mdx'))),
    ]),
    topic('toolkit', 'Toolkit', 'Toolkit', { dark: '#c5a2ff', light: '#6b3fb5' }, [
      view('intro', 'About the toolkit', lazy(() => import('./views/toolkit/intro.mdx'))),
      view('range', 'Projectile range', lazy(() => import('./views/toolkit/range.mdx'))),
      view('rolling', 'Rolling down a slope', lazy(() => import('./views/toolkit/rolling.mdx'))),
      view('collide', 'Elastic collisions', lazy(() => import('./views/toolkit/collide.mdx'))),
      view('orbit', 'Circular orbits', lazy(() => import('./views/toolkit/orbit.mdx'))),
      view('shm', 'Proving SHM', lazy(() => import('./views/toolkit/shm.mdx'))),
      view('doppler', 'Doppler effect', lazy(() => import('./views/toolkit/doppler.mdx'))),
      view('strings', 'Strings and beats', lazy(() => import('./views/toolkit/strings.mdx'))),
      view('pipes', 'Pipes and end correction', lazy(() => import('./views/toolkit/pipes.mdx'))),
      view('films', 'Path and phase difference', lazy(() => import('./views/toolkit/films.mdx'))),
      view('power', 'Maximum power', lazy(() => import('./views/toolkit/power.mdx'))),
      view('cells', 'Cells in series and parallel', lazy(() => import('./views/toolkit/cells.mdx'))),
      view('dielectric', 'Dielectric in a capacitor', lazy(() => import('./views/toolkit/dielectric.mdx'))),
      view('rails', 'Rod on inclined rails', lazy(() => import('./views/toolkit/rails.mdx'))),
      view('lcr', 'LCR resonance', lazy(() => import('./views/toolkit/lcr.mdx'))),
      view('photo', 'Photoelectric and atoms', lazy(() => import('./views/toolkit/photo.mdx'))),
      view('closest', 'Closest approach', lazy(() => import('./views/toolkit/closest.mdx'))),
      view('binding', 'Mass deficit and decay', lazy(() => import('./views/toolkit/binding.mdx'))),
      view('photonp', 'Photon momentum', lazy(() => import('./views/toolkit/photonp.mdx'))),
      view('units', 'Dimensional analysis', lazy(() => import('./views/toolkit/units.mdx'))),
      view('limits', 'Limiting cases', lazy(() => import('./views/toolkit/limits.mdx'))),
    ]),
    topic('practice', 'Exam practice', 'Practice', { dark: '#f0a66a', light: '#a8541a' }, [
      view('explain', 'Answer practice', lazy(() => import('./views/practice/explain.mdx'))),
      view('exam', 'Exam questions', lazy(() => import('./views/practice/exam.mdx'))),
    ]),
  ],
  moved: {
    mech: 'toolkit/range',
    waves: 'toolkit/doppler',
    elec: 'toolkit/power',
    modern: 'toolkit/photo',
    check: 'toolkit/units',
    ...Object.fromEntries(OLD_TOPICS.flatMap(([topicId, viewIds]) => viewIds.map((viewId) => [`${topicId}/${viewId}`, `toolkit/${viewId}`]))),
  },
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default lab;
