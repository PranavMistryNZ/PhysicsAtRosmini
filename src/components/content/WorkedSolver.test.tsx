import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { WorkedSolver } from './WorkedSolver';

const FIELDS = [{ label: 'Mass (kg)', initial: '2' }];
const solve = ([mass = NaN]: readonly number[]) => (mass > 0 ? [{ title: 'Weight.', tex: `F = ${mass * 10}` }] : undefined);

test('the worked solution follows the numbers the student types', () => {
  render(<WorkedSolver fields={FIELDS} solve={solve} invalidText="Enter a mass." />);

  fireEvent.change(screen.getByLabelText('Mass (kg)'), { target: { value: '3' } });

  expect(screen.getByText('Weight.')).toBeInTheDocument();
  expect(screen.queryByText('Enter a mass.')).not.toBeInTheDocument();
});

test('a blank box shows what to enter instead of the steps', () => {
  render(<WorkedSolver fields={FIELDS} solve={solve} invalidText="Enter a mass." />);

  fireEvent.change(screen.getByLabelText('Mass (kg)'), { target: { value: '' } });

  expect(screen.getByText('Enter a mass.')).toBeInTheDocument();
  expect(screen.queryByText('Weight.')).not.toBeInTheDocument();
});
