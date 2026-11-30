import { describe, expect, it } from 'vitest';
import { ceoQuestions } from './ceoQuestions';
import { examQuestions } from './examQuestions';
import { ceoAnswerPart, countSorted, EXAM_TOPICS, gradeFor, pickTimedSet, shuffle } from './mapMaths';
import { scopeGroups } from './scope';
import { spotQuestions } from './spotQuestions';
import { summaryCards } from './summaryCards';

const points = [
  { level: 'A', text: 'a1' },
  { level: 'A', text: 'a2' },
  { level: 'M', text: 'm1' },
  { level: 'M', text: 'm2' },
  { level: 'E', text: 'e1' },
] as const;

describe('legacy data', () => {
  it('keeps every question set the old page had', () => {
    expect(ceoQuestions).toHaveLength(4);
    expect(spotQuestions).toHaveLength(12);
    expect(examQuestions).toHaveLength(9);
    expect(summaryCards).toHaveLength(8);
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

  it('has a timed-set question for every topic', () => {
    expect(pickTimedSet(examQuestions).map((question) => question.topic)).toEqual([...EXAM_TOPICS]);
  });
});

describe('answer practice maths', () => {
  it('counts the sentences put in the right part', () => {
    const question = ceoQuestions[0]!;
    const perfect = question.sentences.map((sentence) => sentence.part);

    expect(countSorted(question.sentences, perfect)).toBe(8);
    expect(countSorted(question.sentences, perfect.map(() => undefined))).toBe(0);
  });

  it('joins the sentences of one part into the finished answer', () => {
    expect(ceoAnswerPart(ceoQuestions[0]!, 'C')).toContain('Lenz');
  });

  it('keeps every item when it shuffles', () => {
    expect(shuffle([1, 2, 3, 4], () => 0.5).toSorted()).toEqual([1, 2, 3, 4]);
  });
});

describe('exam self-marking', () => {
  it('needs two Achieved points for Achieved, two Merit points for Merit and all Excellence points for Excellence', () => {
    expect(gradeFor(points, [true, false, true, true, true])).toBe('Not achieved');
    expect(gradeFor(points, [true, true, true, false, true])).toBe('Achieved');
    expect(gradeFor(points, [true, true, true, true, false])).toBe('Merit');
    expect(gradeFor(points, [true, true, true, true, true])).toBe('Excellence');
  });
});
