import { lazy } from 'react';
import type { LabDefinition } from '../LabDefinition';
import { loadSearchTexts } from '../searchSources';
import { snapshot } from './storage';

const searchSources = import.meta.glob<string>('./views/**/*.mdx', { query: '?search', import: 'default' });

const Summary = lazy(() => import('./views/map/summary.mdx'));
const Scope = lazy(() => import('./views/map/scope.mdx'));
const Skills = lazy(() => import('./views/map/skills.mdx'));
const Formulas = lazy(() => import('./views/map/formulas.mdx'));
const Terms = lazy(() => import('./views/map/terms.mdx'));
const Rearrange = lazy(() => import('./views/map/rearrange.mdx'));
const Challenge = lazy(() => import('./views/map/challenge.mdx'));
const Explain = lazy(() => import('./views/map/explain.mdx'));
const Exam = lazy(() => import('./views/map/exam.mdx'));
const Worksheet = lazy(() => import('./views/map/worksheet.mdx'));

const WaveIntro = lazy(() => import('./views/wave/intro.mdx'));
const WaveMachine = lazy(() => import('./views/wave/machine.mdx'));
const WaveRipple = lazy(() => import('./views/wave/ripple.mdx'));
const WaveInterfere = lazy(() => import('./views/wave/interfere.mdx'));
const WaveRefract = lazy(() => import('./views/wave/refract.mdx'));
const WavePulses = lazy(() => import('./views/wave/pulses.mdx'));
const WaveStanding = lazy(() => import('./views/wave/standing.mdx'));
const WaveCheck = lazy(() => import('./views/wave/check.mdx'));
const WaveProblems = lazy(() => import('./views/wave/problems.mdx'));
const WaveWorksheet = lazy(() => import('./views/wave/worksheet.mdx'));

const MirrorIntro = lazy(() => import('./views/mirror/intro.mdx'));
const MirrorBench = lazy(() => import('./views/mirror/bench.mdx'));
const MirrorCheck = lazy(() => import('./views/mirror/check.mdx'));
const MirrorProblems = lazy(() => import('./views/mirror/problems.mdx'));
const MirrorWorksheet = lazy(() => import('./views/mirror/worksheet.mdx'));

const RefrIntro = lazy(() => import('./views/refr/intro.mdx'));
const RefrSnell = lazy(() => import('./views/refr/snell.mdx'));
const RefrLens = lazy(() => import('./views/refr/lens.mdx'));
const RefrDraw = lazy(() => import('./views/refr/draw.mdx'));
const RefrDispersion = lazy(() => import('./views/refr/dispersion.mdx'));
const RefrCheck = lazy(() => import('./views/refr/check.mdx'));
const RefrProblems = lazy(() => import('./views/refr/problems.mdx'));
const RefrWorksheet = lazy(() => import('./views/refr/worksheet.mdx'));

const definition: LabDefinition = {
  eyebrow: 'Physics Level 2',
  details: ['Waves', '4 credits', 'external exam'],
  topics: [
    {
      id: 'map',
      title: 'SUMMARY & COURSE MAP',
      railLabel: 'Summary & course map',
      color: { dark: '#ff4d58', light: '#1d4ed8' },
      views: [
        { id: 'summary', title: 'Summary', Content: Summary },
        { id: 'scope', title: 'Course map', Content: Scope },
        { id: 'formulas', title: 'Formula sheet', Content: Formulas },
        { id: 'terms', title: 'Key terms', Content: Terms },
        { id: 'rearrange', title: 'Rearranging formulae', Content: Rearrange },
        { id: 'skills', title: 'Exam skills', Content: Skills },
        { id: 'challenge', title: 'Mixed challenge', Content: Challenge },
        { id: 'explain', title: 'Answer practice', Content: Explain },
        { id: 'exam', title: 'Exam set', Content: Exam },
        { id: 'worksheet', title: 'Worksheets', Content: Worksheet },
      ],
    },
    {
      id: 'wave',
      title: 'WAVES',
      railLabel: 'Waves',
      color: { dark: '#5ee3ff', light: '#0b6f8a' },
      views: [
        { id: 'intro', title: 'Foundations', Content: WaveIntro },
        { id: 'machine', title: 'Wave machine', Content: WaveMachine },
        { id: 'ripple', title: 'Ripple tank', Content: WaveRipple },
        { id: 'interfere', title: 'Explaining interference', Content: WaveInterfere },
        { id: 'refract', title: 'Wavefront refraction lab', Content: WaveRefract },
        { id: 'pulses', title: 'Pulses lab', Content: WavePulses },
        { id: 'standing', title: 'Standing waves lab', Content: WaveStanding },
        { id: 'check', title: 'Quick check', Content: WaveCheck },
        { id: 'problems', title: 'Problems', Content: WaveProblems },
        { id: 'worksheet', title: 'Worksheet', Content: WaveWorksheet },
      ],
    },
    {
      id: 'mirror',
      title: 'REFLECTION OF LIGHT',
      railLabel: 'Reflection of light',
      color: { dark: '#ffb547', light: '#c2410c' },
      views: [
        { id: 'intro', title: 'Foundations', Content: MirrorIntro },
        { id: 'bench', title: 'Mirror lab', Content: MirrorBench },
        { id: 'check', title: 'Quick check', Content: MirrorCheck },
        { id: 'problems', title: 'Problems', Content: MirrorProblems },
        { id: 'worksheet', title: 'Worksheet', Content: MirrorWorksheet },
      ],
    },
    {
      id: 'refr',
      title: 'REFRACTION',
      railLabel: 'Refraction',
      color: { dark: '#c4a5ff', light: '#6d28d9' },
      views: [
        { id: 'intro', title: 'Foundations', Content: RefrIntro },
        { id: 'snell', title: "Snell's law lab", Content: RefrSnell },
        { id: 'lens', title: 'Lens lab', Content: RefrLens },
        { id: 'draw', title: 'Draw the rays', Content: RefrDraw },
        { id: 'dispersion', title: 'Dispersion prism lab', Content: RefrDispersion },
        { id: 'check', title: 'Quick check', Content: RefrCheck },
        { id: 'problems', title: 'Problems', Content: RefrProblems },
        { id: 'worksheet', title: 'Worksheet', Content: RefrWorksheet },
      ],
    },
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default definition;
