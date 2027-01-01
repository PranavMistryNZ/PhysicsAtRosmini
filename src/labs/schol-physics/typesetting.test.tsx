import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MathText } from '../../components/content/MathText';
import { ceoQuestions } from './ceoQuestions';
import { examQuestions } from './examQuestions';
import { LIMIT_PRESETS } from './sims/limits';
import { DRILLS } from './sims/units';
import { spotQuestions } from './spotQuestions';

/** Every string inside a data value, however deeply nested. Functions are skipped. */
const stringsIn = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(stringsIn);
  if (typeof value === 'object' && value !== null) return Object.values(value).flatMap(stringsIn);

  return [];
};

const lessonData = [
  ['limits presets', LIMIT_PRESETS],
  ['units drills', DRILLS],
  ['exam questions', examQuestions],
  ['CEO questions', ceoQuestions],
  ['spot-the-mistake questions', spotQuestions],
] as const;

describe('lesson data maths', () => {
  it.each(lessonData)('writes every formula in the %s so KaTeX can read it', (_name, data) => {
    for (const text of stringsIn(data)) {
      expect(() => renderToStaticMarkup(<MathText>{text}</MathText>), text).not.toThrow();
    }
  });
});
