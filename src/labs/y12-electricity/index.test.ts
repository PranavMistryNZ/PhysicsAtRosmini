import { describe, expect, it } from 'vitest';
import definition from './index';
import { ELECTRIC_LINE_QUESTIONS, MAGNETIC_LINE_QUESTIONS } from './fieldLineQuestions';
import { METER_QUESTIONS } from './meterQuestions';
import { QUESTION_POOL } from './quizData';
import { RULE_QUESTIONS } from './ruleQuestions';
import { SCOPE_TOPICS } from './scope';
import { RATINGS_KEY, REARRANGED_KEY, bestScoreKey, snapshot } from './storage';

describe('Y12 Electricity lab definition', () => {
  it('keeps the topic and view ids of the old lab, with the exam tabs last on the course map', () => {
    const ids = definition.topics.map((topic) => [topic.id, topic.views.map((view) => view.id)]);

    expect(ids).toEqual([
      ['map', ['summary', 'scope', 'formulas', 'terms', 'rearrange', 'skills', 'challenge', 'explain', 'exam', 'worksheet']],
      ['field', ['intro', 'lines', 'plates', 'millikan', 'check', 'problems', 'worksheet']],
      ['dc', ['intro', 'meters', 'rules', 'circuit', 'vi', 'divider', 'clinic', 'check', 'problems', 'worksheet']],
      ['mag', ['intro', 'fields', 'force', 'motor', 'check', 'problems', 'worksheet']],
      ['induct', ['intro', 'rails', 'compare', 'coil', 'loop', 'check', 'problems', 'worksheet']],
    ]);
  });

  it('gives the search a source for every view', async () => {
    const sources = await definition.loadSearchSources();
    const views = definition.topics.flatMap((topic) => topic.views.map((view) => `${topic.id}/${view.id}`));

    expect(Object.keys(sources).sort()).toEqual(views.sort());
  });
});

const ALL_QUESTION_LISTS = [...Object.values(QUESTION_POOL), ELECTRIC_LINE_QUESTIONS, MAGNETIC_LINE_QUESTIONS, METER_QUESTIONS, RULE_QUESTIONS];

describe('quiz questions', () => {
  it('point their answer at an option that exists', () => {
    for (const questions of ALL_QUESTION_LISTS) {
      for (const { id, options, answerIndex } of questions) {
        expect(options[answerIndex], id).toBeDefined();
      }
    }
  });

  it('write their maths as $...$, the only form the quiz renders', () => {
    for (const questions of ALL_QUESTION_LISTS) {
      for (const { id, prompt, options, explanation } of questions) {
        for (const text of [prompt, ...options, explanation]) {
          expect(text, id).not.toMatch(/\\[()[\]]/);
          expect(text.split('$').length % 2, id).toBe(1);
        }
      }
    }
  });
});

describe('snapshot', () => {
  it('reads the saved ratings, best scores and rearranged formulae, and leaves other entries alone', () => {
    localStorage.clear();
    localStorage.setItem('other-lab-key', 'keep me');
    localStorage.setItem(RATINGS_KEY, JSON.stringify({ 'field.0': 2, 'dc.0': 1, 'mag.0': 0 }));
    localStorage.setItem(bestScoreKey('dc'), '6');
    localStorage.setItem(REARRANGED_KEY, JSON.stringify({ a: true, b: true }));

    const saved = snapshot();

    expect(saved).toMatchObject({ conf: 1, get: 1, not: 1, rr: 2 });
    expect(saved.quiz).toContainEqual(['DC electricity quick check', 6, 8]);
    expect(saved.quiz).toContainEqual(['Mixed challenge', null, 10]);
    expect(localStorage.getItem('other-lab-key')).toBe('keep me');
  });

  it('has one quiz row for the mixed challenge and each topic', () => {
    expect(snapshot().quiz).toHaveLength(SCOPE_TOPICS.length + 1);
  });
});
