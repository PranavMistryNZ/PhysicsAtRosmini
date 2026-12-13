import { beforeEach, describe, expect, it } from 'vitest';
import { pickTimedSet } from '../../components/content/examPractice';
import { writeValue } from '../../progress/storage';
import { ceoQuestions } from './ceoQuestions';
import { EXAM_TOPICS, examQuestions } from './examQuestions';
import { spotQuestions } from './spotQuestions';
import { CEO_KEY, EXAM_HISTORY_KEY, RATINGS_KEY, SPOT_KEY, snapshot } from './storage';

describe('exam questions', () => {
  it('give each question four parts and marking points that cover A, M and E', () => {
    for (const { name, parts, points } of examQuestions) {
      const levels = (level: string) => points.filter((point) => point.level === level).length;

      expect(parts, name).toHaveLength(4);
      expect(levels('A'), name).toBeGreaterThanOrEqual(2);
      expect(levels('M'), name).toBeGreaterThanOrEqual(2);
      expect(levels('E'), name).toBeGreaterThanOrEqual(1);
    }
  });

  it('have at least two questions in each strand, so a timed set has variety', () => {
    for (const topic of EXAM_TOPICS) expect(examQuestions.filter((question) => question.topic === topic).length).toBeGreaterThanOrEqual(2);
  });

  it('pick one question from each strand for a timed set', () => {
    expect(pickTimedSet(examQuestions, EXAM_TOPICS).map((question) => question.topic)).toEqual([...EXAM_TOPICS]);
  });
});

describe('answer practice', () => {
  it('has a bad sentence inside every spot-the-mistake answer', () => {
    for (const { answer, bad } of spotQuestions) expect(answer[bad]).toBeDefined();
  });

  it('gives each CEO question two wrong sentences, each with a reason', () => {
    for (const { sentences, title } of ceoQuestions) expect(sentences.filter((sentence) => sentence.part === 'X' && sentence.why), title).toHaveLength(2);
  });

  it('has at least six of each', () => {
    expect(ceoQuestions.length).toBeGreaterThanOrEqual(6);
    expect(spotQuestions.length).toBeGreaterThanOrEqual(6);
  });
});

describe('snapshot of exams and answer practice', () => {
  beforeEach(() => localStorage.clear());

  it('has no exams or answer practice when nothing is saved', () => {
    expect(snapshot()).toMatchObject({ hist: [], ceoDone: 0, ceoSum: 0, spot: null });
  });

  it('counts answer practice and keeps good exam records without touching the ratings', () => {
    const good = { d: '1 Jan', timed: true, q: ['Electron gun'], g: ['Merit'] };
    writeValue(RATINGS_KEY, { 'field.0': 2 });
    writeValue(CEO_KEY, { 0: 3, 2: 4 });
    writeValue(SPOT_KEY, 5);
    writeValue(EXAM_HISTORY_KEY, [good, { d: 4 }]);

    expect(snapshot()).toMatchObject({ conf: 1, ceoDone: 2, ceoSum: 7, spot: 5, hist: [good] });
  });
});
