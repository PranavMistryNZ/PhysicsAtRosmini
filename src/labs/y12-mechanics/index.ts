import { lazy } from 'react';
import { subscribe } from '../../progress/storage';
import type { LabDefinition } from '../LabDefinition';
import { loadSearchTexts } from '../searchSources';
import { migrateRatings, snapshot } from './storage';

const searchSources = import.meta.glob<string>('./views/**/*.mdx', { query: '?search', import: 'default' });

const MapSummary = lazy(() => import('./views/map/summary.mdx'));
const MapSkills = lazy(() => import('./views/map/skills.mdx'));
const MapFormulas = lazy(() => import('./views/map/formulas.mdx'));
const MapTerms = lazy(() => import('./views/map/terms.mdx'));
const MapRearrange = lazy(() => import('./views/map/rearrange.mdx'));
const MapChallenge = lazy(() => import('./views/map/challenge.mdx'));
const MapExplain = lazy(() => import('./views/map/explain.mdx'));
const MapExam = lazy(() => import('./views/map/exam.mdx'));
const MapWorksheet = lazy(() => import('./views/map/worksheet.mdx'));
const LaunchVectors = lazy(() => import('./views/launch/vectors.mdx'));
const LaunchIntro = lazy(() => import('./views/launch/intro.mdx'));
const LaunchGraphs = lazy(() => import('./views/launch/graphs.mdx'));
const LaunchVertical = lazy(() => import('./views/launch/vertical.mdx'));
const LaunchStopping = lazy(() => import('./views/launch/stopping.mdx'));
const LaunchProjectiles = lazy(() => import('./views/launch/projectiles.mdx'));
const LaunchPractice = lazy(() => import('./views/launch/practice.mdx'));
const LaunchWorksheet = lazy(() => import('./views/launch/worksheet.mdx'));
const ThrustWorksheet = lazy(() => import('./views/thrust/worksheet.mdx'));
const OrbitWorksheet = lazy(() => import('./views/orbit/worksheet.mdx'));
const DockWorksheet = lazy(() => import('./views/dock/worksheet.mdx'));
const ThrustIntro = lazy(() => import('./views/thrust/intro.mdx'));
const ThrustForces = lazy(() => import('./views/thrust/forces.mdx'));
const ThrustTorque = lazy(() => import('./views/thrust/torque.mdx'));
const ThrustSprings = lazy(() => import('./views/thrust/springs.mdx'));
const ThrustPracticals = lazy(() => import('./views/thrust/practicals.mdx'));
const ThrustPractice = lazy(() => import('./views/thrust/practice.mdx'));
const OrbitIntro = lazy(() => import('./views/orbit/intro.mdx'));
const OrbitLab = lazy(() => import('./views/orbit/lab.mdx'));
const OrbitDerive = lazy(() => import('./views/orbit/derive.mdx'));
const OrbitPractical = lazy(() => import('./views/orbit/practical.mdx'));
const OrbitPractice = lazy(() => import('./views/orbit/practice.mdx'));
const DockIntro = lazy(() => import('./views/dock/intro.mdx'));
const DockCollide = lazy(() => import('./views/dock/collide.mdx'));
const DockEnergy = lazy(() => import('./views/dock/energy.mdx'));
const DockPractice = lazy(() => import('./views/dock/practice.mdx'));

/** Ratings move to the new topic order before any part of the lab reads them, and again after a progress code loads old ones. */
migrateRatings();
subscribe(migrateRatings);

