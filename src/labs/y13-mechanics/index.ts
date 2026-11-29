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
      view('scope', "0.1 Course Map", lazy(() => import('./views/map/scope.mdx'))),
      view('skills', "0.2 Exam Skills", lazy(() => import('./views/map/skills.mdx'))),
      view('formulas', "0.3 Formula Sheet", lazy(() => import('./views/map/formulas.mdx'))),
      view('terms', "0.4 Key Terms", lazy(() => import('./views/map/terms.mdx'))),
    ]),
    topic('trans', "TRANSLATIONAL MOTION", "Translational motion", { dark: '#8fd694', light: '#2d7a37' }, [
      view('intro', "1.1 Introduction", lazy(() => import('./views/trans/intro.mdx'))),
      view('collide', "1.2 Collision Lab", lazy(() => import('./views/trans/collide.mdx'))),
      view('check', "1.3 Quick Check", lazy(() => import('./views/trans/check.mdx'))),
      view('problems', "1.4 Problems", lazy(() => import('./views/trans/problems.mdx'))),
      view('apps', "1.5 Applications", lazy(() => import('./views/trans/apps.mdx'))),
      view('com', "1.6 Centre of Mass", lazy(() => import('./views/trans/com.mdx'))),
    ]),
    topic('circ', "CIRCULAR MOTION & GRAVITY", "Circular motion & gravity", { dark: '#f0a66a', light: '#9a4d00' }, [
      view('intro', "2.1 Introduction", lazy(() => import('./views/circ/intro.mdx'))),
      view('loop', "2.2 Vertical Circle", lazy(() => import('./views/circ/loop.mdx'))),
      view('bank', "2.3 Banked Curve", lazy(() => import('./views/circ/bank.mdx'))),
      view('orbit', "2.4 Orbits", lazy(() => import('./views/circ/orbit.mdx'))),
      view('check', "2.5 Quick Check", lazy(() => import('./views/circ/check.mdx'))),
      view('problems', "2.6 Problems", lazy(() => import('./views/circ/problems.mdx'))),
      view('apps', "2.7 Applications", lazy(() => import('./views/circ/apps.mdx'))),
      view('cone', "2.8 Conical Pendulum", lazy(() => import('./views/circ/cone.mdx'))),
      view('rise', "2.9 Rises & Dips", lazy(() => import('./views/circ/rise.mdx'))),
    ]),
    topic('rot', "ROTATING SYSTEMS", "Rotating systems", { dark: '#78d9f7', light: '#006987' }, [
      view('intro', "3.1 Introduction", lazy(() => import('./views/rot/intro.mdx'))),
      view('torque', "3.2 Torque Lab", lazy(() => import('./views/rot/torque.mdx'))),
      view('spin', "3.3 Angular Momentum", lazy(() => import('./views/rot/spin.mdx'))),
      view('roll', "3.4 Rolling Race", lazy(() => import('./views/rot/roll.mdx'))),
      view('check', "3.5 Quick Check", lazy(() => import('./views/rot/check.mdx'))),
      view('problems', "3.6 Problems", lazy(() => import('./views/rot/problems.mdx'))),
      view('apps', "3.7 Applications", lazy(() => import('./views/rot/apps.mdx'))),
      view('jump', "3.8 Roundabout Lab", lazy(() => import('./views/rot/jump.mdx'))),
    ]),
    topic('osc', "OSCILLATING SYSTEMS", "Oscillating systems", { dark: '#c5a2ff', light: '#68409a' }, [
      view('intro', "4.1 Introduction", lazy(() => import('./views/osc/intro.mdx'))),
      view('shm', "4.2 SHM Lab", lazy(() => import('./views/osc/shm.mdx'))),
      view('period', "4.3 Period Graphs", lazy(() => import('./views/osc/period.mdx'))),
      view('check', "4.4 Quick Check", lazy(() => import('./views/osc/check.mdx'))),
      view('problems', "4.5 Problems", lazy(() => import('./views/osc/problems.mdx'))),
      view('apps', "4.6 Applications", lazy(() => import('./views/osc/apps.mdx'))),
      view('springs', "4.7 Spring Combinations", lazy(() => import('./views/osc/springs.mdx'))),
      view('res', "4.8 Resonance Lab", lazy(() => import('./views/osc/res.mdx'))),
      view('damp', "4.9 Damping Lab", lazy(() => import('./views/osc/damp.mdx'))),
    ]),
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default lab;
