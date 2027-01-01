import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from '../../../components/content/MathText';
import type { WorksheetQuestion } from '../../../components/content/worksheet/worksheet';
import { seeded } from '../../../simulation/random';
import { acTopicTemplates } from './acTopic';
import { capacitorTemplates } from './capacitorTemplates';
import { capTopicTemplates } from './capTopic';
import { dcTopicTemplates } from './dcTopic';
import { indTopicTemplates } from './indTopic';

const TEMPLATES = [...dcTopicTemplates, ...capTopicTemplates, ...indTopicTemplates, ...acTopicTemplates];
const SEEDS = Array.from({ length: 40 }, (_, seed) => seed);

const questionsFor = (template: (typeof TEMPLATES)[number]) => SEEDS.map((seed) => template(seeded(seed)));

const allText = (question: WorksheetQuestion) => [question.context, ...question.parts.flatMap((part) => [part.question, part.model]), ...question.points.map((point) => point.text)];

describe('Y13 Electrical worksheet templates', () => {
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

  it('works out the capacitor time constant from the resistor and capacitor in the question', () => {
    const question = capacitorTemplates[0](seeded(3));
    const match = /(\d+)\\,\\mu\\text\{F\}.*?(\d+)\\,\\text\{k\}/.exec(question.context);
    const [microFarads, kiloOhms] = [Number(match?.[1]), Number(match?.[2])];
    const tau = kiloOhms * 1e3 * microFarads * 1e-6;

    expect(question.points[0]?.text).toContain(String(Number(tau.toPrecision(3))));
  });

  it.each([[dcTopicTemplates], [capTopicTemplates], [indTopicTemplates], [acTopicTemplates]])('gives every topic sheet at least four different set-ups', (templates) => {
    expect(new Set(templates).size).toBeGreaterThanOrEqual(4);
  });

  it('keeps the voltmeter reading below the emf in the question', () => {
    const question = dcTopicTemplates[0](seeded(5));
    const emf = Number(/emf \$(\d+)/.exec(question.context)?.[1]);
    const volts = Number(/= ([\d.]+)\\,\\text\{V\}/.exec(question.points[0]?.text ?? '')?.[1]);

    expect(volts).toBeLessThan(emf);
  });

  it('keeps every Kirchhoff current in the direction the question states for every number combination', () => {
    const currentsPattern = /I_1 = (-?[\d.]+)\\,\\text\{A\}\$ and \$I_2 = (-?[\d.]+)\\,\\text\{A\}/;

    for (let seed = 0; seed < 300; seed += 1) {
      const question = dcTopicTemplates[2](seeded(seed));
      const [, up, down] = currentsPattern.exec(question.points[3]?.text ?? '') ?? [];

      expect(Number(up)).toBeGreaterThan(0);
      expect(Number(down)).toBeGreaterThan(0);
    }
  });

  it('finds the series capacitance from the two capacitors in the question', () => {
    const question = capTopicTemplates[2](seeded(4));
    const [first, second] = [...question.context.matchAll(/\$(\d+)\\,\\mu\\text\{F\}\$/g)].map((match) => Number(match[1]));
    const total = 1 / (1 / Number(first) + 1 / Number(second));

    expect(question.points[0]?.text).toContain(String(Number(total.toPrecision(3))));
  });

  it('finds the emf from the turns, flux change and time in the question', () => {
    const question = indTopicTemplates[3](seeded(2));
    const match = /of \$(\d+)\$ turns.*?\$(\d+)\\,\\mu\\text\{Wb\}\$ in \$([\d.]+)\\,\\text\{s\}/.exec(question.context);
    const emf = (Number(match?.[1]) * Number(match?.[2]) * 1e-6) / Number(match?.[3]);

    expect(question.points[0]?.text).toContain(String(Number(emf.toPrecision(3))));
  });

  it('finds the capacitor reactance from the frequency and capacitance in the question', () => {
    const question = acTopicTemplates[2](seeded(6));
    const match = /\$(\d+)\\,\\mu\\text\{F\}\$.*?frequency \$(\d+)\\,\\text\{Hz\}/.exec(question.context);
    const reactance = 1 / (2 * Math.PI * Number(match?.[2]) * Number(match?.[1]) * 1e-6);

    expect(question.points[0]?.text).toContain(String(Number(reactance.toPrecision(3))));
  });
});
