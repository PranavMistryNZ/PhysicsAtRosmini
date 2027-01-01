import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from '../../../components/content/MathText';
import type { WorksheetQuestion } from '../../../components/content/worksheet/worksheet';
import { seeded } from '../../../simulation/random';
import { circularMomentumTemplates } from './circularMomentumTemplates';
import { forcesTemplates } from './forcesTemplates';
import { dockTopicTemplates } from './dockTopic';
import { launchTopicTemplates } from './launchTopic';
import { motionTemplates } from './motionTemplates';
import { orbitTopicTemplates } from './orbitTopic';
import { thrustTopicTemplates } from './thrustTopic';

const TOPIC_TEMPLATES = [launchTopicTemplates, thrustTopicTemplates, orbitTopicTemplates, dockTopicTemplates];
const TEMPLATES = [...new Set([...motionTemplates, ...forcesTemplates, ...circularMomentumTemplates, ...TOPIC_TEMPLATES.flat()])];
const SEEDS = Array.from({ length: 40 }, (_, seed) => seed);
const GRAVITY_MS2 = 9.8;

const questionsFor = (template: (typeof TEMPLATES)[number]) => SEEDS.map((seed) => template(seeded(seed)));

const allText = (question: WorksheetQuestion) => [question.context, ...question.parts.flatMap((part) => [part.question, part.model]), ...question.points.map((point) => point.text)];

const shown = (value: number) => String(Number(value.toPrecision(3)));

describe('Y12 Mechanics worksheet templates', () => {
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

  it('works out the cliff distance from the speed and height in the question', () => {
    const question = motionTemplates[0](seeded(3));
    const match = /u = (\d+).*?H = (\d+)/.exec(question.context);
    const [speed, height] = [Number(match?.[1]), Number(match?.[2])];
    const range = speed * Math.sqrt((2 * height) / GRAVITY_MS2);

    expect(question.points[1]?.text).toContain(shown(range));
  });

  it('works out the bend force from the mass, radius and speed in the question', () => {
    const question = circularMomentumTemplates[0](seeded(5));
    const match = /\$(\d+)\\,\\text\{kg\}.*?\$(\d+)\\,\\text\{m s\}.*?r = (\d+)/.exec(question.context);
    const [mass, speed, radius] = [Number(match?.[1]), Number(match?.[2]), Number(match?.[3])];

    expect(question.points[1]?.text).toContain(shown((mass * speed * speed) / radius));
  });

  it.each(TOPIC_TEMPLATES.map((templates) => [templates[0].name, templates] as const))('gives the %s topic at least four different set-ups', (_name, templates) => {
    expect(new Set(templates.map((template) => template.name)).size).toBeGreaterThanOrEqual(4);
  });

  it('works out the angled kick time of flight from the speed and angle in the question', () => {
    const question = launchTopicTemplates[2](seeded(4));
    const match = /u = (\d+).*?theta = (\d+)/.exec(question.context);
    const [speed, angle] = [Number(match?.[1]), Number(match?.[2])];
    const flight = (2 * speed * Math.sin((angle * Math.PI) / 180)) / GRAVITY_MS2;

    expect(question.points[1]?.text).toContain(shown(flight));
  });

  it('works out the slope block friction from the mass, angle and coefficient in the question', () => {
    const question = thrustTopicTemplates[2](seeded(6));
    const match = /mass \$([\d.]+).*?theta = (\d+).*?mu = ([\d.]+)/.exec(question.context);
    const [mass, angle, friction] = [Number(match?.[1]), Number(match?.[2]), Number(match?.[3])];

    expect(question.points[1]?.text).toContain(shown(friction * mass * GRAVITY_MS2 * Math.cos((angle * Math.PI) / 180)));
  });

  it('works out the tension on the whirled ball from the mass, speed and string length in the question', () => {
    const question = orbitTopicTemplates[1](seeded(2));
    const match = /mass \$([\d.]+).*?speed of \$(\d+).*?r = ([\d.]+)/.exec(question.context);
    const [mass, speed, radius] = [Number(match?.[1]), Number(match?.[2]), Number(match?.[3])];

    expect(question.points[2]?.text).toContain(shown((mass * speed * speed) / radius));
  });

  it('works out the catching force from the mass, speed and time in the question', () => {
    const question = dockTopicTemplates[1](seeded(7));
    const match = /mass \$([\d.]+).*?v = (\d+).*?in \$([\d.]+)/.exec(question.context);
    const [mass, speed, time] = [Number(match?.[1]), Number(match?.[2]), Number(match?.[3])];

    expect(question.points[1]?.text).toContain(shown((mass * speed) / time));
  });
});
