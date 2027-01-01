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

const FieldIntro = lazy(() => import('./views/field/intro.mdx'));
const FieldLines = lazy(() => import('./views/field/lines.mdx'));
const FieldPlates = lazy(() => import('./views/field/plates.mdx'));
const FieldMillikan = lazy(() => import('./views/field/millikan.mdx'));
const FieldCheck = lazy(() => import('./views/field/check.mdx'));
const FieldProblems = lazy(() => import('./views/field/problems.mdx'));
const FieldWorksheet = lazy(() => import('./views/field/worksheet.mdx'));

const DcIntro = lazy(() => import('./views/dc/intro.mdx'));
const DcMeters = lazy(() => import('./views/dc/meters.mdx'));
const DcRules = lazy(() => import('./views/dc/rules.mdx'));
const DcCircuit = lazy(() => import('./views/dc/circuit.mdx'));
const DcVi = lazy(() => import('./views/dc/vi.mdx'));
const DcDivider = lazy(() => import('./views/dc/divider.mdx'));
const DcClinic = lazy(() => import('./views/dc/clinic.mdx'));
const DcCheck = lazy(() => import('./views/dc/check.mdx'));
const DcProblems = lazy(() => import('./views/dc/problems.mdx'));
const DcWorksheet = lazy(() => import('./views/dc/worksheet.mdx'));

const MagIntro = lazy(() => import('./views/mag/intro.mdx'));
const MagFields = lazy(() => import('./views/mag/fields.mdx'));
const MagForce = lazy(() => import('./views/mag/force.mdx'));
const MagMotor = lazy(() => import('./views/mag/motor.mdx'));
const MagCheck = lazy(() => import('./views/mag/check.mdx'));
const MagProblems = lazy(() => import('./views/mag/problems.mdx'));
const MagWorksheet = lazy(() => import('./views/mag/worksheet.mdx'));

const InductIntro = lazy(() => import('./views/induct/intro.mdx'));
const InductRails = lazy(() => import('./views/induct/rails.mdx'));
const InductCompare = lazy(() => import('./views/induct/compare.mdx'));
const InductCoil = lazy(() => import('./views/induct/coil.mdx'));
const InductLoop = lazy(() => import('./views/induct/loop.mdx'));
const InductCheck = lazy(() => import('./views/induct/check.mdx'));
const InductProblems = lazy(() => import('./views/induct/problems.mdx'));
const InductWorksheet = lazy(() => import('./views/induct/worksheet.mdx'));

const definition: LabDefinition = {
  eyebrow: 'Physics Level 2',
  details: ['Electricity & electromagnetism', '6 credits', 'external exam'],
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
      id: 'field',
      title: 'ELECTRIC FIELDS',
      railLabel: 'Electric fields',
      color: { dark: '#5ee3ff', light: '#0b6f8a' },
      views: [
        { id: 'intro', title: 'Foundations', Content: FieldIntro },
        { id: 'lines', title: 'Field lines', Content: FieldLines },
        { id: 'plates', title: 'Parallel plates', Content: FieldPlates },
        { id: 'millikan', title: 'Floating charge', Content: FieldMillikan },
        { id: 'check', title: 'Quick check', Content: FieldCheck },
        { id: 'problems', title: 'Problems', Content: FieldProblems },
        { id: 'worksheet', title: 'Worksheets', Content: FieldWorksheet },
      ],
    },
    {
      id: 'dc',
      title: 'DC ELECTRICITY',
      railLabel: 'DC electricity',
      color: { dark: '#ffb547', light: '#c2410c' },
      views: [
        { id: 'intro', title: 'Foundations', Content: DcIntro },
        { id: 'meters', title: 'Measuring current and voltage', Content: DcMeters },
        { id: 'rules', title: 'Series and parallel rules', Content: DcRules },
        { id: 'circuit', title: 'Circuit lab', Content: DcCircuit },
        { id: 'vi', title: 'V–I graphs', Content: DcVi },
        { id: 'divider', title: 'Voltage divider', Content: DcDivider },
        { id: 'clinic', title: 'Clinic', Content: DcClinic },
        { id: 'check', title: 'Quick check', Content: DcCheck },
        { id: 'problems', title: 'Problems', Content: DcProblems },
        { id: 'worksheet', title: 'Worksheets', Content: DcWorksheet },
      ],
    },
    {
      id: 'mag',
      title: 'MAGNETISM',
      railLabel: 'Magnetism',
      color: { dark: '#c4a5ff', light: '#6d28d9' },
      views: [
        { id: 'intro', title: 'Foundations', Content: MagIntro },
        { id: 'fields', title: 'Fields around currents', Content: MagFields },
        { id: 'force', title: 'Magnetic force lab', Content: MagForce },
        { id: 'motor', title: 'Motor coil lab', Content: MagMotor },
        { id: 'check', title: 'Quick check', Content: MagCheck },
        { id: 'problems', title: 'Problems', Content: MagProblems },
        { id: 'worksheet', title: 'Worksheets', Content: MagWorksheet },
      ],
    },
    {
      id: 'induct',
      title: 'ELECTROMAGNETIC INDUCTION',
      railLabel: 'Electromagnetic induction',
      color: { dark: '#6ee7a0', light: '#15803d' },
      views: [
        { id: 'intro', title: 'Foundations', Content: InductIntro },
        { id: 'rails', title: 'Sliding rod lab', Content: InductRails },
        { id: 'compare', title: 'Motor or generator?', Content: InductCompare },
        { id: 'coil', title: 'Generator coil lab', Content: InductCoil },
        { id: 'loop', title: 'Loop through a field', Content: InductLoop },
        { id: 'check', title: 'Quick check', Content: InductCheck },
        { id: 'problems', title: 'Problems', Content: InductProblems },
        { id: 'worksheet', title: 'Worksheets', Content: InductWorksheet },
      ],
    },
  ],
  snapshot,
  loadSearchSources: () => loadSearchTexts(searchSources),
};

export default definition;
