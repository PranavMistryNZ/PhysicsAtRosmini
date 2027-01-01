import katex from 'katex';
import { describe, expect, it } from 'vitest';
import lab from '..';
import { allQuestions, paper2016, paper2021, paper2024, paper2025 } from '.';

const papers = [
  ['2025', paper2025],
  ['2024', paper2024],
  ['2021', paper2021],
  ['2016', paper2016],
] as const;

describe('past paper data', () => {
  it('gives every question at least one part and at least one area', () => {
    for (const question of allQuestions) {
      expect(question.parts.length, question.id).toBeGreaterThan(0);
      expect(question.areas.length, question.id).toBeGreaterThan(0);
    }
  });

  it('gives every part at least three hints and one marking point', () => {
    for (const question of allQuestions) {
      for (const part of question.parts) {
        expect(part.hints.length, `${question.id} ${part.id}`).toBeGreaterThanOrEqual(3);
        expect(part.marking.length, `${question.id} ${part.id}`).toBeGreaterThan(0);
      }
    }
  });

  it('keeps question ids unique and part ids unique within a question', () => {
    const ids = allQuestions.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const question of allQuestions) {
      const partIds = question.parts.map(({ id }) => id);
      expect(new Set(partIds).size, question.id).toBe(partIds.length);
    }
  });

  it('numbers each question after its id and keeps it inside its paper', () => {
    for (const [year, questions] of papers) {
      for (const question of questions) {
        expect(question.id).toBe(`${year}-q${question.number}`);
        expect(question.year).toBe(Number(year));
      }
    }
  });

  it('tells the student what to do in every part', () => {
    for (const question of allQuestions) {
      for (const part of question.parts) expect(part.task.trim(), `${question.id} ${part.id}`).not.toBe('');
    }
  });

  it('writes every formula so KaTeX can read it', () => {
    const texts = allQuestions.flatMap(({ title, summary, traps, parts }) => [
      title,
      summary,
      ...traps,
      ...parts.flatMap(({ label, task, hints, answer, marking }) => [label, task, answer, ...marking, ...hints.map(({ body }) => body)]),
    ]);

    for (const text of texts) {
      for (const [, formula] of text.matchAll(/\$([^$]+)\$/g)) {
        expect(() => katex.renderToString(formula!, { throwOnError: true }), formula).not.toThrow();
      }
    }
  });

  it('writes no plain-text maths outside dollar signs', () => {
    const plainMaths = /sqrt\(|\^|_[a-zA-Z{]|\de-?\d|\b(?:theta|lambda|omega|epsilon|phi|mu|pi)\b|->|[⁰¹²³⁴⁻ωλεκΩμπ×−′₀½θτα°]/;
    const texts = allQuestions.flatMap(({ title, summary, traps, parts }) => [
      title,
      summary,
      ...traps,
      ...parts.flatMap(({ label, task, hints, answer, marking }) => [label, task, answer, ...marking, ...hints.map(({ body }) => body)]),
    ]);

    for (const text of texts) {
      const outsideMaths = text.replace(/\$[^$]*\$/g, '').replace(/\]\([^)]*\)/g, ']');
      expect(outsideMaths, text).not.toMatch(plainMaths);
    }
  });

  it('points every toolkit link at a real toolkit view', () => {
    const toolkitViews = new Set(lab.topics.find(({ id }) => id === 'toolkit')?.views.map(({ id }) => id));
    const bodies = allQuestions.flatMap(({ parts }) => parts.flatMap(({ hints }) => hints.map(({ body }) => body)));

    for (const body of bodies) {
      for (const [, viewId] of body.matchAll(/\(\/scholarship\/physics\/toolkit\/(\w+)\)/g)) {
        expect(toolkitViews.has(viewId!), viewId).toBe(true);
      }
    }
  });

  it('limits the marking points of a part to what the saved tick mask can hold', () => {
    for (const { parts } of allQuestions) {
      for (const { marking } of parts) expect(marking.length).toBeLessThanOrEqual(31);
    }
  });
});

describe('numeric answers', () => {
  const GRAVITY = 9.81;

  it('2025: a 0.560 m pendulum has a period of 1.50 s', () => {
    expect(2 * Math.PI * Math.sqrt(0.56 / GRAVITY)).toBeCloseTo(1.5, 2);
  });

  it('2024: the charge on the air-filled tank plates is 2.5e-8 C', () => {
    const permittivity = 8.85e-12;
    const capacitance = (permittivity * 0.52 * 0.88) / 0.008;

    expect(capacitance * 50).toBeCloseTo(2.53e-8, 10);
  });

  it('2021: a 0.0400 eV neutron has a wavelength of 1.43e-10 m', () => {
    const energy = 0.04 * 1.6e-19;
    const momentum = Math.sqrt(2 * 1.675e-27 * energy);

    expect(6.63e-34 / momentum).toBeCloseTo(1.43e-10, 12);
  });

  it('2016: a 7200 s orbit is 1690 km above the Earth', () => {
    const gravitational = 6.67e-11;
    const earthMass = 5.98e24;
    const earthRadius = 6.37e6;
    const period = 7200;
    const radius = Math.cbrt((gravitational * earthMass * period ** 2) / (4 * Math.PI ** 2));

    expect((radius - earthRadius) / 1000).toBeCloseTo(1690, -1);
  });
});
