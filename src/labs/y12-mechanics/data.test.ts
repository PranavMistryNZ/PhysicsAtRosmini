import { describe, expect, it } from 'vitest';
import { CEO_QUESTIONS, EXAM_QUESTIONS, SPOT_QUESTIONS } from './answerPracticeData';
import { QUESTION_POOL } from './quizData';

describe('quiz data', () => {
  it('points every answerIndex at an option and keeps ids unique', () => {
    const questions = Object.values(QUESTION_POOL).flat();

    for (const question of questions) expect(question.options[question.answerIndex], question.id).toBeDefined();
    expect(new Set(questions.map((question) => question.id)).size).toBe(questions.length);
  });
});

describe('answer practice data', () => {
  it('has a sentence for each of C, E and O and some to leave out in every CEO question', () => {
    for (const question of CEO_QUESTIONS) expect(new Set(question.sentences.map((sentence) => sentence.part)), question.title).toEqual(new Set(['C', 'E', 'O', 'X']));
  });

  it('points every spot-the-mistake index at a sentence', () => {
    for (const question of SPOT_QUESTIONS) expect(question.answer[question.mistake], question.question).toBeDefined();
  });

  it('has a prompt and model answer in every exam part', () => {
    for (const question of EXAM_QUESTIONS) for (const part of question.parts) expect(part.prompt && part.model, question.name).toBeTruthy();
  });
});