const definition: LabDefinition = {
  eyebrow: 'Physics Level 2',
  details: ['Mechanics', '6 credits', 'external'],
  topics: [
    {
      id: 'map',
      title: 'SUMMARY & COURSE MAP',
      railLabel: 'Summary & course map',
      color: { dark: '#ff4d58', light: '#1d4ed8' },
      views: [
        { id: 'summary', title: 'Summary', Content: MapSummary },
        { id: 'formulas', title: 'Formula sheet', Content: MapFormulas },
        { id: 'terms', title: 'Key terms', Content: MapTerms },
        { id: 'rearrange', title: 'Rearranging formulae', Content: MapRearrange },
        { id: 'skills', title: 'Exam skills & numbers', Content: MapSkills },
        { id: 'challenge', title: 'Mixed challenge', Content: MapChallenge },
        { id: 'explain', title: 'Answer practice', Content: MapExplain },
        { id: 'exam', title: 'Exam set', Content: MapExam },
        { id: 'worksheet', title: 'Worksheets', Content: MapWorksheet },
      ],
    },
    {
      id: 'launch',
      title: 'VECTORS, MOTION & PROJECTILES',
      railLabel: 'Vectors, motion & projectiles',
      color: { dark: '#5ee3ff', light: '#0b6f8a' },
      views: [
        { id: 'vectors', title: 'Vectors', Content: LaunchVectors },
        { id: 'intro', title: 'Motion foundations', Content: LaunchIntro },
        { id: 'graphs', title: 'Graphs', Content: LaunchGraphs },
        { id: 'vertical', title: 'Vertical motion', Content: LaunchVertical },
        { id: 'stopping', title: 'Stopping distance', Content: LaunchStopping },
        { id: 'projectiles', title: 'Projectiles', Content: LaunchProjectiles },
        { id: 'practice', title: 'Practice', Content: LaunchPractice },
        { id: 'worksheet', title: 'Worksheet', Content: LaunchWorksheet },
      ],
    },
    {
      id: 'thrust',
      title: 'FORCES, TORQUE & SPRINGS',
      railLabel: 'Forces, torque & springs',
      color: { dark: '#c4a5ff', light: '#6d28d9' },
      views: [
        { id: 'intro', title: 'Foundations', Content: ThrustIntro },
        { id: 'forces', title: 'Forces', Content: ThrustForces },
        { id: 'torque', title: 'Torque & balance', Content: ThrustTorque },
        { id: 'springs', title: 'Springs', Content: ThrustSprings },
        { id: 'practicals', title: 'Practicals', Content: ThrustPracticals },
        { id: 'practice', title: 'Practice', Content: ThrustPractice },
        { id: 'worksheet', title: 'Worksheet', Content: ThrustWorksheet },
      ],
    },
    {
      id: 'orbit',
      title: 'CIRCULAR MOTION',
      railLabel: 'Circular motion',
      color: { dark: '#78d9f7', light: '#0b6e8f' },
      views: [
        { id: 'intro', title: 'Foundations', Content: OrbitIntro },
        { id: 'lab', title: 'Centripetal force', Content: OrbitLab },
        { id: 'derive', title: 'Derivation', Content: OrbitDerive },
        { id: 'practical', title: 'Practical', Content: OrbitPractical },
        { id: 'practice', title: 'Practice', Content: OrbitPractice },
        { id: 'worksheet', title: 'Worksheet', Content: OrbitWorksheet },
      ],
    },
    {
      id: 'dock',
      title: 'MOMENTUM, ENERGY & POWER',
      railLabel: 'Momentum, energy & power',
      color: { dark: '#ff7eb3', light: '#db2777' },
      views: [
        { id: 'intro', title: 'Foundations', Content: DockIntro },
        { id: 'collide', title: 'Collisions & impulse', Content: DockCollide },
        { id: 'energy', title: 'Energy & power', Content: DockEnergy },
        { id: 'practice', title: 'Practice', Content: DockPractice },
        { id: 'worksheet', title: 'Worksheet', Content: DockWorksheet },
      ],
    },
  ],
  moved: {
    'map/numbers': 'map/skills',
    'launch/clinic': 'launch/practice',
    'launch/check': 'launch/practice',
    'launch/problems': 'launch/practice',
    vec: 'launch/vectors',
    'vec/intro': 'launch/vectors',
    'vec/lab': 'launch/vectors',
    'vec/relvel': 'launch/vectors',
    'vec/check': 'launch/practice',
    'vec/problems': 'launch/practice',
    proj: 'launch/projectiles',
    'proj/intro': 'launch/projectiles',
    'proj/lab': 'launch/projectiles',
    'proj/check': 'launch/practice',
    'proj/problems': 'launch/practice',
    'thrust/newton': 'thrust/forces',
    'thrust/vectors': 'thrust/forces',
    'thrust/ramp': 'thrust/forces',
    'thrust/lift': 'thrust/forces',
    'thrust/bridges': 'thrust/torque',
    'thrust/check': 'thrust/practice',
    'thrust/problems': 'thrust/practice',
    'orbit/clinic': 'orbit/practice',
    'orbit/check': 'orbit/practice',
    'orbit/problems': 'orbit/practice',
    'dock/impulse': 'dock/collide',
    'dock/check': 'dock/practice',
    'dock/problems': 'dock/practice',
    fuel: 'dock/energy',
    'fuel/intro': 'dock/intro',
    'fuel/lab': 'dock/energy',
    'fuel/launcher': 'dock/energy',
    'fuel/power': 'dock/energy',
    'fuel/clinic': 'dock/practice',
    'fuel/check': 'dock/practice',
    'fuel/problems': 'dock/practice',
  },
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default definition;
