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
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default lab;
