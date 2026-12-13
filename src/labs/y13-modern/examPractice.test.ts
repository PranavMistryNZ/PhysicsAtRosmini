import { describe, expect, it } from 'vitest';
import { pickTimedSet } from '../../components/content/examPractice';
import { ceoQuestions } from './ceoQuestions';
import { examQuestions } from './examQuestions';
import { EXAM_TOPICS } from './mapMaths';
import { spotQuestions } from './spotQuestions';

const h = 6.63e-34;
const c = 3.0e8;
const e = 1.6e-19;
const R = 1.097e7;
const hcR = 2.18e-18;
const MEV_PER_U = 931.5;
const J_PER_MEV = 1.6e-13;

const rydbergWavelength = (low: number, high: number) => 1 / (R * (1 / low ** 2 - 1 / high ** 2));

describe('modern exam, answer practice and spot data', () => {
  it('has a timed-set question for every topic', () => {
    expect(pickTimedSet(examQuestions, EXAM_TOPICS).map((question) => question.topic)).toEqual([...EXAM_TOPICS]);
  });

  it('gives every exam question marking points at A, M and E', () => {
    for (const { points } of examQuestions) {
      const levels = new Set(points.map((point) => point.level));

      expect([...levels].sort()).toEqual(['A', 'E', 'M']);
    }
  });

  it('gives each CEO question eight sentences, two of them wrong physics with a reason', () => {
    for (const question of ceoQuestions) {
      expect(question.sentences).toHaveLength(8);
      expect(question.sentences.filter((sentence) => sentence.part === 'X' && sentence.why)).toHaveLength(2);
    }
  });

  it('points each spot-the-mistake answer at a real sentence', () => {
    for (const { answer, bad } of spotQuestions) expect(answer[bad]).toBeDefined();
  });
});

describe('numeric model answers', () => {
  it('violet light on a metal plate', () => {
    const photon = (h * c) / 4.0e-7;
    const kinetic = photon - 3.0e-19;

    expect(photon).toBeCloseTo(4.97e-19, 21);
    expect(kinetic).toBeCloseTo(1.97e-19, 21);
    expect(kinetic / e).toBeCloseTo(1.23, 2);
    expect((h * c) / 7.0e-7).toBeCloseTo(2.84e-19, 21);
  });

  it('stopping voltage against frequency', () => {
    const kinetic = h * (7.5e14 - 5.2e14);

    expect(h * 5.2e14).toBeCloseTo(3.45e-19, 21);
    expect(kinetic).toBeCloseTo(1.52e-19, 21);
    expect(kinetic / e).toBeCloseTo(0.953, 2);
    expect(h / e).toBeCloseTo(4.14e-15, 17);
  });

  it('hydrogen spectrum lines', () => {
    const red = rydbergWavelength(2, 3);

    expect(R * (1 / 4 - 1 / 9)).toBeCloseTo(1.52e6, -4);
    expect(red).toBeCloseTo(6.56e-7, 9);
    expect((h * c) / red).toBeCloseTo(3.03e-19, 21);
    expect(1 / (R * (1 / 9 - 1 / 16))).toBeCloseTo(1.88e-6, 8);
    expect(R * (1 / 9 - 1 / 16)).toBeCloseTo(5.33e5, -3);
  });

  it('absorbing and ionising photons', () => {
    const gap = hcR * (1 - 1 / 4);

    expect(hcR / 4).toBeCloseTo(5.45e-19, 21);
    expect(gap).toBeCloseTo(1.64e-18, 20);
    expect((h * c) / 1.635e-18).toBeCloseTo(1.22e-7, 9);
    expect(hcR * (1 - 1 / 9)).toBeCloseTo(1.94e-18, 20);
    expect(2.5e-18 - hcR).toBeCloseTo(3.2e-19, 21);
    expect((2.5e-18 - hcR) / e).toBeCloseTo(2.0, 1);
  });

  it('binding energy of helium-4 and deuteron fusion', () => {
    const defect = 2 * 1.00728 + 2 * 1.00867 - 4.00151;
    const deuteronDefect = 1.00728 + 1.00867 - 2.01355;
    const fusion = 2 * 2.01355 - 4.00151;

    expect(defect).toBeCloseTo(0.03039, 5);
    expect(defect * MEV_PER_U).toBeCloseTo(28.3, 1);
    expect((defect * MEV_PER_U) / 4).toBeCloseTo(7.08, 2);
    expect(deuteronDefect * MEV_PER_U / 2).toBeCloseTo(1.12, 2);
    expect(deuteronDefect * MEV_PER_U).toBeCloseTo(2.24, 2);
    expect(2 * 2.01355).toBeCloseTo(4.0271, 5);
    expect(fusion).toBeCloseTo(0.02559, 5);
    expect(fusion * MEV_PER_U).toBeCloseTo(23.8, 1);
  });

  it('fission of uranium-235', () => {
    const before = 235.04393 + 1.00867;
    const after = 140.91441 + 91.92615 + 3 * 1.00867;
    const defect = before - after;

    expect(235 + 1).toBe(141 + 92 + 3);
    expect(92).toBe(56 + 36);
    expect(before).toBeCloseTo(236.0526, 5);
    expect(after).toBeCloseTo(235.86657, 5);
    expect(defect).toBeCloseTo(0.18603, 5);
    expect(defect * MEV_PER_U).toBeCloseTo(173.3, 1);
    expect(defect * MEV_PER_U * J_PER_MEV).toBeCloseTo(2.77e-11, 13);
  });

  it('spot-the-mistake energy from a 0.0200 u mass decrease', () => {
    expect(0.02 * MEV_PER_U).toBeCloseTo(18.6, 1);
  });
});
