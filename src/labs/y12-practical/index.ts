import { lazy } from 'react';
import type { LabDefinition } from '../LabDefinition';
import { loadSearchTexts } from '../searchSources';
import { snapshot } from './storage';

const searchSources = import.meta.glob<string>('./views/**/*.mdx', { query: '?search', import: 'default' });

const Summary = lazy(() => import('./views/map/summary.mdx'));
const Scope = lazy(() => import('./views/map/scope.mdx'));
const Standard = lazy(() => import('./views/map/standard.mdx'));
const Rearrange = lazy(() => import('./views/map/rearrange.mdx'));
const Challenge = lazy(() => import('./views/map/challenge.mdx'));
const Terms = lazy(() => import('./views/map/terms.mdx'));

const ErrIntro = lazy(() => import('./views/err/intro.mdx'));
const ErrCheck = lazy(() => import('./views/err/check.mdx'));

const LinIntro = lazy(() => import('./views/lin/intro.mdx'));
const LinPlotter = lazy(() => import('./views/lin/plotter.mdx'));
const LinProblems = lazy(() => import('./views/lin/problems.mdx'));
const LinSnell = lazy(() => import('./views/lin/snell.mdx'));

const NonlinTrolley = lazy(() => import('./views/nonlin/trolley.mdx'));
const NonlinLinearise = lazy(() => import('./views/nonlin/linearise.mdx'));
const NonlinShapes = lazy(() => import('./views/nonlin/shapes.mdx'));
const NonlinExperiment = lazy(() => import('./views/nonlin/experiment.mdx'));
const NonlinRange = lazy(() => import('./views/nonlin/range.mdx'));
const NonlinGraphs = lazy(() => import('./views/nonlin/graphs.mdx'));
const NonlinProblems = lazy(() => import('./views/nonlin/problems.mdx'));
const NonlinWriteup = lazy(() => import('./views/nonlin/writeup.mdx'));
const NonlinCheck = lazy(() => import('./views/nonlin/check.mdx'));

const HwLight = lazy(() => import('./views/hw/light.mdx'));
const HwBung = lazy(() => import('./views/hw/bung.mdx'));
const HwRevision = lazy(() => import('./views/hw/revision.mdx'));
const HwExcel = lazy(() => import('./views/hw/excel.mdx'));
const HwPole = lazy(() => import('./views/hw/pole.mdx'));

const definition: LabDefinition = {
  eyebrow: 'Physics Level 2',
  details: ['Practical investigation · AS91168', '4 credits', 'internal'],
  topics: [
    {
      id: 'map',
      title: 'STEP BY STEP & THE STANDARD',
      railLabel: 'Step by step & the standard',
      color: { dark: '#ff4d58', light: '#1d4ed8' },
      views: [
        { id: 'summary', title: 'Step by step', Content: Summary },
        { id: 'scope', title: 'Course map', Content: Scope },
        { id: 'standard', title: 'Standard & mark sheet', Content: Standard },
        { id: 'rearrange', title: 'Rearranging formulae', Content: Rearrange },
        { id: 'challenge', title: 'Mixed challenge', Content: Challenge },
        { id: 'terms', title: 'Key terms', Content: Terms },
      ],
    },
    {
      id: 'err',
      title: 'VARIABLES & UNCERTAINTIES',
      railLabel: 'Variables & uncertainties',
      color: { dark: '#5ee3ff', light: '#0b6f8a' },
      views: [
        { id: 'intro', title: 'Foundations', Content: ErrIntro },
        { id: 'check', title: 'Quick check', Content: ErrCheck },
      ],
    },
    {
      id: 'lin',
      title: 'LINEAR DATA',
      railLabel: 'Linear data',
      color: { dark: '#ffb547', light: '#c2410c' },
      views: [
        { id: 'intro', title: 'Foundations', Content: LinIntro },
        { id: 'plotter', title: 'Graph plotter', Content: LinPlotter },
        { id: 'problems', title: 'Practice', Content: LinProblems },
        { id: 'snell', title: "Snell's law experiment", Content: LinSnell },
      ],
    },
    {
      id: 'nonlin',
      title: 'NON-LINEAR DATA',
      railLabel: 'Non-linear data',
      color: { dark: '#c4a5ff', light: '#6d28d9' },
      views: [
        { id: 'trolley', title: 'Rolling trolley experiment', Content: NonlinTrolley },
        { id: 'linearise', title: 'Linearising', Content: NonlinLinearise },
        { id: 'shapes', title: 'Shape matcher', Content: NonlinShapes },
        { id: 'experiment', title: 'Run the experiment', Content: NonlinExperiment },
        { id: 'range', title: 'Range trap', Content: NonlinRange },
        { id: 'graphs', title: 'Graph practice', Content: NonlinGraphs },
        { id: 'problems', title: 'Practice', Content: NonlinProblems },
        { id: 'writeup', title: 'Writing it up', Content: NonlinWriteup },
        { id: 'check', title: 'Quick check', Content: NonlinCheck },
      ],
    },
    {
      id: 'hw',
      title: 'HOMEWORK & REVISION',
      railLabel: 'Homework & revision',
      color: { dark: '#7ee787', light: '#15803d' },
      views: [
        { id: 'light', title: 'Homework 1', Content: HwLight },
        { id: 'bung', title: 'Homework 2', Content: HwBung },
        { id: 'revision', title: 'Revision tasks', Content: HwRevision },
        { id: 'excel', title: 'Excellence skills', Content: HwExcel },
        { id: 'pole', title: 'Pole vaulter task', Content: HwPole },
      ],
    },
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default definition;
