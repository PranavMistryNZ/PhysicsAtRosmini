import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from '../../../components/content/MathText';
import type { WorksheetQuestion } from '../../../components/content/worksheet/worksheet';
import { seeded } from '../../../simulation/random';
import { circTopicTemplates } from './circTopic';
import { circularTemplates } from './circularTemplates';
import { oscTopicTemplates } from './oscTopic';
import { oscillationTemplates } from './oscillationTemplates';
import { rotTopicTemplates } from './rotTopic';
import { rotationalTemplates } from './rotationalTemplates';
import { transTopicTemplates } from './transTopic';

const TOPIC_LISTS = [
  ['trans', transTopicTemplates],
  ['circ', circTopicTemplates],
  ['rot', rotTopicTemplates],
  ['osc', oscTopicTemplates],
] as const;
const MIN_TEMPLATES_PER_TOPIC = 4;
const TEMPLATES = [...new Set([...circularTemplates, ...rotationalTemplates, ...oscillationTemplates, ...TOPIC_LISTS.flatMap(([, list]) => list)])];
const SEEDS = Array.from({ length: 40 }, (_, seed) => seed);

const questionsFor = (template: (typeof TEMPLATES)[number]) => SEEDS.map((seed) => template(seeded(seed)));

const allText = (question: WorksheetQuestion) => [question.context, ...question.parts.flatMap((part) => [part.question, part.model]), ...question.points.map((point) => point.text)];

describe('Y13 Mechanics worksheet templates', () => {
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

  it('works out the hump support force from the numbers in the question', () => {
    const question = circularTemplates[0](seeded(3));
    const match = /(\d+)\\,\\text\{kg\}.*?(\d+)\\,\\text\{m s\}.*?(\d+)\\,\\text\{m\}\$/.exec(question.context);
    const [mass, speed, radius] = [Number(match?.[1]), Number(match?.[2]), Number(match?.[3])];
    const support = mass * 9.81 - (mass * speed * speed) / radius;

    expect(question.points[1]?.text).toContain(String(Number(support.toPrecision(3))));
  });

  it('works out the conical pendulum tension from the numbers in the question', () => {
    const question = circularTemplates[1](seeded(4));
    const match = /\$([\d.]+)\\,\\text\{kg\}\$.*?(\d+)\^\{\\circ\}/.exec(question.context);
    const [mass, degrees] = [Number(match?.[1]), Number(match?.[2])];
    const tension = (mass * 9.81) / Math.cos((degrees * Math.PI) / 180);

    expect(question.points[0]?.text).toContain(String(Number(tension.toPrecision(3))));
  });

  it('keeps the skater angular momentum: omega falls out of I1 w1 = I2 w2', () => {
    const question = rotationalTemplates[1](seeded(6));
    const match = /\$([\d.]+)\$ turns per second.*?\$([\d.]+)\\,\\text\{m\}\$ from the axis\.$/.exec(question.context);
    const [turns, reach] = [Number(match?.[1]), Number(match?.[2])];
    const [inertiaOut, inertiaIn] = [1 + 2 * 2.5 * 0.8 ** 2, 1 + 2 * 2.5 * reach ** 2];
    const omegaIn = (inertiaOut * turns * 2 * Math.PI) / inertiaIn;

    expect(question.points[1]?.text).toContain(String(Number(omegaIn.toPrecision(3))));
  });

  it('works out the pendulum period from the length in the question', () => {
    const question = oscillationTemplates[1](seeded(2));
    const match = /string of length \$([\d.]+)\\,\\text\{m\}\$/.exec(question.context);
    const period = 2 * Math.PI * Math.sqrt(Number(match?.[1]) / 9.81);

    expect(question.points[0]?.text).toContain(String(Number(period.toPrecision(3))));
  });

  it.each(TOPIC_LISTS)('gives the %s topic worksheet at least four different set-ups', (_topic, list) => {
    expect(new Set(list).size).toBeGreaterThanOrEqual(MIN_TEMPLATES_PER_TOPIC);
  });

  it('works out the speed of the joined trolleys from the numbers in the question', () => {
    const question = transTopicTemplates[0](seeded(7));
    const match = /mass \$([\d.]+)\\,\\text\{kg\}\$ moves.*?\$(\d+)\\,\\text\{m s\}.*?mass \$([\d.]+)\\,\\text\{kg\}\$/.exec(question.context);
    const [movingMass, speed, restingMass] = [Number(match?.[1]), Number(match?.[2]), Number(match?.[3])];
    const joinedSpeed = (movingMass * speed) / (movingMass + restingMass);

    expect(question.points[0]?.text).toContain(String(Number(joinedSpeed.toPrecision(3))));
  });

  it('works out the banked bend design speed from the numbers in the question', () => {
    const question = circTopicTemplates[2](seeded(8));
    const match = /radius \$(\d+)\\,\\text\{m\}\$.*?banked at \$(\d+)\^\{\\circ\}\$/.exec(question.context);
    const [radius, degrees] = [Number(match?.[1]), Number(match?.[2])];
    const speed = Math.sqrt(radius * 9.81 * Math.tan((degrees * Math.PI) / 180));

    expect(question.points[0]?.text).toContain(String(Number(speed.toPrecision(3))));
  });

  it('works out the braked disc stopping time from the numbers in the question', () => {
    const question = rotTopicTemplates[3](seeded(9));
    const match = /mass \$(\d+)\\,\\text\{kg\}\$ and radius \$([\d.]+)\\,\\text\{m\}\$ turns at \$(\d+)\$.*?force of \$(\d+)\\,\\text\{N\}\$/.exec(question.context);
    const [mass, radius, turnsPerMinute, force] = [Number(match?.[1]), Number(match?.[2]), Number(match?.[3]), Number(match?.[4])];
    const omega = (turnsPerMinute * 2 * Math.PI) / 60;
    const stopTime = (omega * 0.5 * mass * radius ** 2) / (force * radius);

    expect(question.points[1]?.text).toContain(String(Number(stopTime.toPrecision(3))));
  });

  it('works out the hanging spring constant from the numbers in the question', () => {
    const question = oscTopicTemplates[2](seeded(10));
    const match = /mass of \$([\d.]+)\\,\\text\{kg\}\$.*?stretches it by \$([\d.]+)\\,\\text\{cm\}\$/.exec(question.context);
    const [mass, extensionCm] = [Number(match?.[1]), Number(match?.[2])];
    const stiffness = (mass * 9.81) / (extensionCm / 100);

    expect(question.points[0]?.text).toContain(String(Number(stiffness.toPrecision(3))));
  });

  it('works out the spring period from the numbers in the question', () => {
    const question = oscillationTemplates[0](seeded(5));
    const match = /\$([\d.]+)\\,\\text\{kg\}\$.*?\$(\d+)\\,\\text\{N m\}/.exec(question.context);
    const [mass, stiffness] = [Number(match?.[1]), Number(match?.[2])];
    const period = 2 * Math.PI * Math.sqrt(mass / stiffness);

    expect(question.points[0]?.text).toContain(String(Number(period.toPrecision(3))));
  });
});
