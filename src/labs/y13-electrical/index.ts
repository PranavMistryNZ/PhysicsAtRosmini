import { lazy } from 'react';
import type { LabDefinition, LabTopic, LabView } from '../LabDefinition';
import { loadSearchTexts } from '../searchSources';
import { snapshot } from './storage';

const searchSources = import.meta.glob<string>('./views/**/*.mdx', { query: '?search', import: 'default' });

const view = (id: string, title: string, Content: LabView['Content']): LabView => ({ id, title, Content });

const topic = (id: string, title: string, railLabel: string, color: LabTopic['color'], views: LabTopic['views']): LabTopic => ({ id, title, railLabel, color, views });

const lab: LabDefinition = {
  eyebrow: 'AS91526 · Year 13 · External',
  details: ['Electrical Systems', '6 credits'],
  topics: [
    topic('map', 'Map', 'Map', { dark: '#f2d16b', light: '#7a5c00' }, [
      view('scope', 'Summary', lazy(() => import('./views/map/scope.mdx'))),
      view('formulas', 'Formula Sheet', lazy(() => import('./views/map/formulas.mdx'))),
      view('terms', 'Key Terms', lazy(() => import('./views/map/terms.mdx'))),
      view('skills', 'Exam Skills', lazy(() => import('./views/map/skills.mdx'))),
      view('explain', 'Answer Practice', lazy(() => import('./views/map/explain.mdx'))),
      view('exam', 'Exam Set', lazy(() => import('./views/map/exam.mdx'))),
      view('worksheet', 'Worksheets', lazy(() => import('./views/map/worksheet.mdx'))),
    ]),
    topic('dc', 'Resistors in DC circuits', 'Resistors', { dark: '#8fd694', light: '#2d7a37' }, [
      view('intro', 'Introduction', lazy(() => import('./views/dc/intro.mdx'))),
      view('battery', 'Battery Lab', lazy(() => import('./views/dc/battery.mdx'))),
      view('kirchhoff', 'Kirchhoff', lazy(() => import('./views/dc/kirchhoff.mdx'))),
      view('check', 'Quick Check', lazy(() => import('./views/dc/check.mdx'))),
      view('problems', 'Problems', lazy(() => import('./views/dc/problems.mdx'))),
      view('apps', 'Applications', lazy(() => import('./views/dc/apps.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/dc/worksheet.mdx'))),
    ]),
    topic('cap', 'Capacitors', 'Capacitors', { dark: '#ff9eb5', light: '#a8325a' }, [
      view('intro', 'Introduction', lazy(() => import('./views/cap/intro.mdx'))),
      view('plates', 'Plate Builder', lazy(() => import('./views/cap/plates.mdx'))),
      view('rc', 'RC Circuit', lazy(() => import('./views/cap/rc.mdx'))),
      view('combine', 'Combining', lazy(() => import('./views/cap/combine.mdx'))),
      view('check', 'Quick Check', lazy(() => import('./views/cap/check.mdx'))),
      view('problems', 'Problems', lazy(() => import('./views/cap/problems.mdx'))),
      view('apps', 'Applications', lazy(() => import('./views/cap/apps.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/cap/worksheet.mdx'))),
    ]),
    topic('ind', 'Inductors', 'Inductors', { dark: '#78d9f7', light: '#006987' }, [
      view('flux', 'Flux & Faraday', lazy(() => import('./views/ind/flux.mdx'))),
      view('magnet', 'Magnet & Coil', lazy(() => import('./views/ind/magnet.mdx'))),
      view('graphs', 'Φ vs t Graphs', lazy(() => import('./views/ind/graphs.mdx'))),
      view('intro', 'Inductors', lazy(() => import('./views/ind/intro.mdx'))),
      view('coil', 'Coil Builder', lazy(() => import('./views/ind/coil.mdx'))),
      view('lr', 'LR Circuit', lazy(() => import('./views/ind/lr.mdx'))),
      view('off', 'Switching Off', lazy(() => import('./views/ind/off.mdx'))),
      view('tx', 'Transformers', lazy(() => import('./views/ind/tx.mdx'))),
      view('txlab', 'Transformer Lab', lazy(() => import('./views/ind/txlab.mdx'))),
      view('grid', 'Transmission', lazy(() => import('./views/ind/grid.mdx'))),
      view('check', 'Quick Check', lazy(() => import('./views/ind/check.mdx'))),
      view('problems', 'Problems', lazy(() => import('./views/ind/problems.mdx'))),
      view('apps', 'Applications', lazy(() => import('./views/ind/apps.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/ind/worksheet.mdx'))),
    ]),
    topic('ac', 'AC circuits', 'AC circuits', { dark: '#ff8a7a', light: '#b3261e' }, [
      view('intro', 'Introduction', lazy(() => import('./views/ac/intro.mdx'))),
      view('rms', 'rms & Power', lazy(() => import('./views/ac/rms.mdx'))),
      view('phase', 'Phase & Reactance', lazy(() => import('./views/ac/phase.mdx'))),
      view('lcr', 'LCR Resonance', lazy(() => import('./views/ac/lcr.mdx'))),
      view('check', 'Quick Check', lazy(() => import('./views/ac/check.mdx'))),
      view('problems', 'Problems', lazy(() => import('./views/ac/problems.mdx'))),
      view('apps', 'Applications', lazy(() => import('./views/ac/apps.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/ac/worksheet.mdx'))),
    ]),
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default lab;
