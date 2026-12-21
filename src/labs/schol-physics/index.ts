import { lazy } from 'react';
import type { LabDefinition, LabTopic, LabView } from '../LabDefinition';
import { loadSearchTexts } from '../searchSources';
import { snapshot } from './storage';

const searchSources = import.meta.glob<string>('./views/**/*.mdx', { query: '?search', import: 'default' });

const view = (id: string, title: string, Content: LabView['Content']): LabView => ({ id, title, Content });

const topic = (id: string, title: string, railLabel: string, color: LabTopic['color'], views: LabTopic['views']): LabTopic => ({ id, title, railLabel, color, views });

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
    topic('mech', 'Mechanics derivations', 'Mechanics', { dark: '#78d9f7', light: '#0b6e8f' }, [
      view('range', 'Projectile range', lazy(() => import('./views/mech/range.mdx'))),
      view('rolling', 'Rolling down a slope', lazy(() => import('./views/mech/rolling.mdx'))),
      view('collide', 'Elastic collisions', lazy(() => import('./views/mech/collide.mdx'))),
      view('orbit', 'Circular orbits', lazy(() => import('./views/mech/orbit.mdx'))),
      view('shm', 'Proving SHM', lazy(() => import('./views/mech/shm.mdx'))),
    ]),
    topic('waves', 'Waves derivations', 'Waves', { dark: '#c5a2ff', light: '#6b3fb5' }, [
      view('doppler', 'Doppler effect', lazy(() => import('./views/waves/doppler.mdx'))),
      view('strings', 'Strings and beats', lazy(() => import('./views/waves/strings.mdx'))),
      view('pipes', 'Pipes and end correction', lazy(() => import('./views/waves/pipes.mdx'))),
      view('films', 'Path and phase difference', lazy(() => import('./views/waves/films.mdx'))),
    ]),
    topic('elec', 'Electricity derivations', 'Electricity', { dark: '#ff8a7a', light: '#b3361f' }, [
      view('power', 'Maximum power', lazy(() => import('./views/elec/power.mdx'))),
      view('cells', 'Cells in series and parallel', lazy(() => import('./views/elec/cells.mdx'))),
      view('dielectric', 'Dielectric in a capacitor', lazy(() => import('./views/elec/dielectric.mdx'))),
      view('rails', 'Rod on inclined rails', lazy(() => import('./views/elec/rails.mdx'))),
      view('lcr', 'LCR resonance', lazy(() => import('./views/elec/lcr.mdx'))),
    ]),
    topic('modern', 'Modern derivations', 'Modern', { dark: '#7ee0a5', light: '#1f7a4a' }, [
      view('photo', 'Photoelectric and atoms', lazy(() => import('./views/modern/photo.mdx'))),
      view('closest', 'Closest approach', lazy(() => import('./views/modern/closest.mdx'))),
      view('binding', 'Mass deficit and decay', lazy(() => import('./views/modern/binding.mdx'))),
      view('photonp', 'Photon momentum', lazy(() => import('./views/modern/photonp.mdx'))),
    ]),
    topic('check', 'Check your answer', 'Check', { dark: '#e8e08a', light: '#6b6410' }, [
      view('units', 'Dimensional analysis', lazy(() => import('./views/check/units.mdx'))),
      view('limits', 'Limiting cases', lazy(() => import('./views/check/limits.mdx'))),
    ]),
    topic('practice', 'Exam practice', 'Practice', { dark: '#f0a66a', light: '#a8541a' }, [
      view('explain', 'Answer practice', lazy(() => import('./views/practice/explain.mdx'))),
      view('exam', 'Exam questions', lazy(() => import('./views/practice/exam.mdx'))),
    ]),
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default lab;
