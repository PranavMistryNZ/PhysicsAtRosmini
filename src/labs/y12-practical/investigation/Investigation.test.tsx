import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeAll, beforeEach, expect, test } from 'vitest';
import { LabPathContext } from '../../../components/layout/LabPath';
import { installCanvasBrowser } from '../../../test/browserFakes';
import { Investigation } from './Investigation';

beforeAll(installCanvasBrowser);
beforeEach(() => localStorage.clear());

const renderInvestigation = () =>
  render(
    <MemoryRouter>
      <LabPathContext value="/y12/practical">
        <Investigation />
      </LabPathContext>
    </MemoryRouter>,
  );

test('the investigation opens on planning with an empty mark sheet', () => {
  renderInvestigation();

  expect(screen.getByRole('heading', { name: 'Plan' })).toBeInTheDocument();
  expect(screen.getByRole('complementary', { name: 'Mark sheet' })).toHaveTextContent('Not achieved yet');
});

test('a step that needs readings asks for them first', async () => {
  renderInvestigation();

  await userEvent.click(screen.getByRole('tab', { name: 'Results' }));

  expect(screen.getByText('Take your readings in the Collect step first.')).toBeInTheDocument();
});

test('taking readings opens the results table', async () => {
  renderInvestigation();

  await userEvent.click(screen.getByRole('tab', { name: 'Collect' }));
  await userEvent.click(screen.getByRole('button', { name: 'Take readings' }));
  await userEvent.click(screen.getByRole('button', { name: 'Next' }));

  expect(screen.getByRole('heading', { name: 'Results' })).toBeInTheDocument();
  expect(screen.queryByText('Take your readings in the Collect step first.')).not.toBeInTheDocument();
});

test('the chosen step is still there after a reload', async () => {
  const first = renderInvestigation();
  await userEvent.click(screen.getByRole('tab', { name: 'Accuracy' }));
  first.unmount();

  renderInvestigation();

  expect(screen.getByRole('heading', { name: 'Accuracy' })).toBeInTheDocument();
});
