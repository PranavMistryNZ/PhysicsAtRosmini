import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from '../../../components/content/MathText';
import type { WorksheetQuestion } from '../../../components/content/worksheet/worksheet';
import { seeded } from '../../../simulation/random';
import { texNumber } from '../../../simulation/texNumber';
import { fixed } from '../../../simulation/format';
import { atomTemplates } from './atomTemplates';
import { atomTopicTemplates } from './atomTopic';
import { nuclearTemplates } from './nuclearTemplates';
import { nucTopicTemplates } from './nucTopic';
import { photoelectricTemplates } from './photoelectricTemplates';
import { photoTopicTemplates } from './photoTopic';

const TEMPLATES = [...new Set([...photoelectricTemplates, ...atomTemplates, ...nuclearTemplates, ...photoTopicTemplates, ...atomTopicTemplates, ...nucTopicTemplates])];
const TOPIC_LISTS = [photoTopicTemplates, atomTopicTemplates, nucTopicTemplates];

const UNIT_MASS = /\$([\d.]+)\\,\\text\{u\}\$/g;

const massesIn = (context: string) => [...context.matchAll(UNIT_MASS)].map((match) => Number(match[1]));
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

  it.each(TOPIC_LISTS.map((list) => [list[0].name, list.length] as const))('%s topic worksheet holds at least four set-ups', (_name, count) => {
    expect(count).toBeGreaterThanOrEqual(4);
  });

  it('keeps every work function the photoelectric worksheets give or work out at caesium or above', () => {
    const CAESIUM_E19_J = 3.4;
    const workFunction = /(?:work function of the metal is \$|Work function \$= (?:hf_0 = |hf - E_k = )?|\(\w+\) \$)([\d.]+) \\times 10\^\{-19\}/g;

    for (const template of photoTopicTemplates) {
      for (const question of questionsFor(template)) {
        const found = [...[question.context, ...question.points.map((point) => point.text)].join(' ').matchAll(workFunction)].map((match) => Number(match[1]));

        expect(found.length).toBeGreaterThan(0);
        for (const value of found) expect(value).toBeGreaterThanOrEqual(CAESIUM_E19_J);
      }
    }
  });

  it('works out the maximum kinetic energy from the stopping voltage in the question', () => {
    const question = photoTopicTemplates[2](seeded(6));
    const stoppingVolts = Number(/is \$-([\d.]+)\\,\\text\{V\}/.exec(question.context)?.[1]);

    expect(question.points[0]?.text).toContain(texNumber(1.6e-19 * stoppingVolts, 3));
  });

  it('works out the photon energy for the three metals from the frequency in the question', () => {
    const question = photoTopicTemplates[3](seeded(7));
    const frequencyE14 = Number(/frequency \$([\d.]+)\\times/.exec(question.context)?.[1]);

    expect(question.points[0]?.text).toContain(texNumber(6.63e-34 * frequencyE14 * 1e14, 3));
  });

  it('gives the ionisation energy of the level in the question', () => {
    const question = atomTopicTemplates[2](seeded(8));
    const level = Number(/level \$n = (\d)\$/.exec(question.context)?.[1]);

    expect(question.points[0]?.text).toContain(fixed(13.6 / level ** 2, 2));
  });

  it('finds the level of a Balmer line that fits the Rydberg formula', () => {
    const question = atomTopicTemplates[3](seeded(9));
    const wavelengthNm = Number(/wavelength of \$(\d+)\\,\\text\{nm\}/.exec(question.context)?.[1]);
    const level = Number(/level \$n = (\d)\$\.$/.exec(question.points[0]?.text ?? '')?.[1]);

    expect(1 / (1.097e7 * wavelengthNm * 1e-9)).toBeCloseTo(0.25 - 1 / level ** 2, 3);
  });

  it('works out the alpha decay mass defect from the masses in the question', () => {
    const question = nucTopicTemplates[2](seeded(10));
    const [parent = 0, daughter = 0, alpha = 0] = massesIn(question.context);

    expect(question.points[1]?.text).toContain(texNumber(parent - daughter - alpha, 3));
  });

  it('works out the fusion mass defect from the masses in the question', () => {
    const question = nucTopicTemplates[3](seeded(11));
    const [first = 0, second = 0, heavy = 0, neutron = 0] = massesIn(question.context);

    expect(question.points[1]?.text).toContain(texNumber(first + second - heavy - neutron, 3));
  });

  it('works out the photon energy from the wavelength in the question', () => {
    const question = photoelectricTemplates[0](seeded(3));
    const wavelengthNm = Number(/(\d+)\\,\\text\{nm\}/.exec(question.context)?.[1]);
    const photonJoules = (6.63e-34 * 3.0e8) / (wavelengthNm * 1e-9);

    expect(question.points[0]?.text).toContain(texNumber(photonJoules, 3));
  });

  it('works out the fission energy from the masses in the question', () => {
    const question = nuclearTemplates[1](seeded(2));
    const masses = [...question.context.matchAll(/\$([\d.]+)\\,\\text\{u\}\$/g)].map((match) => Number(match[1]));
    const [uranium, heavy, light, neutron] = masses;
    const released = Number(/\$= ([\d.]+)\\,\\text\{MeV\}/.exec(question.points[1]?.text ?? '')?.[1]);
    const neutrons = Number(/and (\d) neutrons/.exec(question.context)?.[1]);
    const expected = ((uranium ?? 0) + (neutron ?? 0) - (heavy ?? 0) - (light ?? 0) - neutrons * (neutron ?? 0)) * 931.5;

    expect(Math.abs(released - expected)).toBeLessThan(1);
  });

  it('gives the electron wavelength as the orbit circumference over n', () => {
    const question = atomTemplates[1](seeded(4));
    const level = Number(/level \$n = (\d)\$/.exec(question.context)?.[1]);
    const radiusNm = 0.0529 * level ** 2;
    const wavelengthNm = (2 * Math.PI * radiusNm) / level;

    expect(question.points[1]?.text).toContain(texNumber(wavelengthNm, 3));
  });

  it('gives a binding energy of 931.5 MeV for each unit of mass defect', () => {
    const [defectPoint, bindingPoint] = nuclearTemplates[0](seeded(5)).points;
    const defectU = Number(/\$= ([\d.]+)\\,/.exec(defectPoint?.text ?? '')?.[1]);
    const bindingMeV = Number(/\$= ([\d.]+)\\,/.exec(bindingPoint?.text ?? '')?.[1]);

    expect(bindingMeV).toBeCloseTo(defectU * 931.5, 0);
  });
});
