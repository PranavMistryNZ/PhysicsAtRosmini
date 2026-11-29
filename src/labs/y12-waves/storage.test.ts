import { beforeEach, describe, expect, it } from 'vitest';
import { writeValue } from '../../progress/storage';
import { QUESTION_POOL } from './quizData';
import { RATINGS_KEY, REARRANGED_KEY, bestScoreKey, snapshot } from './storage';

describe('Waves snapshot', () => {
  beforeEach(() => localStorage.clear());

  it('has nothing rated and no quiz scores when nothing is saved', () => {
    expect(snapshot()).toMatchObject({ conf: 0, get: 0, not: 0, rr: 0 });
    expect(snapshot().quiz).toEqual([
      ['Mixed challenge', null, 10],
      ['Waves quick check', null, 8],
      ['Reflection of light quick check', null, 8],
      ['Refraction quick check', null, 8],
    ]);
  });

  it('reads saved ratings, best scores and rearranged formulae', () => {
    writeValue(RATINGS_KEY, { 'wave.0': 2, 'wave.1': 0 });
    writeValue(REARRANGED_KEY, { a: true, b: true });
    writeValue(bestScoreKey('mirror'), 6);

    expect(snapshot()).toMatchObject({ conf: 1, not: 1, rr: 2 });
    expect(snapshot().quiz?.[2]).toEqual(['Reflection of light quick check', 6, 8]);
  });

  it('ignores bad saved values', () => {
    writeValue(RATINGS_KEY, 'x');
    writeValue(REARRANGED_KEY, 7);

    expect(snapshot()).toMatchObject({ conf: 0, not: 0, rr: 0 });
  });
});

describe('Waves quiz data', () => {
  it.each(Object.entries(QUESTION_POOL))('points every %s answer at one of its options', (_, questions) => {
    questions.forEach(({ options, answerIndex }) => expect(options[answerIndex]).toBeDefined());
  });
});
