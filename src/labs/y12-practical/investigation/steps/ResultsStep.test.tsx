import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { newInvestigation } from '../../storage';
import { defaultValues, makeRun } from '../collect';
import { experimentById } from '../experiments';
import type { ExperimentId, InvestigationState } from '../types';
import { ResultsStep } from './ResultsStep';

const renderStep = (id: ExperimentId, patch: Partial<InvestigationState> = {}) => {
  const experiment = experimentById(id);
  const run = makeRun(experiment, 1, defaultValues(experiment), 1);
  const state = { ...newInvestigation(id, 1), collected: true, ...patch };
  render(<ResultsStep state={state} experiment={experiment} run={run} update={() => undefined} />);
};

test('readings already in SI show the mean without asking for a conversion', () => {
  renderStep('trolley');

  expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: /^Mean/ })).toBeInTheDocument();
});

test('a saved right conversion still shows the mean when the student comes back', () => {
  renderStep('pendulum', { unitFactor: '0.1' });

  expect(screen.getByRole('combobox', { name: /Convert/ })).toHaveValue('0.1');
  expect(screen.getByRole('columnheader', { name: /^Mean/ })).toBeInTheDocument();
});
