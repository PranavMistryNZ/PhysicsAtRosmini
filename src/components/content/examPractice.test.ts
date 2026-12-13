import { describe, expect, it } from 'vitest';
import { ceoAnswerPart, countSorted, gradeFor, parseBuilderBest, parseExamHistory, pickTimedSet, shuffle, type CeoQuestion, type ExamSetQuestion } from './examPractice';

const points = [
  { level: 'A', text: 'a1' },
  { level: 'A', text: 'a2' },
  { level: 'M', text: 'm1' },
  { level: 'M', text: 'm2' },
  { level: 'E', text: 'e1' },
] as const;

const ceoQuestion: CeoQuestion = {
  title: 't',
  question: 'q',
  sentences: [
    { part: 'C', text: 'Lenz says so.' },
    { part: 'E', text: 'Flux changes.' },
    { part: 'X', text: 'Wrong.', why: 'because' },
  ],
};

const examQuestion = (topic: 'one' | 'two', name: string): ExamSetQuestion<'one' | 'two'> => ({ topic, name, context: '', parts: [], points: [] });

describe('answer practice maths', () => {
  it('counts the sentences put in the right part', () => {
    const perfect = ceoQuestion.sentences.map((sentence) => sentence.part);

    expect(countSorted(ceoQuestion.sentences, perfect)).toBe(3);
    expect(countSorted(ceoQuestion.sentences, perfect.map(() => undefined))).toBe(0);
  });

  it('joins the sentences of one part into the finished answer', () => {
    expect(ceoAnswerPart(ceoQuestion, 'C')).toContain('Lenz');
  });

  it('keeps every item when it shuffles', () => {
    expect(shuffle([1, 2, 3, 4], () => 0.5).toSorted()).toEqual([1, 2, 3, 4]);
  });

  it('picks one question per topic, in topic order', () => {
    const questions = [examQuestion('two', 'b1'), examQuestion('one', 'a1'), examQuestion('two', 'b2')];

    expect(pickTimedSet(questions, ['one', 'two']).map((question) => question.topic)).toEqual(['one', 'two']);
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

describe('saved exam practice', () => {
  it('keeps well-formed exam records and drops the rest', () => {
    const good = { d: '2025-01-01', timed: true, q: ['DC'], g: ['Merit'] };

    expect(parseExamHistory([good, { d: 4 }, 'x'])).toEqual([good]);
    expect(parseExamHistory('nope')).toEqual([]);
  });

  it('keeps only numeric best scores', () => {
    expect(parseBuilderBest({ 0: 3, 1: 'x' })).toEqual({ 0: 3 });
    expect(parseBuilderBest(null)).toEqual({});
  });
});
