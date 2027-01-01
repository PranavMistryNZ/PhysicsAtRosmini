import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from '../../../components/content/MathText';
import type { WorksheetQuestion } from '../../../components/content/worksheet/worksheet';
import { seeded } from '../../../simulation/random';
import { texNumber } from '../../../simulation/texNumber';
import { atomTemplates } from './atomTemplates';
import { nuclearTemplates } from './nuclearTemplates';
import { photoelectricTemplates } from './photoelectricTemplates';

const TEMPLATES = [...photoelectricTemplates, ...atomTemplates, ...nuclearTemplates];
const SEEDS = Array.from({ length: 40 }, (_, seed) => seed);

const questionsFor = (template: (typeof TEMPLATES)[number]) => SEEDS.map((seed) => template(seeded(seed)));

const allText = (question: WorksheetQuestion) => [question.context, ...question.parts.flatMap((part) => [part.question, part.model]), ...question.points.map((point) => point.text)];

describe('Y13 Modern Physics worksheet templates', () => {
  it.each(TEMPLATES.map((template) => [template.name, template] as const))('%s typesets every string it makes', (_name, template) => {
    for (const question of questionsFor(template)) {
      for (const text of allText(question)) expect(() => render(<MathText>{text}</MathText>)).not.toThrow();
    }
  });

  it.each(TEMPLATES.map((template) => [template.name, template] as const))('%s gives two Achieved, two Merit and an Excellence point, and a described diagram', (_name, template) => {
    const question = template(seeded(1));
    const levels = question.points.map((point) => point.level);

    expect(levels.filter((level) => level === 'A')).toHaveLength(2);
    expect(levels.filter((level) => level === 'M')).toHaveLength(2);
    expect(levels).toContain('E');

    render(question.figure);
    expect(screen.getByRole('img').getAttribute('aria-label')).toBeTruthy();
  });

  it('makes different numbers for different seeds', () => {
    for (const template of TEMPLATES) expect(new Set(questionsFor(template).map((question) => question.context)).size).toBeGreaterThan(1);
  });

  it('works out the photon energy from the wavelength in the question', () => {
    const question = photoelectricTemplates[0](seeded(3));
    const wavelengthNm = Number(/(\d+)\\,\\text\{nm\}/.exec(question.context)?.[1]);
    const photonJoules = (6.63e-34 * 3.0e8) / (wavelengthNm * 1e-9);

    expect(question.points[0]?.text).toContain(texNumber(photonJoules, 3));
  });

  it('gives a binding energy of 931.5 MeV for each unit of mass defect', () => {
    const [defectPoint, bindingPoint] = nuclearTemplates[0](seeded(5)).points;
    const defectU = Number(/\$= ([\d.]+)\\,/.exec(defectPoint?.text ?? '')?.[1]);
    const bindingMeV = Number(/\$= ([\d.]+)\\,/.exec(bindingPoint?.text ?? '')?.[1]);

    expect(bindingMeV).toBeCloseTo(defectU * 931.5, 0);
  });
});
