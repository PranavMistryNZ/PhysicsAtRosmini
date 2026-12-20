import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, test } from 'vitest';
import { LabPathContext } from '../layout/LabPath';
import { TopicFooter } from './TopicFooter';

const renderFooter = (view: string, practice?: string) =>
  render(
    <MemoryRouter>
      <LabPathContext value="/y12/mechanics">
        <TopicFooter ratingsKey="footer-test" statements={[]} tip="Show units." topic="launch" view={view} practice={practice} />
      </LabPathContext>
    </MemoryRouter>,
  );

test('a topic with a practice view sends the tip link there', () => {
  renderFooter('graphs', 'practice');

  expect(screen.getByRole('link', { name: /practice questions/ })).toHaveAttribute('href', '/y12/mechanics/launch/practice');
});

test('the practice view does not link to itself', () => {
  renderFooter('practice', 'practice');

  expect(screen.queryByRole('link')).not.toBeInTheDocument();
});

test('a topic without a practice view still links the problems and the quick check to each other', () => {
  renderFooter('problems');

  expect(screen.getByRole('link', { name: /quick check/ })).toHaveAttribute('href', '/y12/mechanics/launch/check');
});
