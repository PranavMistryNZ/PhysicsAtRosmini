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
const Challenge = lazy(() => import('./views/map/challenge.mdx'));
const Worksheet = lazy(() => import('./views/map/worksheet.mdx'));

const AtomIntro = lazy(() => import('./views/atom/intro.mdx'));
const AtomFoil = lazy(() => import('./views/atom/foil.mdx'));
const AtomIsotopes = lazy(() => import('./views/atom/isotopes.mdx'));
const AtomCheck = lazy(() => import('./views/atom/check.mdx'));
const AtomProblems = lazy(() => import('./views/atom/problems.mdx'));
const AtomWorksheet = lazy(() => import('./views/atom/worksheet.mdx'));

const RadioIntro = lazy(() => import('./views/radio/intro.mdx'));
const RadioPen = lazy(() => import('./views/radio/pen.mdx'));
const RadioUses = lazy(() => import('./views/radio/uses.mdx'));
const RadioEquations = lazy(() => import('./views/radio/equations.mdx'));
const RadioHalfLife = lazy(() => import('./views/radio/halflife.mdx'));
const RadioGraph = lazy(() => import('./views/radio/graph.mdx'));
const RadioCheck = lazy(() => import('./views/radio/check.mdx'));
const RadioProblems = lazy(() => import('./views/radio/problems.mdx'));
const RadioWorksheet = lazy(() => import('./views/radio/worksheet.mdx'));

const EnergyIntro = lazy(() => import('./views/energy/intro.mdx'));
const EnergyChain = lazy(() => import('./views/energy/chain.mdx'));
const EnergyClinic = lazy(() => import('./views/energy/clinic.mdx'));
const EnergyBind = lazy(() => import('./views/energy/bind.mdx'));
const EnergyStation = lazy(() => import('./views/energy/station.mdx'));
const EnergyCheck = lazy(() => import('./views/energy/check.mdx'));
const EnergyProblems = lazy(() => import('./views/energy/problems.mdx'));
const EnergyWorksheet = lazy(() => import('./views/energy/worksheet.mdx'));

const definition: LabDefinition = {
  eyebrow: 'Physics Level 2',
  details: ['Atomic & nuclear physics', '3 credits', 'internal'],
  topics: [
    {
      id: 'map',
      title: 'SUMMARY & COURSE MAP',
      railLabel: 'Summary & course map',
      color: { dark: '#ff4d58', light: '#1d4ed8' },
      views: [
        { id: 'summary', title: 'Summary', Content: Summary },
        { id: 'scope', title: 'Course map', Content: Scope },
        { id: 'formulas', title: 'Formula & data sheet', Content: Formulas },
        { id: 'terms', title: 'Key terms', Content: Terms },
        { id: 'skills', title: 'Assessment skills', Content: Skills },
        { id: 'challenge', title: 'Mixed challenge', Content: Challenge },
        { id: 'worksheet', title: 'Worksheets', Content: Worksheet },
      ],
    },
    {
      id: 'atom',
      title: 'ATOMIC STRUCTURE',
      railLabel: 'Atomic structure',
      color: { dark: '#5ee3ff', light: '#0b6f8a' },
      views: [
        { id: 'intro', title: 'Foundations', Content: AtomIntro },
        { id: 'foil', title: 'Gold foil lab', Content: AtomFoil },
        { id: 'isotopes', title: 'Isotope builder', Content: AtomIsotopes },
        { id: 'check', title: 'Quick check', Content: AtomCheck },
        { id: 'problems', title: 'Problems', Content: AtomProblems },
        { id: 'worksheet', title: 'Worksheets', Content: AtomWorksheet },
      ],
    },
    {
      id: 'radio',
      title: 'RADIOACTIVITY',
      railLabel: 'Radioactivity',
      color: { dark: '#ffb547', light: '#c2410c' },
      views: [
        { id: 'intro', title: 'Foundations', Content: RadioIntro },
        { id: 'pen', title: 'Radiation lab', Content: RadioPen },
        { id: 'uses', title: 'Uses and detection', Content: RadioUses },
        { id: 'equations', title: 'Decay equations', Content: RadioEquations },
        { id: 'halflife', title: 'Half-life lab', Content: RadioHalfLife },
        { id: 'graph', title: 'Half-life graph reader', Content: RadioGraph },
        { id: 'check', title: 'Quick check', Content: RadioCheck },
        { id: 'problems', title: 'Problems', Content: RadioProblems },
        { id: 'worksheet', title: 'Worksheets', Content: RadioWorksheet },
      ],
    },
    {
      id: 'energy',
      title: 'NUCLEAR ENERGY',
      railLabel: 'Nuclear energy',
      color: { dark: '#c4a5ff', light: '#6d28d9' },
      views: [
        { id: 'intro', title: 'Foundations', Content: EnergyIntro },
        { id: 'chain', title: 'Chain reaction lab', Content: EnergyChain },
        { id: 'clinic', title: 'Clinic', Content: EnergyClinic },
        { id: 'bind', title: 'Binding energy lab', Content: EnergyBind },
        { id: 'station', title: 'Power station lab', Content: EnergyStation },
        { id: 'check', title: 'Quick check', Content: EnergyCheck },
        { id: 'problems', title: 'Problems', Content: EnergyProblems },
        { id: 'worksheet', title: 'Worksheets', Content: EnergyWorksheet },
      ],
    },
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default definition;
