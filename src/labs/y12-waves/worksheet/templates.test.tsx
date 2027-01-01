import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from '../../../components/content/MathText';
import type { WorksheetQuestion } from '../../../components/content/worksheet/worksheet';
import { seeded } from '../../../simulation/random';
import { reflectionTemplates } from './reflectionTemplates';
import { refractionTemplates } from './refractionTemplates';
import { waveTemplates } from './waveTemplates';

const TEMPLATES = [...waveTemplates, ...reflectionTemplates, ...refractionTemplates];
const SEEDS = Array.from({ length: 40 }, (_, seed) => seed);

const questionsFor = (template: (typeof TEMPLATES)[number]) => SEEDS.map((seed) => template(seeded(seed)));

const allText = (question: WorksheetQuestion) => [question.context, ...question.parts.flatMap((part) => [part.question, part.model]), ...question.points.map((point) => point.text)];

describe('Y12 Waves worksheet templates', () => {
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

  it('works out the dipper wavelength from the numbers in the question', () => {
    const question = waveTemplates[0](seeded(3));
    const match = /(\d+)\\,\\text\{Hz\}.*?(\d+)\\,\\text\{cm s\}/.exec(question.context);
    const [frequency, speed] = [Number(match?.[1]), Number(match?.[2])];

    expect(question.points[0]?.text).toContain(`= ${speed / frequency}\\,`);
  });

  it('works out the image distance in the concave mirror from the numbers in the question', () => {
    const question = reflectionTemplates[1](seeded(5));
    const match = /(\d+)\\,\\text\{cm\}\$ from the mirror.*?(\d+)\\,\\text\{cm\}\$\./.exec(question.context);
    const [distance, focal] = [Number(match?.[1]), Number(match?.[2])];
    const imageDistance = 1 / (1 / focal - 1 / distance);

    expect(question.points[0]?.text).toContain(String(Number(imageDistance.toPrecision(3))));
  });
});
