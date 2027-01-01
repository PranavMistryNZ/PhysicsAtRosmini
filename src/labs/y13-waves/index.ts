import { lazy } from 'react';
import type { LabDefinition, LabTopic, LabView } from '../LabDefinition';
import { loadSearchTexts } from '../searchSources';
import { snapshot } from './storage';

const searchSources = import.meta.glob<string>('./views/**/*.mdx', { query: '?search', import: 'default' });

const view = (id: string, title: string, Content: LabView['Content']): LabView => ({ id, title, Content });

const topic = (id: string, title: string, railLabel: string, color: LabTopic['color'], views: LabTopic['views']): LabTopic => ({ id, title, railLabel, color, views });

const lab: LabDefinition = {
  eyebrow: 'AS91523 · Year 13 · External',
  details: ['Wave Systems', '4 credits', 'external exam'],
  topics: [
    topic('map', 'SUMMARY & COURSE MAP', 'Summary & course map', { dark: '#f2d16b', light: '#7a5c00' }, [
      view('scope', 'Summary', lazy(() => import('./views/map/scope.mdx'))),
      view('formulas', 'Formula Sheet', lazy(() => import('./views/map/formulas.mdx'))),
      view('terms', 'Key Terms', lazy(() => import('./views/map/terms.mdx'))),
      view('skills', 'Exam Skills', lazy(() => import('./views/map/skills.mdx'))),
      view('challenge', 'Mixed Challenge', lazy(() => import('./views/map/challenge.mdx'))),
      view('explain', 'Answer Practice', lazy(() => import('./views/map/explain.mdx'))),
      view('exam', 'Exam Set', lazy(() => import('./views/map/exam.mdx'))),
      view('worksheet', 'Worksheets', lazy(() => import('./views/map/worksheet.mdx'))),
    ]),
    topic('em', 'WAVE SYSTEMS & INTERFERENCE', 'Waves & interference', { dark: '#78d9f7', light: '#006987' }, [
      view('basics', 'Wave Foundations', lazy(() => import('./views/em/basics.mdx'))),
      view('intro', 'Light & Coherence', lazy(() => import('./views/em/intro.mdx'))),
      view('interference', 'Double Slit', lazy(() => import('./views/em/interference.mdx'))),
      view('grating', 'Grating', lazy(() => import('./views/em/grating.mdx'))),
      view('multi', 'Multi-slit', lazy(() => import('./views/em/multi.mdx'))),
      view('sound', 'Sound', lazy(() => import('./views/em/sound.mdx'))),
      view('clinic', 'Calc Clinic', lazy(() => import('./views/em/clinic.mdx'))),
      view('check', 'Quick Check', lazy(() => import('./views/em/check.mdx'))),
      view('problems', 'Problems', lazy(() => import('./views/em/problems.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/em/worksheet.mdx'))),
    ]),
    topic('standing', 'STANDING WAVES & MUSIC', 'Standing waves & music', { dark: '#f0a66a', light: '#9a4d00' }, [
      view('reflection', 'Reflection', lazy(() => import('./views/standing/reflection.mdx'))),
      view('harmonics', 'Harmonics & Patterns', lazy(() => import('./views/standing/harmonics.mdx'))),
      view('resonance', 'Resonance', lazy(() => import('./views/standing/resonance.mdx'))),
      view('beats', 'Beats', lazy(() => import('./views/standing/beats.mdx'))),
      view('check', 'Quick Check', lazy(() => import('./views/standing/check.mdx'))),
      view('problems', 'Problems', lazy(() => import('./views/standing/problems.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/standing/worksheet.mdx'))),
    ]),
    topic('doppler', 'DOPPLER EFFECT', 'Doppler', { dark: '#c5a2ff', light: '#68409a' }, [
      view('intro', 'Introduction', lazy(() => import('./views/doppler/intro.mdx'))),
      view('simulation', 'Simulation', lazy(() => import('./views/doppler/simulation.mdx'))),
      view('graph', 'Doppler Graphs', lazy(() => import('./views/doppler/graph.mdx'))),
      view('clinic', 'Calc Clinic', lazy(() => import('./views/doppler/clinic.mdx'))),
      view('check', 'Quick Check', lazy(() => import('./views/doppler/check.mdx'))),
      view('problems', 'Problems', lazy(() => import('./views/doppler/problems.mdx'))),
      view('beyond', 'Beyond the Exam', lazy(() => import('./views/doppler/beyond.mdx'))),
      view('worksheet', 'Worksheet', lazy(() => import('./views/doppler/worksheet.mdx'))),
    ]),
    topic('euler', 'BEYOND LEVEL 3: e^(iθ)', 'Beyond: e^(iθ)', { dark: '#5fd39a', light: '#1f7a4d' }, [
      view('intro', 'Meet i, e and π', lazy(() => import('./views/euler/intro.mdx'))),
      view('spiral', 'The e^(iθ) Spiral', lazy(() => import('./views/euler/spiral.mdx'))),
    ]),
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default lab;
