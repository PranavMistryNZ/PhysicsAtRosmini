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
    topic('em', 'WAVE SYSTEMS & INTERFERENCE', 'Waves & interference', { dark: '#78d9f7', light: '#006987' }, [
      view('basics', '1.1 Wave Foundations', lazy(() => import('./views/em/basics.mdx'))),
      view('intro', '1.2 Light & Coherence', lazy(() => import('./views/em/intro.mdx'))),
      view('interference', '1.3 Double Slit', lazy(() => import('./views/em/interference.mdx'))),
      view('grating', '1.4 Grating', lazy(() => import('./views/em/grating.mdx'))),
      view('multi', '1.5 Multi-slit', lazy(() => import('./views/em/multi.mdx'))),
      view('sound', '1.6 Sound', lazy(() => import('./views/em/sound.mdx'))),
      view('clinic', '1.7 Calc Clinic', lazy(() => import('./views/em/clinic.mdx'))),
      view('check', '1.8 Quick Check', lazy(() => import('./views/em/check.mdx'))),
      view('problems', '1.9 Problems', lazy(() => import('./views/em/problems.mdx'))),
    ]),
    topic('standing', 'STANDING WAVES & MUSIC', 'Standing waves & music', { dark: '#f0a66a', light: '#9a4d00' }, [
      view('reflection', '2.1 Reflection', lazy(() => import('./views/standing/reflection.mdx'))),
      view('harmonics', '2.2 Harmonics & Patterns', lazy(() => import('./views/standing/harmonics.mdx'))),
      view('resonance', '2.3 Resonance', lazy(() => import('./views/standing/resonance.mdx'))),
      view('beats', '2.4 Beats', lazy(() => import('./views/standing/beats.mdx'))),
      view('check', '2.5 Quick Check', lazy(() => import('./views/standing/check.mdx'))),
      view('problems', '2.6 Problems', lazy(() => import('./views/standing/problems.mdx'))),
    ]),
    topic('doppler', 'DOPPLER EFFECT', 'Doppler', { dark: '#c5a2ff', light: '#68409a' }, [
      view('intro', '3.1 Introduction', lazy(() => import('./views/doppler/intro.mdx'))),
      view('simulation', '3.2 Simulation', lazy(() => import('./views/doppler/simulation.mdx'))),
      view('graph', '3.3 Doppler Graphs', lazy(() => import('./views/doppler/graph.mdx'))),
      view('clinic', '3.4 Calc Clinic', lazy(() => import('./views/doppler/clinic.mdx'))),
      view('check', '3.5 Quick Check', lazy(() => import('./views/doppler/check.mdx'))),
      view('problems', '3.6 Problems', lazy(() => import('./views/doppler/problems.mdx'))),
    ]),
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default lab;
