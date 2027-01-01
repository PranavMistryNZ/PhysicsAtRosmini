import { describe, expect, it } from 'vitest';
import { pickTimedSet } from '../../components/content/examPractice';
import { ceoQuestions } from './ceoQuestions';
import { examQuestions } from './examQuestions';
import { EXAM_TOPICS } from './mapMaths';
import { spotQuestions } from './spotQuestions';
import { summaryCards } from './summaryCards';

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
    expect(pickTimedSet(examQuestions, EXAM_TOPICS).map((question) => question.topic)).toEqual([...EXAM_TOPICS]);
  });
});
