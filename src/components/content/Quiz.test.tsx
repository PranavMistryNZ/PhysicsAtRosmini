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

  it('locks a question after it is answered, so a second click changes nothing', async () => {
    const onComplete = vi.fn();
    render(<Quiz questions={[questions[0] as QuizQuestion]} onComplete={onComplete} />);

    await answer(1, true);
    await answer(1, false);
    await userEvent.click(within(questionRegion(1)).getByRole('button', { name: /Right/ }));

    expect(screen.getByText('Score: 1 / 1')).toBeInTheDocument();
    expect(within(questionRegion(1)).getByText(/Correct\./)).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalledExactlyOnceWith(1, 1);
    for (const button of within(questionRegion(1)).getAllByRole('button')) expect(button).toHaveAttribute('aria-disabled', 'true');
  });

  it('typesets formulas in the prompt, the options and the explanation', async () => {
    const mathQuestion: QuizQuestion = { id: 'm', prompt: 'Find $E = mc^2$', options: ['$v = f\\lambda$', 'plain'], answerIndex: 0, explanation: 'Because $p = mv$.' };
    render(<Quiz questions={[mathQuestion]} />);
    const region = within(questionRegion(1));
    expect(region.getAllByRole('button')[0]?.querySelector('.katex')).not.toBeNull();

    await userEvent.click(region.getAllByRole('button')[0] as HTMLElement);

    expect(region.getByRole('status').querySelector('.katex')).not.toBeNull();
    expect(questionRegion(1).querySelectorAll('.katex')).toHaveLength(3);
    expect(questionRegion(1)).not.toHaveTextContent('$');
  });

  it('keeps keyboard focus on the option that was chosen', async () => {
    render(<Quiz questions={questions} />);

    await answer(1, false);

    const chosenOption = within(questionRegion(1)).getByRole('button', { name: /Wrong/ });
    expect(chosenOption).toHaveFocus();
  });

  it('has a live region for the explanation before any answer, and announces the result in it', async () => {
    render(<Quiz questions={questions} />);
    const status = within(questionRegion(1)).getByRole('status');
    expect(status).toBeEmptyDOMElement();

    await answer(1, false);

    expect(within(questionRegion(1)).getByRole('status')).toBe(status);
    expect(status).toHaveTextContent('Not quite. Because.');
  });

  it('labels the right answer and a wrong pick in words, not only colour', async () => {
    render(<Quiz questions={questions} />);

    await answer(1, false);

    const region = within(questionRegion(1));
    expect(region.getByRole('button', { name: /Right.*Correct answer/ })).toBeInTheDocument();
    expect(region.getByRole('button', { name: /Wrong.*Your answer, not correct/ })).toBeInTheDocument();
  });

  it('labels a right pick as the correct answer only', async () => {
    render(<Quiz questions={questions} />);

    await answer(1, true);

    const region = within(questionRegion(1));
    expect(region.getByRole('button', { name: /Right.*Correct answer/ })).toBeInTheDocument();
    expect(region.queryByText(/not correct/)).toBeNull();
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
    for (const button of within(questionRegion(1)).getAllByRole('button')) expect(button).not.toHaveAttribute('aria-disabled', 'true');
  });
});
