import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Quiz, type QuizQuestion } from './Quiz';

const questions: QuizQuestion[] = [
  { id: 'a', prompt: 'First?', options: ['Right', 'Wrong'], answerIndex: 0, explanation: 'Because.' },
  { id: 'b', prompt: 'Second?', options: ['Wrong', 'Right'], answerIndex: 1, explanation: 'Since.' },
  { id: 'c', prompt: 'Third?', options: ['Right', 'Wrong'], answerIndex: 0, explanation: 'So.' },
  { id: 'd', prompt: 'Fourth?', options: ['Wrong', 'Right'], answerIndex: 1, explanation: 'Thus.' },
];

const questionRegion = (number: number) => screen.getByRole('region', { name: `Question ${number}` });

/** Clicks the right or the wrong option of question number (1 is the first). */
const answer = async (number: number, isRight: boolean) => {
  const question = questions[number - 1];
  if (!question) throw new Error(`test setup: no question ${number}`);

  const wrongIndex = question.answerIndex === 0 ? 1 : 0;
  const option = question.options[isRight ? question.answerIndex : wrongIndex];
  await userEvent.click(within(questionRegion(number)).getByRole('button', { name: `${option}` }));
};

describe('Quiz', () => {
  it('scores right answers and explains each pick', async () => {
    render(<Quiz questions={questions} />);

    await answer(1, true);
    await answer(2, false);

    expect(screen.getByText('Score: 1 / 4')).toBeInTheDocument();
    expect(within(questionRegion(1)).getByText(/Correct\./)).toBeInTheDocument();
    expect(within(questionRegion(2)).getByText(/Not quite\./)).toBeInTheDocument();
  });

  it('locks a question after it is answered', async () => {
    render(<Quiz questions={questions} />);

    await answer(1, true);

    for (const button of within(questionRegion(1)).getAllByRole('button')) expect(button).toBeDisabled();
  });

  it('calls onComplete once, with the score, when the last question is answered', async () => {
    const onComplete = vi.fn();
    render(<Quiz questions={questions} onComplete={onComplete} />);

    await answer(1, true);
    await answer(2, true);
    await answer(3, true);
    expect(onComplete).not.toHaveBeenCalled();

    await answer(4, false);

    expect(onComplete).toHaveBeenCalledExactlyOnceWith(3, 4);
  });

  it.each([
    ['Ready for the Problems tab.', [true, true, true, false]],
    ['Nearly there.', [true, true, false, false]],
    ['Work back through', [true, false, false, false]],
  ])('ends with the advice "%s"', async (advice, rightAnswers) => {
    render(<Quiz questions={questions} />);

    for (const [index, isRight] of rightAnswers.entries()) await answer(index + 1, isRight);

    expect(screen.getByText(new RegExp(advice))).toBeInTheDocument();
  });

  it('starts again with every question open', async () => {
    render(<Quiz questions={questions} />);
    await answer(1, true);

    await userEvent.click(screen.getByRole('button', { name: 'Start again' }));

    expect(screen.getByText('Score: 0 / 4')).toBeInTheDocument();
    for (const button of within(questionRegion(1)).getAllByRole('button')) expect(button).toBeEnabled();
  });
});
