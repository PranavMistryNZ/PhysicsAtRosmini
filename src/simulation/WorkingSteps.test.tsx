import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { WorkingSteps, type WorkingStep } from './WorkingSteps';

const STEPS: WorkingStep[] = [
  { title: 'Wavelength', text: '$\\lambda = 0.50$ m' },
  { title: 'Speed', text: '$v = f\\lambda = 340$ m s⁻¹' },
];

const listItems = () => screen.queryAllByRole('listitem');

describe('WorkingSteps', () => {
  it('hides the working until asked, then reveals one step at a time', async () => {
    render(<WorkingSteps steps={STEPS} />);

    expect(listItems()).toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: 'Show step 1' }));
    expect(listItems()).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: 'Next step' }));
    expect(listItems()).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Next step' })).toBeDisabled();
  });

  it('shows every step at once and hides them again', async () => {
    render(<WorkingSteps steps={STEPS} />);

    await userEvent.click(screen.getByRole('button', { name: 'Show all' }));
    expect(listItems()).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Hide' }));
    expect(listItems()).toHaveLength(0);
  });

  it('renders the maths in each step', async () => {
    render(<WorkingSteps steps={STEPS} />);

    await userEvent.click(screen.getByRole('button', { name: 'Show all' }));
    expect(listItems()[0]?.querySelector('.katex')).not.toBeNull();
  });

  it('keeps the revealed steps when the numbers change', async () => {
    const { rerender } = render(<WorkingSteps steps={STEPS} />);

    await userEvent.click(screen.getByRole('button', { name: 'Show step 1' }));
    rerender(<WorkingSteps steps={[{ title: 'Wavelength', text: '$\\lambda = 0.25$ m' }, ...STEPS.slice(1)]} />);
    expect(listItems()).toHaveLength(1);
    expect(listItems()[0]?.textContent).toContain('0.25');
  });
});
