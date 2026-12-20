import { render, screen, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { MARK_ROWS } from './marking';
import { MarkSheet } from './MarkSheet';

const ROWS_OF = (level: string) => MARK_ROWS.filter((row) => row.level === level).map(({ id }) => id);

test('an empty sheet says no level is reached and ticks nothing', () => {
  render(<MarkSheet earned={new Set()} />);

  expect(screen.getByText('Not achieved yet', { selector: 'strong' })).toBeInTheDocument();
  expect(screen.queryAllByRole('img', { name: 'Earned' })).toHaveLength(0);
  expect(screen.getAllByRole('img', { name: 'Not earned' })).toHaveLength(MARK_ROWS.length);
});

test('every Achieved row earned reads Achieved', () => {
  render(<MarkSheet earned={new Set(ROWS_OF('A'))} />);

  expect(screen.getByText('Achieved', { selector: 'strong' })).toBeInTheDocument();
  expect(screen.getAllByRole('img', { name: 'Earned' })).toHaveLength(ROWS_OF('A').length);
});

test('Achieved, Merit and two Excellence rows earned reads Excellence', () => {
  const earned = new Set([...ROWS_OF('A'), ...ROWS_OF('M'), ...ROWS_OF('E').slice(0, 2)]);
  render(<MarkSheet earned={earned} />);

  const sheet = screen.getByRole('complementary', { name: 'Mark sheet' });

  expect(within(sheet).getByText('Excellence', { selector: 'strong' })).toBeInTheDocument();
});
