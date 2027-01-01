import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from '../../../components/content/MathText';
import type { WorksheetQuestion } from '../../../components/content/worksheet/worksheet';
import { seeded } from '../../../simulation/random';
import { texNumber } from '../../../simulation/texNumber';
import { ELECTRON_CHARGE_C } from '../plates';
import { circuitTemplates } from './circuitTemplates';
import { dcTopicTemplates } from './dcTopic';
import { fieldTemplates } from './fieldTemplates';
import { fieldTopicTemplates } from './fieldTopic';
import { inductTopicTemplates } from './inductTopic';
import { magTopicTemplates } from './magTopic';
import { magnetismTemplates } from './magnetismTemplates';

const TOPIC_TEMPLATE_LISTS = [fieldTopicTemplates, dcTopicTemplates, magTopicTemplates, inductTopicTemplates];
const TEMPLATES = [...new Set([...fieldTemplates, ...circuitTemplates, ...magnetismTemplates, ...TOPIC_TEMPLATE_LISTS.flat()])];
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

  it.each(TOPIC_TEMPLATE_LISTS.map((templates, index) => [index, templates] as const))('topic worksheet list %i has four different set-ups', (_index, templates) => {
    const subjects = templates.map((template) => template(seeded(1)).subject);

    expect(subjects.length).toBeGreaterThanOrEqual(4);
    expect(new Set(subjects).size).toBe(subjects.length);
  });

  it('works out the energy gained through the potential difference from the numbers in the question', () => {
    const question = fieldTopicTemplates[3](seeded(4));
    const match = /difference between the plates is \$([\d.]+)\\,\\text\{V\}\$.*?size \$(\d+)e\$/.exec(question.context);
    const [volts, charges] = [Number(match?.[1]), Number(match?.[2])];

    expect(question.points[0]?.text).toContain(`= ${texNumber(charges * ELECTRON_CHARGE_C * volts, 3)}\\,`);
  });

  it('works out the unloaded divider voltage from the numbers in the question', () => {
    const question = dcTopicTemplates[2](seeded(6));
    const volts = Number(/A \$([\d.]+)\\,\\text\{V\}\$ battery/.exec(question.context)?.[1]);
    const [r1, r2] = [/R_\{1\} = ([\d.]+)/, /R_\{2\} = ([\d.]+)/].map((pattern) => Number(pattern.exec(question.context)?.[1]));

    expect(question.points[1]?.text).toContain(`= ${texNumber((volts * (r2 ?? 0)) / ((r1 ?? 0) + (r2 ?? 0)), 3)}\\,`);
  });

  it('works out the magnetic force on the moving charge from the numbers in the question', () => {
    const question = magTopicTemplates[1](seeded(2));
    const match = /at \$(\d+) \\times 10\^\{6\}.*?field of \$(\d+)\\,\\text\{mT\}\$/.exec(question.context);
    const [speedMega, milliTesla] = [Number(match?.[1]), Number(match?.[2])];

    expect(question.points[0]?.text).toContain(`= ${texNumber(ELECTRON_CHARGE_C * speedMega * 1e6 * milliTesla * 1e-3, 3)}\\,`);
  });

  it('works out the emf of the entering loop from the numbers in the question', () => {
    const question = inductTopicTemplates[2](seeded(8));
    const match = /sides of \$([\d.]+)\\,\\text\{m\}\$.*?constant \$([\d.]+)\\,\\text\{m s\}\^\{-1\}\$.*?field of \$([\d.]+)\\,\\text\{T\}\$/.exec(question.context);
    const [lengthM, speed, fieldT] = [Number(match?.[1]), Number(match?.[2]), Number(match?.[3])];

    expect(question.points[0]?.text).toContain(`= ${texNumber(fieldT * lengthM * speed, 3)}\\,`);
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
