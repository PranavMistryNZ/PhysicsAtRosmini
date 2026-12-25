import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CALCULATOR_MODELS } from '../calculator/calculatorModels';
import { SKILL_GUIDES } from '../calculator/fxcg50Guides';
import { visit } from './pageTestHelpers';

const keysIn = (section: HTMLElement) =>
  within(section)
    .getAllByText((_, element) => element?.tagName === 'KBD')
    .map((key) => key.textContent);

describe('calculator check page', () => {
  it('warns students to check the angle mode before the model cards', async () => {
    visit('/calculator');

    const warning = await screen.findByRole('heading', { name: 'After any reset: check the angle' });
    const tabs = screen.getByRole('tablist', { name: 'Calculator model' });

    expect(warning.compareDocumentPosition(tabs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('gives every model a set degrees guide and at least one reset', () => {
    for (const model of CALCULATOR_MODELS) {
      expect(model.setDegrees.steps.length, model.id).toBeGreaterThan(0);
      expect(model.resets.length, model.id).toBeGreaterThan(0);
    }
  });

  it('shows the fx-CG50 degree steps as printed keys in order', async () => {
    visit('/calculator');

    const section = (await screen.findByRole('heading', { name: 'Set degrees' })).closest('section');

    expect(keysIn(section ?? document.body)).toEqual(['SHIFT', 'MENU (SET UP)', '▼', 'F1 (Deg)', 'EXIT']);
  });

  it('swaps the card when another model tab is chosen', async () => {
    const user = userEvent.setup();
    visit('/calculator');

    await user.click(await screen.findByRole('tab', { name: 'TI-84 Plus CE' }));
    const section = screen.getByRole('heading', { name: 'Set degrees' }).closest('section');

    expect(keysIn(section ?? document.body)).toContain('mode');
  });

  it('gives every guide a unique anchor so lessons can link to it', () => {
    const ids = [...CALCULATOR_MODELS.flatMap((model) => [model.setDegrees, ...model.resets, ...model.problems]), ...SKILL_GUIDES].map((guide) => guide.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('lists the page on the rail beside My progress', async () => {
    visit('/calculator');

    expect(await screen.findByRole('link', { name: /CALC/ })).toHaveAttribute('aria-current', 'page');
  });
});
