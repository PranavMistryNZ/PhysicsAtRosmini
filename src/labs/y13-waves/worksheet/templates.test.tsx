import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from '../../../components/content/MathText';
import type { WorksheetQuestion } from '../../../components/content/worksheet/worksheet';
import { seeded } from '../../../simulation/random';
import { dopplerTemplates } from './dopplerTemplates';
import { dopplerTopicTemplates } from './dopplerTopic';
import { emTopicTemplates } from './emTopic';
import { standingTopicTemplates } from './standingTopic';

const TEMPLATES = [...emTopicTemplates, ...standingTopicTemplates, ...dopplerTopicTemplates];
const MIN_TEMPLATES_PER_TOPIC = 4;
const SOUND_SPEED = 340;

const hertzIn = (context: string) => Array.from(context.matchAll(/(\d+)\\,\\text\{Hz\}/g), (match) => Number(match[1]));
const threeFigures = (value: number) => String(Number(value.toPrecision(3)));
const SEEDS = Array.from({ length: 40 }, (_, seed) => seed);

const questionsFor = (template: (typeof TEMPLATES)[number]) => SEEDS.map((seed) => template(seeded(seed)));

const allText = (question: WorksheetQuestion) => [question.context, ...question.parts.flatMap((part) => [part.question, part.model]), ...question.points.map((point) => point.text)];

describe('Y13 Waves worksheet templates', () => {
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

  it.each([
    ['interference', emTopicTemplates],
    ['standing waves', standingTopicTemplates],
    ['Doppler', dopplerTopicTemplates],
  ])('gives the %s worksheet enough different set-ups', (_topic, templates) => {
    expect(templates.length).toBeGreaterThanOrEqual(MIN_TEMPLATES_PER_TOPIC);
  });

  it('works out the speaker wavelength from the frequency in the question', () => {
    const question = emTopicTemplates[2](seeded(5));
    const [frequency = 0] = hertzIn(question.context);

    expect(question.points[0]?.text).toContain(threeFigures(SOUND_SPEED / frequency));
  });

  it('works out the beat frequency from the two strings in the question', () => {
    const question = standingTopicTemplates[2](seeded(5));
    const [lower = 0, higher = 0] = hertzIn(question.context);

    expect(question.points[0]?.text).toContain(`${higher - lower}`);
  });

  it('works out the train speed from the two frequencies in the question', () => {
    const question = dopplerTopicTemplates[1](seeded(5));
    const [approaching = 0, receding = 0] = hertzIn(question.context);
    const speed = (SOUND_SPEED * (approaching - receding)) / (approaching + receding);

    expect(question.points[0]?.text).toContain(threeFigures(speed));
  });

  it('works out the Doppler answers from the numbers in the question', () => {
    const question = dopplerTemplates[0](seeded(3));
    const match = /(\d+)\\,\\text\{Hz\}.*?(\d+)\\,\\text\{m s\}/.exec(question.context);
    const [frequency, speed] = [Number(match?.[1]), Number(match?.[2])];
    const heardAhead = (frequency * 340) / (340 - speed);

    expect(question.points[0]?.text).toContain(String(Number(heardAhead.toPrecision(3))));
  });
});
