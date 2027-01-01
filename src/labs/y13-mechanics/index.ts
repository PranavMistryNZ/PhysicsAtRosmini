import { lazy } from 'react';
import type { LabDefinition, LabTopic, LabView } from '../LabDefinition';
import { loadSearchTexts } from '../searchSources';
import { snapshot } from './storage';

const searchSources = import.meta.glob<string>('./views/**/*.mdx', { query: '?search', import: 'default' });

const view = (id: string, title: string, Content: LabView['Content']): LabView => ({ id, title, Content });

const topic = (id: string, title: string, railLabel: string, color: LabTopic['color'], views: LabTopic['views']): LabTopic => ({ id, title, railLabel, color, views });

const lab: LabDefinition = {
  eyebrow: 'AS91524 · Year 13 · External',
  details: ['Mechanical Systems', '6 credits', 'external exam'],
  topics: [
    topic('map', "COURSE MAP", "Course map", { dark: '#f2d16b', light: '#7a5c00' }, [
      view('scope', "Course Map", lazy(() => import('./views/map/scope.mdx'))),
      view('formulas', "Formula Sheet", lazy(() => import('./views/map/formulas.mdx'))),
      view('terms', "Key Terms", lazy(() => import('./views/map/terms.mdx'))),
      view('skills', "Exam Skills", lazy(() => import('./views/map/skills.mdx'))),
      view('explain', 'Answer Practice', lazy(() => import('./views/map/explain.mdx'))),
      view('exam', 'Exam Set', lazy(() => import('./views/map/exam.mdx'))),
      view('worksheet', 'Worksheets', lazy(() => import('./views/map/worksheet.mdx'))),
    ]),
    topic('trans', "TRANSLATIONAL MOTION", "Translational motion", { dark: '#8fd694', light: '#2d7a37' }, [
      view('intro', "Introduction", lazy(() => import('./views/trans/intro.mdx'))),
      view('collide', "Collision Lab", lazy(() => import('./views/trans/collide.mdx'))),
      view('check', "Quick Check", lazy(() => import('./views/trans/check.mdx'))),
      view('problems', "Problems", lazy(() => import('./views/trans/problems.mdx'))),
      view('apps', "Applications", lazy(() => import('./views/trans/apps.mdx'))),
      view('com', "Centre of Mass", lazy(() => import('./views/trans/com.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/trans/worksheet.mdx'))),
    ]),
    topic('circ', "CIRCULAR MOTION & GRAVITY", "Circular motion & gravity", { dark: '#f0a66a', light: '#9a4d00' }, [
      view('intro', "Introduction", lazy(() => import('./views/circ/intro.mdx'))),
      view('loop', "Vertical Circle", lazy(() => import('./views/circ/loop.mdx'))),
      view('bank', "Banked Curve", lazy(() => import('./views/circ/bank.mdx'))),
      view('orbit', "Orbits", lazy(() => import('./views/circ/orbit.mdx'))),
      view('check', "Quick Check", lazy(() => import('./views/circ/check.mdx'))),
      view('problems', "Problems", lazy(() => import('./views/circ/problems.mdx'))),
      view('apps', "Applications", lazy(() => import('./views/circ/apps.mdx'))),
      view('cone', "Conical Pendulum", lazy(() => import('./views/circ/cone.mdx'))),
      view('rise', "Rises & Dips", lazy(() => import('./views/circ/rise.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/circ/worksheet.mdx'))),
    ]),
    topic('rot', "ROTATING SYSTEMS", "Rotating systems", { dark: '#78d9f7', light: '#006987' }, [
      view('intro', "Introduction", lazy(() => import('./views/rot/intro.mdx'))),
      view('torque', "Torque Lab", lazy(() => import('./views/rot/torque.mdx'))),
      view('spin', "Angular Momentum", lazy(() => import('./views/rot/spin.mdx'))),
      view('roll', "Rolling Race", lazy(() => import('./views/rot/roll.mdx'))),
      view('check', "Quick Check", lazy(() => import('./views/rot/check.mdx'))),
      view('problems', "Problems", lazy(() => import('./views/rot/problems.mdx'))),
      view('apps', "Applications", lazy(() => import('./views/rot/apps.mdx'))),
      view('jump', "Space Station Lab", lazy(() => import('./views/rot/jump.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/rot/worksheet.mdx'))),
    ]),
    topic('osc', "OSCILLATING SYSTEMS", "Oscillating systems", { dark: '#c5a2ff', light: '#68409a' }, [
      view('intro', "Introduction", lazy(() => import('./views/osc/intro.mdx'))),
      view('shm', "SHM Lab", lazy(() => import('./views/osc/shm.mdx'))),
      view('period', "Period Graphs", lazy(() => import('./views/osc/period.mdx'))),
      view('check', "Quick Check", lazy(() => import('./views/osc/check.mdx'))),
      view('problems', "Problems", lazy(() => import('./views/osc/problems.mdx'))),
      view('apps', "Applications", lazy(() => import('./views/osc/apps.mdx'))),
      view('springs', "Spring Combinations", lazy(() => import('./views/osc/springs.mdx'))),
      view('res', "Resonance Lab", lazy(() => import('./views/osc/res.mdx'))),
      view('damp', "Damping Lab", lazy(() => import('./views/osc/damp.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/osc/worksheet.mdx'))),
    ]),
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default lab;
