import { lazy } from 'react';
import type { LabDefinition, LabTopic, LabView } from '../LabDefinition';
import { snapshot } from './storage';

const searchSources = import.meta.glob('./views/**/*.mdx', { query: '?search', import: 'default' });

const SEARCH_KEY = /^\.\/views\/(.+)\.mdx$/;

const view = (id: string, title: string, Content: LabView['Content']): LabView => ({ id, title, Content });

const topic = (id: string, title: string, railLabel: string, color: LabTopic['color'], views: LabTopic['views']): LabTopic => ({ id, title, railLabel, color, views });

const lab: LabDefinition = {
  eyebrow: 'AS91525 · Year 13 · Internal',
  details: ['Modern Physics', '3 credits'],
  topics: [
    topic('map', 'Map', 'Map', { dark: '#f2d16b', light: '#8a6a00' }, [
      view('scope', 'Scope', lazy(() => import('./views/map/scope.mdx'))),
      view('skills', 'Skills', lazy(() => import('./views/map/skills.mdx'))),
      view('formulas', 'Formulas', lazy(() => import('./views/map/formulas.mdx'))),
      view('terms', 'Key terms', lazy(() => import('./views/map/terms.mdx'))),
    ]),
    topic('photo', 'The photoelectric effect', 'Photoelectric', { dark: '#78d9f7', light: '#0b6e8f' }, [
      view('intro', 'Overview', lazy(() => import('./views/photo/intro.mdx'))),
      view('classical', '1.2 Classical model', lazy(() => import('./views/photo/classical.mdx'))),
      view('pe', '1.3 Photoelectric lab', lazy(() => import('./views/photo/pe.mdx'))),
      view('check', '1.4 Check', lazy(() => import('./views/photo/check.mdx'))),
      view('problems', '1.5 Problems', lazy(() => import('./views/photo/problems.mdx'))),
      view('apps', '1.6 Applications', lazy(() => import('./views/photo/apps.mdx'))),
      view('history', '1.7 Advanced understanding', lazy(() => import('./views/photo/history.mdx'))),
    ]),
    topic('atom', 'Models of the atom and spectra', 'Atom', { dark: '#c5a2ff', light: '#6b3fb5' }, [
      view('intro', 'Overview', lazy(() => import('./views/atom/intro.mdx'))),
      view('levels', '2.2 Energy levels', lazy(() => import('./views/atom/levels.mdx'))),
      view('check', '2.3 Check', lazy(() => import('./views/atom/check.mdx'))),
      view('problems', '2.4 Problems', lazy(() => import('./views/atom/problems.mdx'))),
      view('apps', '2.5 Applications', lazy(() => import('./views/atom/apps.mdx'))),
      view('debroglie', '2.6 Advanced understanding', lazy(() => import('./views/atom/debroglie.mdx'))),
    ]),
    topic('nuc', 'Nuclear reactions', 'Nuclear', { dark: '#ff8a7a', light: '#b3361f' }, [
      view('intro', 'Overview', lazy(() => import('./views/nuc/intro.mdx'))),
      view('binding', '3.2 Binding energy', lazy(() => import('./views/nuc/binding.mdx'))),
      view('react', '3.3 Reaction energy', lazy(() => import('./views/nuc/react.mdx'))),
      view('check', '3.4 Check', lazy(() => import('./views/nuc/check.mdx'))),
      view('problems', '3.5 Problems', lazy(() => import('./views/nuc/problems.mdx'))),
      view('apps', '3.6 Applications', lazy(() => import('./views/nuc/apps.mdx'))),
      view('quarks', '3.7 Advanced understanding', lazy(() => import('./views/nuc/quarks.mdx'))),
    ]),
  ],
  snapshot,
  loadSearchSources: async () =>
    Object.fromEntries(await Promise.all(Object.entries(searchSources).map(async ([path, load]) => [path.replace(SEARCH_KEY, '$1'), (await load()) as string]))),
};

export default lab;
