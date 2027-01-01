import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GuidedProblem, type GuidedProblemData, markStep } from './GuidedProblem';

const problem: GuidedProblemData = {
  question: 'Find the photon energy.',
  given: ['$\\lambda = 500$ nm'],
  find: '$E$',
  steps: [
    { prompt: 'Energy in joules.', hint: 'Use $E = hc/\\lambda$.', answer: 3.98e-19, unit: 'J', working: '$E = 3.98 \\times 10^{-19}$ J' },
    { prompt: 'Energy in eV.', hint: 'Divide by $e$.', answer: 2.49, unit: 'eV', working: '$E = 2.49$ eV' },
  ],
};

describe('markStep', () => {
  it('accepts an answer within rounding of the expected value, typed in any common form', () => {
    expect(markStep('3.98e-19', 3.98e-19).isRight).toBe(true);
    expect(markStep('3.99 x 10^-19', 3.98e-19).isRight).toBe(true);
    expect(markStep('4.2e-19', 3.98e-19).isRight).toBe(false);
  });

  it('names a joule and electronvolt mix-up', () => {
    expect(markStep('2.49', 3.98e-19).message).toMatch(/joules or electronvolts/);
  });

  it('names a nanometre slip', () => {
    expect(markStep('3.98e-28', 3.98e-19).message).toMatch(/nanometres/);
  });

  it('asks for a number when the answer is not one', () => {
    expect(markStep('abc', 1).message).toMatch(/Type a number/);
  });
});

describe('GuidedProblem', () => {
  it('opens the next step only after the current one is right', () => {
    render(<GuidedProblem createProblem={() => problem} />);

    expect(screen.queryByText('Energy in eV.')).toBeNull();
    fireEvent.change(screen.getByLabelText('Your answer'), { target: { value: '3.98e-19' } });
    fireEvent.click(screen.getByRole('button', { name: 'Check' }));

    expect(screen.getByText('Energy in eV.')).toBeInTheDocument();
  });

  it('shows the worked step when asked', () => {
    render(<GuidedProblem createProblem={() => problem} />);

    fireEvent.click(screen.getByRole('button', { name: 'Show me' }));

    expect(screen.getByText(/Worked step/)).toBeInTheDocument();
    expect(screen.getByText('Energy in eV.')).toBeInTheDocument();
  });
});
