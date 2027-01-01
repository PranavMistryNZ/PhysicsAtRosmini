import { beforeEach, describe, expect, it } from 'vitest';
import { readValue, writeValue } from '../../progress/storage';
import lab from './index';
import { circQuiz, oscQuiz, rotQuiz, transQuiz } from './quizzes';
import { scopeGroups } from './scope';
import { displacementAt, KINDS, RATIOS } from './sims/damping';
import { arrangements } from './sims/springs';
import { steadyAmplitude } from './sims/resonance';
import { SCOPE_KEY, snapshot } from './storage';

describe('Mechanical systems menu', () => {
  it('keeps the topic and view ids of the old site, with the exam tabs last on the course map', () => {
    expect(lab.topics.map((topic) => [topic.id, topic.views.map((view) => view.id)])).toEqual([
      ['map', ['scope', 'formulas', 'terms', 'skills', 'explain', 'exam', 'worksheet']],
      ['trans', ['intro', 'collide', 'check', 'problems', 'apps', 'com', 'worksheet']],
      ['circ', ['intro', 'loop', 'bank', 'orbit', 'check', 'problems', 'apps', 'cone', 'rise', 'worksheet']],
      ['rot', ['intro', 'torque', 'spin', 'roll', 'check', 'problems', 'apps', 'jump', 'worksheet']],
      ['osc', ['intro', 'shm', 'period', 'check', 'problems', 'apps', 'springs', 'res', 'damp', 'worksheet']],
    ]);
  });
});

describe('Mechanical systems saved data', () => {
  beforeEach(() => localStorage.clear());

  it('counts every statement as not rated when nothing is saved', () => {
    const total = scopeGroups.reduce((sum, group) => sum + group.items.length, 0);

    expect(snapshot()).toEqual({ conf: 0, get: 0, not: 0, total, weak: [], hist: [], ceoDone: 0, ceoSum: 0, spot: null });
  });

  it('counts an explicit zero as not yet and leaves other keys alone', () => {
    localStorage.setItem('other-key', 'kept');
    writeValue(SCOPE_KEY, { '0.0': 2, '0.1': 1, '0.2': 0 });

    expect(snapshot()).toMatchObject({ conf: 1, get: 1, not: 1 });
    expect(readValue(SCOPE_KEY)).toEqual({ '0.0': 2, '0.1': 1, '0.2': 0 });
    expect(localStorage.getItem('other-key')).toBe('kept');
  });
});

describe('Mechanical systems quizzes', () => {
  it.each([
    ['trans', transQuiz],
    ['circ', circQuiz],
    ['rot', rotQuiz],
    ['osc', oscQuiz],
  ])('has a valid answer index in every %s question', (_name, quiz) => {
    for (const question of quiz) expect(question.answerIndex).toBeLessThan(question.options.length);
  });
});

describe('Oscillation equations', () => {
  it('gives finite damped displacements for every damping kind at the control limits', () => {
    for (const kind of KINDS)
      for (const T of [0.5, 2])
        for (const A of [0.04, 0.1])
          for (const t of [0, T, 6 * T]) expect(Number.isFinite(displacementAt(RATIOS[kind], (2 * Math.PI) / T, A, t))).toBe(true);
  });

  it('gives finite resonance amplitudes when the driver matches the natural frequency', () => {
    expect(Number.isFinite(steadyAmplitude(0.6, 0.6, 0.4))).toBe(true);
    expect(Number.isFinite(steadyAmplitude(3, 2, 4))).toBe(true);
  });

  it('gives finite spring periods at the control limits', () => {
    for (const k of [10, 60])
      for (const m of [0.2, 1.5]) for (const q of arrangements({ k, m, A: 0.1 }, 3)) expect(Number.isFinite(q.T) && Number.isFinite(q.y)).toBe(true);
  });
});
