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
      view('scope', '0.1 Summary', lazy(() => import('./views/map/scope.mdx'))),
      view('skills', '0.2 Exam Skills', lazy(() => import('./views/map/skills.mdx'))),
      view('formulas', '0.3 Formula Sheet', lazy(() => import('./views/map/formulas.mdx'))),
      view('explain', '0.4 Answer Practice', lazy(() => import('./views/map/explain.mdx'))),
      view('exam', '0.5 Exam Set', lazy(() => import('./views/map/exam.mdx'))),
      view('terms', '0.6 Key Terms', lazy(() => import('./views/map/terms.mdx'))),
    ]),
    topic('dc', 'Resistors in DC circuits', 'Resistors', { dark: '#8fd694', light: '#2d7a37' }, [
      view('intro', '1.1 Introduction', lazy(() => import('./views/dc/intro.mdx'))),
      view('battery', '1.2 Battery Lab', lazy(() => import('./views/dc/battery.mdx'))),
      view('kirchhoff', '1.3 Kirchhoff', lazy(() => import('./views/dc/kirchhoff.mdx'))),
      view('check', '1.4 Quick Check', lazy(() => import('./views/dc/check.mdx'))),
      view('problems', '1.5 Problems', lazy(() => import('./views/dc/problems.mdx'))),
      view('apps', '1.6 Applications', lazy(() => import('./views/dc/apps.mdx'))),
    ]),
    topic('cap', 'Capacitors', 'Capacitors', { dark: '#ff9eb5', light: '#a8325a' }, [
      view('intro', '2.1 Introduction', lazy(() => import('./views/cap/intro.mdx'))),
      view('plates', '2.2 Plate Builder', lazy(() => import('./views/cap/plates.mdx'))),
      view('rc', '2.3 RC Circuit', lazy(() => import('./views/cap/rc.mdx'))),
      view('combine', '2.4 Combining', lazy(() => import('./views/cap/combine.mdx'))),
      view('check', '2.5 Quick Check', lazy(() => import('./views/cap/check.mdx'))),
      view('problems', '2.6 Problems', lazy(() => import('./views/cap/problems.mdx'))),
      view('apps', '2.7 Applications', lazy(() => import('./views/cap/apps.mdx'))),
    ]),
    topic('ind', 'Inductors', 'Inductors', { dark: '#78d9f7', light: '#006987' }, [
      view('flux', '3.1 Flux & Faraday', lazy(() => import('./views/ind/flux.mdx'))),
      view('magnet', '3.2 Magnet & Coil', lazy(() => import('./views/ind/magnet.mdx'))),
      view('graphs', '3.3 Φ vs t Graphs', lazy(() => import('./views/ind/graphs.mdx'))),
      view('intro', '3.4 Inductors', lazy(() => import('./views/ind/intro.mdx'))),
      view('coil', '3.5 Coil Builder', lazy(() => import('./views/ind/coil.mdx'))),
      view('lr', '3.6 LR Circuit', lazy(() => import('./views/ind/lr.mdx'))),
      view('off', '3.7 Switching Off', lazy(() => import('./views/ind/off.mdx'))),
      view('tx', '3.8 Transformers', lazy(() => import('./views/ind/tx.mdx'))),
      view('txlab', '3.9 Transformer Lab', lazy(() => import('./views/ind/txlab.mdx'))),
      view('grid', '3.10 Transmission', lazy(() => import('./views/ind/grid.mdx'))),
      view('check', '3.11 Quick Check', lazy(() => import('./views/ind/check.mdx'))),
      view('problems', '3.12 Problems', lazy(() => import('./views/ind/problems.mdx'))),
      view('apps', '3.13 Applications', lazy(() => import('./views/ind/apps.mdx'))),
    ]),
    topic('ac', 'AC circuits', 'AC circuits', { dark: '#ff8a7a', light: '#b3261e' }, [
      view('intro', '4.1 Introduction', lazy(() => import('./views/ac/intro.mdx'))),
      view('rms', '4.2 rms & Power', lazy(() => import('./views/ac/rms.mdx'))),
      view('phase', '4.3 Phase & Reactance', lazy(() => import('./views/ac/phase.mdx'))),
      view('lcr', '4.4 LCR Resonance', lazy(() => import('./views/ac/lcr.mdx'))),
      view('check', '4.5 Quick Check', lazy(() => import('./views/ac/check.mdx'))),
      view('problems', '4.6 Problems', lazy(() => import('./views/ac/problems.mdx'))),
      view('apps', '4.7 Applications', lazy(() => import('./views/ac/apps.mdx'))),
    ]),
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default lab;
