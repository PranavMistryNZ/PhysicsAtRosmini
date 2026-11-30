import { describe, expect, it } from 'vitest';
import { EXAM_QUESTIONS } from './answerPracticeData';
import { clockText, gradeOf } from './examMaths';

const question = EXAM_QUESTIONS[0]!;
const indexesOf = (level: 'A' | 'M' | 'E') => question.points.flatMap((point, index) => (point.level === level ? [index] : []));

describe('exam set marking', () => {
  it('grades by the points ticked at each level', () => {
    expect(gradeOf(question, new Set())).toBe('Not achieved');
    expect(gradeOf(question, new Set(indexesOf('A').slice(0, 2)))).toBe('Achieved');
    expect(gradeOf(question, new Set([...indexesOf('A'), ...indexesOf('M')]))).toBe('Merit');
    expect(gradeOf(question, new Set(question.points.map((_, index) => index)))).toBe('Excellence');
  });

  it('has Achieved, Merit and Excellence points in every question', () => {
    for (const each of EXAM_QUESTIONS) expect(new Set(each.points.map((point) => point.level))).toEqual(new Set(['A', 'M', 'E']));
  });

  it('shows minutes and padded seconds, also when over time', () => {
    expect(clockText(125)).toBe('2:05');
    expect(clockText(-61)).toBe('1:01');
  });
});
