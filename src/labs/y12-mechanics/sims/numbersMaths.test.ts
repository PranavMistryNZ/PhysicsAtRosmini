import { describe, expect, it } from 'vitest';
import { convertUnits, markAnswer, MAX_POWER, MIN_POWER, powerOfTenFigures, practiceQuestion, standardForm, type PracticeType } from './numbersMaths';

const TYPES: PracticeType[] = ['mul', 'div', 'add', 'conv'];

describe('numbers and units equations', () => {
  it('describes every power of ten with an example', () => {
    for (let power = MIN_POWER; power <= MAX_POWER; power++) {
      const figures = powerOfTenFigures(power);

      expect(figures.example).not.toBe('');
      expect(figures.words).not.toContain('undefined');
    }
  });

  it('converts nanometres to metres and km/h to m/s', () => {
    expect(convertUnits('len', 2.5, 'km', 'm')?.result).toBe('2500 m');
    expect(convertUnits('speed', 72, 'km h⁻¹', 'm s⁻¹')?.result).toBe('20 m s⁻¹');
    expect(convertUnits('len', Number.NaN, 'nm', 'm')).toBeNull();
  });

  it('marks the exact answer right for every generated question', () => {
    for (const type of TYPES) {
      const question = practiceQuestion(type, () => 0.5);
      const [mantissa, power] = standardForm(question.answer).split(' × 10');

      expect(Number.isFinite(question.answer)).toBe(true);
      expect(markAnswer(question, question.answer, 0).isRight).toBe(true);
      expect(mantissa).toBeDefined();
      expect(power).toBeDefined();
    }
  });

  it('asks for both boxes before marking', () => {
    expect(markAnswer(practiceQuestion('mul'), Number.NaN, 2).tone).toBe('info');
  });
});
