import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { describe, expect, it } from 'vitest';
import { writeValue } from '../../progress/storage';
import { rearrangeFormulas, variablesOf } from './formulas';
import { RearrangeTrainer } from './RearrangeTrainer';
import { formulasIn } from './selection';
import { StepText } from './StepText';

const KEY = 'test-rr-done';

const defined = <T,>(value: T | undefined): T => {
  if (value === undefined) throw new Error('expected a value');

  return value;
};

const first = defined(rearrangeFormulas[0]);
const second = defined(rearrangeFormulas[1]);

const saved = () => JSON.parse(localStorage.getItem(KEY) ?? 'null');
const field = () => screen.getByRole('textbox', { name: 'Your rearranged expression' });
const inputField = () => {
  const input = field();
  if (!(input instanceof HTMLInputElement)) throw new Error('the answer field is not an input');

  return input;
};

describe('RearrangeTrainer', () => {
  it('starts on the first formula that is not done', () => {
    writeValue(KEY, { [first.id]: true });
    render(<RearrangeTrainer storageKey={KEY} startingStandard="91170" />);

    expect(screen.getByRole('heading', { name: second.name })).toBeTruthy();
  });

  it('saves a correct answer, ticks it, and keeps other entries', async () => {
    writeValue(KEY, { 'unknown-id': true });
    render(<RearrangeTrainer storageKey={KEY} startingStandard="91170" />);

    await userEvent.type(field(), `${first.answer}{Enter}`);

    expect(screen.getByRole('status').textContent).toContain('Correct!');
    expect(saved()).toEqual({ 'unknown-id': true, [first.id]: true });
    expect(screen.getByText(', done')).toBeTruthy();
    expect(screen.getByText('1 of 39 done')).toBeTruthy();
  });

  it('does not save a wrong answer', async () => {
    render(<RearrangeTrainer storageKey={KEY} startingStandard="91170" />);

    await userEvent.type(field(), '1{Enter}');

    expect(screen.getByRole('status').textContent).not.toContain('Correct!');
    expect(saved()).toBeNull();
  });

  it('does not save an extra challenge', async () => {
    render(<RearrangeTrainer storageKey={KEY} startingStandard="91170" />);

    await userEvent.selectOptions(screen.getByLabelText('Extra challenge: rearrange for'), 'f');
    expect(screen.getByText('(extra challenge)')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Show the steps' }).hasAttribute('disabled')).toBe(true);

    await userEvent.type(field(), '1/(1/d_o + 1/d_i){Enter}');

    expect(screen.getByRole('status').textContent).toContain('Correct!');
    expect(saved()).toBeNull();
  });

  it('shows hints one at a time, capped at the step count, and then all steps', async () => {
    render(<RearrangeTrainer storageKey={KEY} startingStandard="91170" />);
    const hint = screen.getByRole('button', { name: 'Hint' });

    for (let i = 0; i < first.steps.length + 2; i++) await userEvent.click(hint);
    expect(screen.getByText(`Hint ${first.steps.length} of ${first.steps.length}:`)).toBeTruthy();

    await userEvent.click(screen.getByRole('button', { name: 'Show the steps' }));
    expect(screen.getByText(`${first.steps.length}.`)).toBeTruthy();
  });

  it('moves to the next formula and wraps at the end', async () => {
    render(<RearrangeTrainer storageKey={KEY} startingStandard="91170" />);
    // The card is remounted for each formula, so find the button again each time.
    const next = () => userEvent.click(screen.getByRole('button', { name: 'Next formula →' }));

    await next();
    expect(screen.getByRole('heading', { name: second.name })).toBeTruthy();

    for (let i = 1; i < formulasIn('91170').length; i++) await next();
    expect(screen.getByRole('heading', { name: first.name })).toBeTruthy();
  });

  it('keeps focus on Next and the extra challenge menu, and clears the answer, verdict and help', async () => {
    render(<RearrangeTrainer storageKey={KEY} startingStandard="91170" />);
    const menu = screen.getByLabelText('Extra challenge: rearrange for');
    const next = screen.getByRole('button', { name: 'Next formula →' });

    await userEvent.type(field(), `${first.answer}{Enter}`);
    await userEvent.click(screen.getByRole('button', { name: 'Hint' }));
    await userEvent.selectOptions(menu, 'f');
    expect(document.activeElement).toBe(menu);
    expect(screen.getByRole('status').textContent).toBe('');
    expect(screen.queryByText(/^Hint 1 of/)).toBeNull();
    expect(field().getAttribute('value')).toBe('');

    await userEvent.type(field(), 'x');
    await userEvent.click(next);
    expect(document.activeElement).toBe(next);
    expect(field().getAttribute('value')).toBe('');
  });

  it('switches standard and lists that standard only', async () => {
    render(<RearrangeTrainer storageKey={KEY} startingStandard="91170" />);

    await userEvent.click(screen.getByRole('button', { name: 'Electricity' }));

    const electricity = defined(rearrangeFormulas.find((formula) => formula.standard === '91173'));
    expect(screen.getByRole('heading', { name: electricity.name })).toBeTruthy();
    expect(screen.queryByRole('button', { name: new RegExp(`^${first.name}$`) })).toBeNull();
  });

  it('inserts keypad text at the cursor and replaces a selection', async () => {
    render(<RearrangeTrainer storageKey={KEY} startingStandard="91170" />);
    const input = inputField();
    const keypad = within(screen.getByRole('group', { name: 'Keypad' }));

    await userEvent.type(input, 'ab');
    act(() => input.setSelectionRange(1, 1));
    await userEvent.click(keypad.getByRole('button', { name: '2' }));
    expect(input.value).toBe('a2b');

    act(() => input.setSelectionRange(0, 2));
    await userEvent.click(keypad.getByRole('button', { name: '1' }));
    expect(input.value).toBe('1b');
    expect(document.activeElement).toBe(input);
  });

  it('resets progress to an empty object', async () => {
    writeValue(KEY, { [first.id]: true, 'unknown-id': true });
    render(<RearrangeTrainer storageKey={KEY} startingStandard="91170" />);

    await userEvent.click(screen.getByRole('button', { name: 'Reset my progress' }));

    expect(saved()).toEqual({});
    expect(screen.getByText('0 of 39 done')).toBeTruthy();
  });

  it('has one status region', () => {
    render(<RearrangeTrainer storageKey={KEY} startingStandard="all" />);

    expect(screen.getAllByRole('status')).toHaveLength(1);
  });
});

describe('StepText', () => {
  it('renders the maths in every step of every formula', () => {
    for (const formula of rearrangeFormulas) {
      for (const step of formula.steps) {
        const { unmount } = render(<StepText step={step} variables={variablesOf(formula)} />);
        unmount();
      }
    }
  });
});
