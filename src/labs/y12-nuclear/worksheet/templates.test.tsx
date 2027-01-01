import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from '../../../components/content/MathText';
import type { WorksheetQuestion } from '../../../components/content/worksheet/worksheet';
import { seeded } from '../../../simulation/random';
import { texNumber } from '../../../simulation/texNumber';
import { FUSION_ENERGY_J } from '../physics';
import { atomTemplates } from './atomTemplates';
import { atomTopicTemplates } from './atomTopic';
import { decayTemplates } from './decayTemplates';
import { energyTemplates } from './energyTemplates';
import { energyTopicTemplates } from './energyTopic';
import { radioTopicTemplates } from './radioTopic';

const TOPIC_LISTS = [atomTopicTemplates, radioTopicTemplates, energyTopicTemplates];
/** Each topic list holds every template of its topic, so this covers the course map worksheet too. */
const TEMPLATES = TOPIC_LISTS.flat();
const MIN_TOPIC_TEMPLATES = 4;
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

  it('gives every topic worksheet at least four different set-ups', () => {
    for (const list of TOPIC_LISTS) {
      expect(list.length).toBeGreaterThanOrEqual(MIN_TOPIC_TEMPLATES);
      expect(new Set(list).size).toBe(list.length);
    }
  });

  it('keeps the course map templates inside their topic worksheets', () => {
    expect(atomTopicTemplates).toEqual(expect.arrayContaining([...atomTemplates]));
    expect(radioTopicTemplates).toEqual(expect.arrayContaining([...decayTemplates]));
    expect(energyTopicTemplates).toEqual(expect.arrayContaining([...energyTemplates]));
  });

  it('counts the electrons of the ion from the charge in the question', () => {
    const [ion] = atomTopicTemplates.slice(-2);
    const question = ion?.(seeded(3));
    const protons = Number(/_\{(\d+)\}/.exec(question?.context ?? '')?.[1]);
    const charge = /\^\{(\d?)([+-])\}/.exec(question?.context ?? '');
    const signedCharge = (charge?.[2] === '+' ? 1 : -1) * Number(charge?.[1] || 1);

    expect(question?.parts[0]?.model).toContain(`Electrons $= ${protons} - (${signedCharge}) = ${protons - signedCharge}$`);
  });

  it('divides the atom diameter by the nucleus diameter for the scale model', () => {
    const question = atomTopicTemplates.at(-1)?.(seeded(6));
    const [atom, nucleus] = [...(question?.context.matchAll(/\$([\d.]+) \\times 10\^\{(-\d+)\}\\,\\text\{m\}\$/g) ?? [])].map((match) => Number(`${match[1]}e${match[2]}`));

    expect(question?.points[1]?.text).toContain(texNumber((atom ?? 0) / (nucleus ?? 1), 3));
  });

  it('works out the share absorbed by lead from the count rates in the question', () => {
    const question = radioTopicTemplates.at(-2)?.(seeded(8));
    const counts = [...(question?.context.matchAll(/\$(\d+)\$/g) ?? [])].map((match) => Number(match[1]));
    const [unshielded, leadCount] = [counts[0] ?? 1, counts.at(-1) ?? 0];

    expect(question?.points[1]?.text).toContain(texNumber(((unshielded - leadCount) / unshielded) * 100, 3));
  });

  it('doubles the age for each halving of the carbon-14 activity', () => {
    const question = radioTopicTemplates.at(-1)?.(seeded(5));
    const living = Number(/living things have a carbon-14 activity of \$([\d.]+)\$/i.exec(question?.context ?? '')?.[1]);
    const sample = Number(/activity of \$([\d.]+)\$ becquerels per gram of carbon\. The half-life/.exec(question?.context ?? '')?.[1]);
    // The sample is printed to 3 figures, so round to the whole half-life it came from.
    const years = Math.round(Math.log2(living / sample)) * 5730;

    expect(question?.points[1]?.text).toContain(`$= ${years}$ years`);
  });

  it('multiplies the mass number by the binding energy per nucleon in the question', () => {
    const question = energyTopicTemplates.at(-2)?.(seeded(7));
    const binding = Number(/per nucleon of \$([\d.]+)\\,/.exec(question?.context ?? '')?.[1]);
    const massNumber = Number(/in one \w+-(\d+) nucleus/.exec(question?.parts[0]?.question ?? '')?.[1]);

    expect(question?.points[1]?.text).toContain(texNumber(massNumber * binding, 3));
  });

  it('divides the fusion power in the question by the energy of one reaction', () => {
    const question = energyTopicTemplates.at(-1)?.(seeded(9));
    const powerMw = Number(/fusion power of the reactor is \$(\d+)\\,/.exec(question?.context ?? '')?.[1]);

    expect(question?.points[3]?.text).toContain(texNumber((powerMw * 1e6) / FUSION_ENERGY_J, 3));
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
