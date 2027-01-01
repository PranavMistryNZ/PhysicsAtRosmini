import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from '../../../components/content/MathText';
import type { WorksheetQuestion } from '../../../components/content/worksheet/worksheet';
import { seeded } from '../../../simulation/random';
import { circuitTemplates } from './circuitTemplates';
import { fieldTemplates } from './fieldTemplates';
import { magnetismTemplates } from './magnetismTemplates';

const TEMPLATES = [...fieldTemplates, ...circuitTemplates, ...magnetismTemplates];
const SEEDS = Array.from({ length: 40 }, (_, seed) => seed);

const questionsFor = (template: (typeof TEMPLATES)[number]) => SEEDS.map((seed) => template(seeded(seed)));

const allText = (question: WorksheetQuestion) => [question.context, ...question.parts.flatMap((part) => [part.question, part.model]), ...question.points.map((point) => point.text)];

describe('Y12 Electricity worksheet templates', () => {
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

  it('works out the plate field strength from the numbers in the question', () => {
    const question = fieldTemplates[0](seeded(3));
    const match = /\$(\d+)\\,\\text\{mm\}\$ apart.*?\$(\d+)\\,\\text\{V\}\$/.exec(question.context);
    const [gapMm, volts] = [Number(match?.[1]), Number(match?.[2])];

    expect(question.points[0]?.text).toContain(`= ${String(Number(((volts / gapMm) * 1000).toPrecision(3)))}`);
  });

  it('works out the total resistance of the series circuit from the numbers in the question', () => {
    const question = circuitTemplates[1](seeded(5));
    const ohms = [...question.context.matchAll(/\$(\d+)\\,\\Omega\$/g)].map((match) => Number(match[1]));

    expect(ohms).toHaveLength(3);
    expect(question.points[0]?.text).toContain(`= ${ohms.reduce((sum, value) => sum + value, 0)}\\,`);
  });

  it('works out the sliding rod emf from the numbers in the question', () => {
    const question = magnetismTemplates[1](seeded(7));
    const match = /length \$([\d.]+)\\,\\text\{m\}\$.*?constant \$(\d+)\\,\\text\{m s\}\^\{-1\}\$.*?of \$([\d.]+)\\,\\text\{T\}\$/.exec(question.context);
    const [lengthM, speed, fieldT] = [Number(match?.[1]), Number(match?.[2]), Number(match?.[3])];

    expect(question.points[0]?.text).toContain(`= ${Number((lengthM * speed * fieldT).toPrecision(3))}\\,`);
  });
});
