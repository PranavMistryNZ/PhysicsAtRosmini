import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from '../../../components/content/MathText';
import type { WorksheetQuestion } from '../../../components/content/worksheet/worksheet';
import { seeded } from '../../../simulation/random';
import { AXIS_MARK_LABEL_Y, objectLabelY } from './BenchParts';
import { FOCAL_LENGTHS_CM, MIRROR_OBJECT_DISTANCES_CM, MIRROR_PX_PER_CM, MIRROR_VERTEX_X, OBJECT_HEIGHTS_CM, reflectionTemplates } from './reflectionTemplates';
import { reflectionTopicTemplates, RIGHT_ANGLE_INCIDENCES_DEGREES, rightAngleLayout } from './reflectionTopic';
import { refractionTopicTemplates } from './refractionTopic';
import { waveTemplates } from './waveTemplates';
import { waveTopicTemplates } from './waveTopic';

const TEMPLATES = [...waveTopicTemplates, ...reflectionTopicTemplates, ...refractionTopicTemplates];
/** Where mirror 1 is drawn from. */
const FLOOR_LEFT_X = 40;
const SEEDS =Array.from({ length: 40 }, (_, seed) => seed);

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

  it('works out the sound wavelength from the frequency in the question', () => {
    const question = waveTopicTemplates[3](seeded(2));
    const frequency = Number(/(\d+)\\,\\text\{Hz\}/.exec(question.context)?.[1]);

    expect(question.points[0]?.text).toContain(`= ${340 / frequency}\\,`);
  });

  it('adds the mirror turn to the angle of incidence in the question', () => {
    const question = reflectionTopicTemplates[2](seeded(4));
    const incidence = Number(/is \$(\d+)\^/.exec(question.context)?.[1]);
    const turn = Number(/turned through \$(\d+)/.exec(question.parts[1]?.question ?? '')?.[1]);

    expect(question.points[2]?.text).toContain(`= ${incidence + turn}^`);
  });

  it.each(RIGHT_ANGLE_INCIDENCES_DEGREES)('keeps the normal labels apart and the first hit on the mirror at %d degrees', (degrees) => {
    const { floorLabelAt, wallLabelAt, firstHit, start, leaving } = rightAngleLayout(degrees);
    const labelDistance = Math.hypot(floorLabelAt[0] - wallLabelAt[0], floorLabelAt[1] - wallLabelAt[1]);

    expect(labelDistance).toBeGreaterThanOrEqual(60);
    expect(firstHit[0]).toBeGreaterThan(FLOOR_LEFT_X);
    for (const [x, y] of [firstHit, start, leaving]) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(640);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(300);
    }
  });

  it('keeps the object label clear of the C and F labels for every mirror set-up', () => {
    const halfLabelWidth = 24;
    const labelHeight = 13;

    for (const focal of FOCAL_LENGTHS_CM) {
      for (const distance of MIRROR_OBJECT_DISTANCES_CM) {
        for (const height of OBJECT_HEIGHTS_CM) {
          const objectX = MIRROR_VERTEX_X - distance * MIRROR_PX_PER_CM;
          const objectBottom = objectLabelY(height * MIRROR_PX_PER_CM);
          const marks = [1, 2].map((multiple) => MIRROR_VERTEX_X - multiple * focal * MIRROR_PX_PER_CM);

          const isClearAbove = objectBottom < AXIS_MARK_LABEL_Y - labelHeight;
          const isClearSideways = marks.every((markX) => Math.abs(markX - objectX) > 2 * halfLabelWidth);
          expect(isClearAbove || isClearSideways).toBe(true);
        }
      }
    }
  });

  it('works out the angle inside the block from the index and angle in the question', () => {
    const question = refractionTopicTemplates[2](seeded(6));
    const match = /refractive index \$([\d.]+)\$\. The angle of incidence is \$(\d+)\^/.exec(question.context);
    const [index, incidence] = [Number(match?.[1]), Number(match?.[2])];
    const refraction = (Math.asin(Math.sin((incidence * Math.PI) / 180) / index) * 180) / Math.PI;

    expect(question.points[0]?.text).toContain(String(Number(refraction.toPrecision(3))));
  });
});
