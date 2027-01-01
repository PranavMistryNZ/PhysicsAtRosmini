import { beforeEach, describe, expect, it } from 'vitest';
import { readValue, writeValue } from '../../progress/storage';
import { examTasks } from './examData';
import { markQuestion } from './examGrade';
import lab from './index';
import { buildMixedChallenge } from './quizSets';
import { scopeGroups } from './scope';
import { DRAW_TASKS, gradeMarks, placeMark, requiredMarks } from './sims/drawWaveMaths';
import { SCOPE_KEY, snapshot } from './storage';
import { termGroups } from './terms';

describe('Wave systems menu', () => {
  it('keeps the topic and view ids of the old site, with the exam tabs last on the course map', () => {
    expect(lab.topics.map((topic) => [topic.id, topic.views.map((view) => view.id)])).toEqual([
      ['map', ['scope', 'formulas', 'terms', 'skills', 'challenge', 'explain', 'exam', 'worksheet']],
      ['em', ['basics', 'intro', 'interference', 'grating', 'multi', 'sound', 'clinic', 'check', 'problems', 'worksheet']],
      ['standing', ['reflection', 'harmonics', 'resonance', 'beats', 'check', 'problems', 'worksheet']],
      ['doppler', ['intro', 'simulation', 'graph', 'clinic', 'check', 'problems', 'beyond', 'worksheet']],
      ['euler', ['intro', 'spiral']],
    ]);
  });
});

describe('Wave systems saved data', () => {
  beforeEach(() => localStorage.clear());

  it('counts every statement as not rated when nothing is saved', () => {
    const total = scopeGroups.reduce((sum, group) => sum + group.items.length, 0);

    expect(snapshot()).toMatchObject({ conf: 0, get: 0, not: 0, total, weak: [], ceoDone: 0, ceoSum: 0, spot: null, draw: 0, hist: [] });
  });

  it('counts an explicit zero as not yet and leaves other keys alone', () => {
    localStorage.setItem('other-key', 'kept');
    writeValue(SCOPE_KEY, { '0.0': 2, '1.0': 1, '2.0': 0 });

    expect(snapshot()).toMatchObject({ conf: 1, get: 1, not: 1 });
    expect(readValue(SCOPE_KEY)).toEqual({ '0.0': 2, '1.0': 1, '2.0': 0 });
    expect(localStorage.getItem('other-key')).toBe('kept');
  });
});

describe('Key terms', () => {
  it('keeps all 63 definitions of the old page', () => {
    expect(termGroups.map((group) => group.terms.length)).toEqual([14, 16, 16, 17]);
  });
});

describe('Mixed challenge', () => {
  it('ends every prompt with the topic it comes from', () => {
    const tags = ['STANDING WAVES', 'INTERFERENCE', 'DOPPLER'].map((tag) => `**${tag}**`);

    for (const question of buildMixedChallenge()) expect(tags.some((tag) => question.prompt.endsWith(tag))).toBe(true);
  });
});

describe('Draw the standing wave', () => {
  it.each(DRAW_TASKS)('accepts the exact nodes and antinodes of %s harmonic %i', (kind, harmonic) => {
    const grade = gradeMarks([kind, harmonic], requiredMarks([kind, harmonic]));

    expect(grade.ok).toBe(true);
  });

  it('reports swapped labels and a missing marker', () => {
    const [first, ...rest] = requiredMarks(['string', 1]);
    const swapped = first ? [{ ...first, type: 'A' as const }, ...rest] : rest;
    const grade = gradeMarks(['string', 1], swapped);

    expect(grade).toMatchObject({ ok: false, wrongType: 1 });
    expect(grade.missing).toHaveLength(1);
  });

  it('removes a marker clicked twice and erases with the eraser', () => {
    const placed = placeMark([], 'N', 0.5, 400);

    expect(placeMark(placed, 'N', 0.51, 400)).toEqual([]);
    expect(placeMark(placed, 'E', 0.5, 400)).toEqual([]);
    expect(placeMark(placed, 'A', 0.5, 400)).toEqual([{ x: 0.5, type: 'A' }]);
  });
});

describe('Exam set', () => {
  it('has a mark point at every level for each question', () => {
    for (const task of examTasks) expect(new Set(task.points.map((point) => point.level))).toEqual(new Set(['A', 'M', 'E']));
  });

  it('grades by the old rules', () => {
    const points = [{ level: 'A' as const, text: '' }, { level: 'A' as const, text: '' }, { level: 'M' as const, text: '' }, { level: 'M' as const, text: '' }, { level: 'E' as const, text: '' }];

    expect(markQuestion(points, new Set([0])).grade).toBe('Not achieved');
    expect(markQuestion(points, new Set([0, 1])).grade).toBe('Achieved');
    expect(markQuestion(points, new Set([0, 1, 2, 3])).grade).toBe('Merit');
    expect(markQuestion(points, new Set([0, 1, 2, 3, 4])).grade).toBe('Excellence');
  });
});
