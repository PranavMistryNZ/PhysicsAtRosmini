import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from '../../../components/content/MathText';
import type { WorksheetQuestion } from '../../../components/content/worksheet/worksheet';
import { seeded } from '../../../simulation/random';
import { atomTemplates } from './atomTemplates';
import { decayTemplates } from './decayTemplates';
import { energyTemplates } from './energyTemplates';

const TEMPLATES = [...atomTemplates, ...decayTemplates, ...energyTemplates];
const SEEDS = Array.from({ length: 40 }, (_, seed) => seed);

const questionsFor = (template: (typeof TEMPLATES)[number]) => SEEDS.map((seed) => template(seeded(seed)));

const allText = (question: WorksheetQuestion) => [question.context, ...question.parts.flatMap((part) => [part.question, part.model]), ...question.points.map((point) => point.text)];

describe('Y12 Nuclear worksheet templates', () => {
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

  it('counts the alpha particles that pass through the foil from the numbers in the question', () => {
    const question = atomTemplates[0](seeded(5));
    const match = /\$(\d+)\$ alpha particles.*?\$(\d+)\\%\$/.exec(question.context);
    const [fired, percent] = [Number(match?.[1]), Number(match?.[2])];

    expect(question.points[1]?.text).toContain(String((fired * percent) / 100));
  });

  it('works out the fission energy from the mass lost in the question', () => {
    const question = energyTemplates[0](seeded(2));
    const match = /\$(\d\.\d) \\times 10\^\{-28\}\\,\\text\{kg\}\$/.exec(question.context);
    const energy = Number(match?.[1]) * 1e-28 * 9e16;
    const mantissa = (energy / 1e-11).toPrecision(3);

    expect(question.points[1]?.text).toContain(`${mantissa} \\times 10^{-11}`);
  });

  it('halves the activity once for each half-life in the decay graph question', () => {
    const question = decayTemplates[0](seeded(4));
    const match = /\$(\d+)\\,\\text\{h\}\$ \$= (\d+)\$/.exec(question.points[1]?.text ?? '');
    const [time, activity] = [Number(match?.[1]), Number(match?.[2])];
    const halfLife = Number(/Half-life \$= (\d+)/.exec(question.parts[0]?.model ?? '')?.[1]);

    const start = Number(/falls from \$(\d+)\$/.exec(question.parts[0]?.model ?? '')?.[1]);

    expect(activity).toBe(start / 2 ** (time / halfLife));
  });
});
