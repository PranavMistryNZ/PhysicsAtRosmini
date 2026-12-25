import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RESET_GUIDES, SET_DEGREES, SKILL_GUIDES } from '../calculator/fxcg50Guides';
import { visit } from './pageTestHelpers';

describe('fx-CG50 calculator page', () => {
  it('warns students to check the angle mode after a reset, before the reset steps', async () => {
    visit('/calculator');

    const warning = await screen.findByRole('heading', { name: 'After any reset: check the angle' });
    const reset = screen.getByRole('heading', { name: 'Reset everything (Initialize All)' });

    expect(warning.compareDocumentPosition(reset) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('ends every reset with the confirm key and setting degrees again', () => {
    for (const guide of RESET_GUIDES) {
      const last = guide.steps.at(-1);

      expect(last?.keys).toEqual(['F1 (Yes)']);
      expect(last?.then).toMatch(/set degrees again/);
    }
  });

  it('shows the degree steps as printed keys in order', async () => {
    visit('/calculator');

    const panel = (await screen.findByRole('heading', { name: SET_DEGREES.title })).closest('section');
    const keys = within(panel ?? document.body)
      .getAllByText((_, element) => element?.tagName === 'KBD')
      .map((key) => key.textContent);

    expect(keys).toEqual(['SHIFT', 'MENU (SET UP)', '▼', 'F1 (Deg)', 'EXIT']);
  });

  it('gives every guide a unique anchor so lessons can link to it', () => {
    const ids = [SET_DEGREES, ...RESET_GUIDES, ...SKILL_GUIDES].map((guide) => guide.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('lists the page on the rail beside My progress', async () => {
    visit('/calculator');

    expect(await screen.findByRole('link', { name: /CALC/ })).toHaveAttribute('aria-current', 'page');
  });
});
