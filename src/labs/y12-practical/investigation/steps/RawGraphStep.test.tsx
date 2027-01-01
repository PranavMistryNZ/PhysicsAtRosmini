import { render, screen } from '@testing-library/react';
import { beforeAll, expect, test } from 'vitest';
import { installCanvasBrowser } from '../../../../test/browserFakes';
import { newInvestigation } from '../../storage';
import { defaultValues, makeRun } from '../collect';
import { EXPERIMENTS } from '../experiments';
import type { InvestigationState } from '../types';
import { RawGraphStep, trialCurve } from './RawGraphStep';

beforeAll(installCanvasBrowser);

const experiment = EXPERIMENTS.find(({ transform }) => transform !== 'x');
if (!experiment) throw new Error('no curved experiment');

const run = makeRun(experiment, 1, defaultValues(experiment), 1);

const renderStep = (patch: Partial<InvestigationState>) => {
  const state = { ...newInvestigation(experiment.id, 1), collected: true, ...patch };
  render(<RawGraphStep state={state} experiment={experiment} run={run} update={() => undefined} />);
};

test('a wrong test-fit shape points the student at where the curve misses the points', () => {
  renderStep({ shape: 'x' });

  expect(screen.getByRole('status')).toHaveTextContent(/where the dashed curve misses the points/);
});

test('a 1/x test fit falls even when the points rise', () => {
  const rising = [1, 2, 3, 4, 5].map((x) => ({ id: x, x, y: Math.sqrt(x) }));
  const curve = trialCurve('inv', rising);
  if (!curve) throw new Error('no curve');

  expect(curve(1)).toBeGreaterThan(curve(5));
});

test('the right test-fit shape is confirmed', () => {
  renderStep({ shape: experiment.transform });

  expect(screen.getByRole('status')).toHaveTextContent(/runs through the points/);
});
