import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, expect, test, vi } from 'vitest';
import { installCanvasBrowser } from '../../../../test/browserFakes';
import { transformById } from '../../plotter';
import { newInvestigation } from '../../storage';
import { defaultValues, fitRun, makeRun } from '../collect';
import { EXPERIMENTS } from '../experiments';
import type { InvestigationState } from '../types';
import { GradientStep } from './GradientStep';

beforeAll(installCanvasBrowser);

const [experiment] = EXPERIMENTS;
if (!experiment) throw new Error('no experiments');

const run = makeRun(experiment, 1, defaultValues(experiment), 1);
const fit = fitRun(run, experiment, experiment.transform, []);
if (!fit) throw new Error('no fit');
const rightUnit = transformById(experiment.transform).gradientUnit(experiment.dv.unit, experiment.iv.unit);

const renderStep = (patch: Partial<InvestigationState>) => {
  const update = vi.fn<(patch: Partial<InvestigationState>) => void>();
  const state = { ...newInvestigation(experiment.id, 1), collected: true, transform: experiment.transform, ...patch };
  render(<GradientStep state={state} experiment={experiment} run={run} update={update} />);

  return update;
};

test('the right gradient with the right unit is confirmed', () => {
  renderStep({ gradient: String(fit.m), gradientUnit: rightUnit });

  expect(screen.getByText(/The gradient and its unit match the line/)).toBeInTheDocument();
});

test('the right gradient with the wrong unit points at the unit', () => {
  renderStep({ gradient: String(fit.m), gradientUnit: 'not a unit' });

  expect(screen.getByText(/the number is right, but the unit is not/i)).toBeInTheDocument();
});

test('a gradient far from the line is rejected', () => {
  renderStep({ gradient: String(fit.m * 3), gradientUnit: rightUnit });

  expect(screen.getByText(/not close to the gradient of the line/)).toBeInTheDocument();
});

test('unticking a reading leaves that reading out of the line', async () => {
  const update = renderStep({});
  const [first] = run.readings;
  if (!first) throw new Error('no readings');

  await userEvent.click(screen.getAllByRole('checkbox')[0] as HTMLElement);

  expect(update).toHaveBeenCalledWith({ excluded: [first.iv] });
});
