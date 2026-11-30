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
const MapNumbers = lazy(() => import('./views/map/numbers.mdx'));
const MapChallenge = lazy(() => import('./views/map/challenge.mdx'));
const MapExplain = lazy(() => import('./views/map/explain.mdx'));
const MapExam = lazy(() => import('./views/map/exam.mdx'));
const LaunchIntro = lazy(() => import('./views/launch/intro.mdx'));
const LaunchGraphs = lazy(() => import('./views/launch/graphs.mdx'));
const LaunchVertical = lazy(() => import('./views/launch/vertical.mdx'));
const LaunchStopping = lazy(() => import('./views/launch/stopping.mdx'));
const LaunchClinic = lazy(() => import('./views/launch/clinic.mdx'));
const LaunchCheck = lazy(() => import('./views/launch/check.mdx'));
const LaunchProblems = lazy(() => import('./views/launch/problems.mdx'));
const VecIntro = lazy(() => import('./views/vec/intro.mdx'));
const VecLab = lazy(() => import('./views/vec/lab.mdx'));
const VecRelvel = lazy(() => import('./views/vec/relvel.mdx'));
const VecCheck = lazy(() => import('./views/vec/check.mdx'));
const ThrustIntro = lazy(() => import('./views/thrust/intro.mdx'));
const ThrustNewton = lazy(() => import('./views/thrust/newton.mdx'));
const ThrustVectors = lazy(() => import('./views/thrust/vectors.mdx'));
const ThrustRamp = lazy(() => import('./views/thrust/ramp.mdx'));
const ThrustLift = lazy(() => import('./views/thrust/lift.mdx'));
const ThrustTorque = lazy(() => import('./views/thrust/torque.mdx'));
const ThrustBridges = lazy(() => import('./views/thrust/bridges.mdx'));
const ThrustSprings = lazy(() => import('./views/thrust/springs.mdx'));
const ThrustPracticals = lazy(() => import('./views/thrust/practicals.mdx'));
const ThrustCheck = lazy(() => import('./views/thrust/check.mdx'));
const ThrustProblems = lazy(() => import('./views/thrust/problems.mdx'));
const DockIntro = lazy(() => import('./views/dock/intro.mdx'));
const DockCollide = lazy(() => import('./views/dock/collide.mdx'));
const DockImpulse = lazy(() => import('./views/dock/impulse.mdx'));
const DockCheck = lazy(() => import('./views/dock/check.mdx'));
const DockProblems = lazy(() => import('./views/dock/problems.mdx'));
const ProjIntro = lazy(() => import('./views/proj/intro.mdx'));
const ProjLab = lazy(() => import('./views/proj/lab.mdx'));
const ProjCheck = lazy(() => import('./views/proj/check.mdx'));
const ProjProblems = lazy(() => import('./views/proj/problems.mdx'));
const OrbitIntro = lazy(() => import('./views/orbit/intro.mdx'));
const OrbitLab = lazy(() => import('./views/orbit/lab.mdx'));
const OrbitDerive = lazy(() => import('./views/orbit/derive.mdx'));
const OrbitPractical = lazy(() => import('./views/orbit/practical.mdx'));
const OrbitClinic = lazy(() => import('./views/orbit/clinic.mdx'));
const OrbitCheck = lazy(() => import('./views/orbit/check.mdx'));
const OrbitProblems = lazy(() => import('./views/orbit/problems.mdx'));
const FuelIntro = lazy(() => import('./views/fuel/intro.mdx'));
const FuelLab = lazy(() => import('./views/fuel/lab.mdx'));
const FuelLauncher = lazy(() => import('./views/fuel/launcher.mdx'));
const FuelPower = lazy(() => import('./views/fuel/power.mdx'));
const FuelClinic = lazy(() => import('./views/fuel/clinic.mdx'));
const FuelCheck = lazy(() => import('./views/fuel/check.mdx'));
const FuelProblems = lazy(() => import('./views/fuel/problems.mdx'));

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
        { id: 'skills', title: 'Exam skills', Content: MapSkills },
        { id: 'formulas', title: 'Formula sheet', Content: MapFormulas },
        { id: 'terms', title: 'Key terms', Content: MapTerms },
        { id: 'rearrange', title: 'Rearranging formulae', Content: MapRearrange },
        { id: 'numbers', title: 'Numbers & units', Content: MapNumbers },
        { id: 'challenge', title: 'Mixed challenge', Content: MapChallenge },
        { id: 'explain', title: 'Answer practice', Content: MapExplain },
        { id: 'exam', title: 'Exam set', Content: MapExam },
      ],
    },
    {
      id: 'launch',
      title: 'MOTION',
      railLabel: 'Motion',
      color: { dark: '#5ee3ff', light: '#0b6f8a' },
      views: [
        { id: 'intro', title: 'Foundations', Content: LaunchIntro },
        { id: 'graphs', title: 'Graphs', Content: LaunchGraphs },
        { id: 'vertical', title: 'Vertical motion', Content: LaunchVertical },
        { id: 'stopping', title: 'Stopping distance', Content: LaunchStopping },
        { id: 'clinic', title: 'Clinic', Content: LaunchClinic },
        { id: 'check', title: 'Quick check', Content: LaunchCheck },
        { id: 'problems', title: 'Problems', Content: LaunchProblems },
      ],
    },
    {
      id: 'vec',
      title: 'VECTORS & RELATIVE MOTION',
      railLabel: 'Vectors & relative motion',
      color: { dark: '#ffb547', light: '#c2410c' },
      views: [
        { id: 'intro', title: 'Foundations', Content: VecIntro },
        { id: 'lab', title: 'Vector lab', Content: VecLab },
        { id: 'relvel', title: 'Relative velocity', Content: VecRelvel },
        { id: 'check', title: 'Quick check', Content: VecCheck },
      ],
    },
    {
      id: 'thrust',
      title: 'FORCES, TORQUE & SPRINGS',
      railLabel: 'Forces, torque & springs',
      color: { dark: '#c4a5ff', light: '#6d28d9' },
      views: [
        { id: 'intro', title: 'Foundations', Content: ThrustIntro },
        { id: 'newton', title: 'Newton\'s 2nd law', Content: ThrustNewton },
        { id: 'vectors', title: 'Vectors', Content: ThrustVectors },
        { id: 'ramp', title: 'Ramp', Content: ThrustRamp },
        { id: 'lift', title: 'Lift', Content: ThrustLift },
        { id: 'torque', title: 'Torque', Content: ThrustTorque },
        { id: 'bridges', title: 'Bridges & seesaws', Content: ThrustBridges },
        { id: 'springs', title: 'Springs', Content: ThrustSprings },
        { id: 'practicals', title: 'Practicals', Content: ThrustPracticals },
        { id: 'check', title: 'Quick check', Content: ThrustCheck },
        { id: 'problems', title: 'Problems', Content: ThrustProblems },
      ],
    },
    {
      id: 'dock',
      title: 'MOMENTUM & IMPULSE',
      railLabel: 'Momentum & impulse',
      color: { dark: '#ff7eb3', light: '#db2777' },
      views: [
        { id: 'intro', title: 'Foundations', Content: DockIntro },
        { id: 'collide', title: 'Collisions', Content: DockCollide },
        { id: 'impulse', title: 'Impulse', Content: DockImpulse },
        { id: 'check', title: 'Quick check', Content: DockCheck },
        { id: 'problems', title: 'Problems', Content: DockProblems },
      ],
    },
    {
      id: 'proj',
      title: 'PROJECTILE MOTION',
      railLabel: 'Projectile motion',
      color: { dark: '#4ade80', light: '#15803d' },
      views: [
        { id: 'intro', title: 'Foundations', Content: ProjIntro },
        { id: 'lab', title: 'Projectile lab', Content: ProjLab },
        { id: 'check', title: 'Quick check', Content: ProjCheck },
        { id: 'problems', title: 'Problems', Content: ProjProblems },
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
        { id: 'clinic', title: 'Clinic', Content: OrbitClinic },
        { id: 'check', title: 'Quick check', Content: OrbitCheck },
        { id: 'problems', title: 'Problems', Content: OrbitProblems },
      ],
    },
    {
      id: 'fuel',
      title: 'WORK, ENERGY & POWER',
      railLabel: 'Work, energy & power',
      color: { dark: '#f2d16b', light: '#8a6a00' },
      views: [
        { id: 'intro', title: 'Foundations', Content: FuelIntro },
        { id: 'lab', title: 'Energy track', Content: FuelLab },
        { id: 'launcher', title: 'Spring launcher', Content: FuelLauncher },
        { id: 'power', title: 'Work & power', Content: FuelPower },
        { id: 'clinic', title: 'Clinic', Content: FuelClinic },
        { id: 'check', title: 'Quick check', Content: FuelCheck },
        { id: 'problems', title: 'Problems', Content: FuelProblems },
      ],
    },
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default definition;
