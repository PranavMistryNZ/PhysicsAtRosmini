import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { CeoQuestion, SpotQuestion } from './examPractice';
import { MathText } from './MathText';

const ceoSets = import.meta.glob<readonly CeoQuestion[]>('../../labs/*/ceoQuestions.ts', { import: 'ceoQuestions', eager: true });
const spotSets = import.meta.glob<readonly SpotQuestion[]>('../../labs/*/spotQuestions.ts', { import: 'spotQuestions', eager: true });

const ceoTexts = Object.values(ceoSets).flatMap((questions) => questions.flatMap(({ question, sentences }) => [question, ...sentences.flatMap(({ text, why }) => [text, why ?? ''])]));
const spotTexts = Object.values(spotSets).flatMap((questions) => questions.flatMap(({ question, answer, fix }) => [question, ...answer, fix]));

describe('CEO and spot-the-mistake data', () => {
  it('finds the data of every lab that has it', () => {
    expect(Object.keys(ceoSets).length).toBeGreaterThan(0);
    expect(Object.keys(spotSets).length).toBeGreaterThan(0);
  });

  it.for([...ceoTexts, ...spotTexts].filter((text) => text.includes('$')))('renders its maths with no stray dollar signs: %s', (text) => {
    const { container } = render(<MathText>{text}</MathText>);

    expect(container.textContent).not.toContain('$');
  });
});
