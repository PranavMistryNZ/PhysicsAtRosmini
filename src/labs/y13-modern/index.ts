import { lazy } from 'react';
import type { LabDefinition, LabTopic, LabView } from '../LabDefinition';
import { loadSearchTexts } from '../searchSources';
import { snapshot } from './storage';

const searchSources = import.meta.glob<string>('./views/**/*.mdx', { query: '?search', import: 'default' });

const view = (id: string, title: string, Content: LabView['Content']): LabView => ({ id, title, Content });

const topic = (id: string, title: string, railLabel: string, color: LabTopic['color'], views: LabTopic['views']): LabTopic => ({ id, title, railLabel, color, views });

const lab: LabDefinition = {
  eyebrow: 'AS91525 · Year 13 · Internal',
  details: ['Modern Physics', '3 credits'],
  topics: [
    topic('map', 'Map', 'Map', { dark: '#f2d16b', light: '#8a6a00' }, [
      view('scope', 'Scope', lazy(() => import('./views/map/scope.mdx'))),
      view('formulas', 'Formulas', lazy(() => import('./views/map/formulas.mdx'))),
      view('terms', 'Key terms', lazy(() => import('./views/map/terms.mdx'))),
      view('skills', 'Skills', lazy(() => import('./views/map/skills.mdx'))),
      view('explain', 'Answer Practice', lazy(() => import('./views/map/explain.mdx'))),
      view('exam', 'Exam Set', lazy(() => import('./views/map/exam.mdx'))),
      view('worksheet', 'Worksheets', lazy(() => import('./views/map/worksheet.mdx'))),
    ]),
    topic('photo', 'The photoelectric effect', 'Photoelectric', { dark: '#78d9f7', light: '#0b6e8f' }, [
      view('intro', 'Overview', lazy(() => import('./views/photo/intro.mdx'))),
      view('classical', 'Classical model', lazy(() => import('./views/photo/classical.mdx'))),
      view('pe', 'Photoelectric lab', lazy(() => import('./views/photo/pe.mdx'))),
      view('check', 'Check', lazy(() => import('./views/photo/check.mdx'))),
      view('problems', 'Problems', lazy(() => import('./views/photo/problems.mdx'))),
      view('apps', 'Applications', lazy(() => import('./views/photo/apps.mdx'))),
      view('history', 'Beyond the Exam', lazy(() => import('./views/photo/history.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/photo/worksheet.mdx'))),
    ]),
    topic('atom', 'Models of the atom and spectra', 'Atom', { dark: '#c5a2ff', light: '#6b3fb5' }, [
      view('intro', 'Overview', lazy(() => import('./views/atom/intro.mdx'))),
      view('levels', 'Energy levels', lazy(() => import('./views/atom/levels.mdx'))),
      view('check', 'Check', lazy(() => import('./views/atom/check.mdx'))),
      view('problems', 'Problems', lazy(() => import('./views/atom/problems.mdx'))),
      view('apps', 'Applications', lazy(() => import('./views/atom/apps.mdx'))),
      view('debroglie', 'Beyond the Exam', lazy(() => import('./views/atom/debroglie.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/atom/worksheet.mdx'))),
    ]),
    topic('nuc', 'Nuclear reactions', 'Nuclear', { dark: '#ff8a7a', light: '#b3361f' }, [
      view('intro', 'Overview', lazy(() => import('./views/nuc/intro.mdx'))),
      view('binding', 'Binding energy', lazy(() => import('./views/nuc/binding.mdx'))),
      view('react', 'Reaction energy', lazy(() => import('./views/nuc/react.mdx'))),
      view('check', 'Check', lazy(() => import('./views/nuc/check.mdx'))),
      view('problems', 'Problems', lazy(() => import('./views/nuc/problems.mdx'))),
      view('apps', 'Applications', lazy(() => import('./views/nuc/apps.mdx'))),
      view('quarks', 'Beyond the Exam', lazy(() => import('./views/nuc/quarks.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/nuc/worksheet.mdx'))),
    ]),
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default lab;
