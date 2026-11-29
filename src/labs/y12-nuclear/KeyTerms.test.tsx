import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { LabPathContext } from '../../components/layout/LabPath';
import { KeyTerms } from './KeyTerms';
import { KEY_TERM_COUNT, KEY_TERM_GROUPS } from './keyTermData';

const renderTerms = () =>
  render(
    <MemoryRouter>
      <LabPathContext value="/y12/nuclear">
        <KeyTerms />
      </LabPathContext>
    </MemoryRouter>,
  );

describe('key terms', () => {
  it('holds 25 terms in three groups of 11, 8 and 6', () => {
    expect(KEY_TERM_GROUPS.map((group) => group.terms.length)).toEqual([11, 8, 6]);
    expect(KEY_TERM_COUNT).toBe(25);
  });

  it('shows only the matching terms and says how many match', async () => {
    renderTerms();

    await userEvent.type(screen.getByRole('searchbox', { name: 'Filter the key terms' }), 'half-life');

    expect(screen.getByRole('heading', { name: 'Half-life (τ)' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Nucleus' })).not.toBeInTheDocument();
    expect(screen.getByText(/of 25 terms match/)).toBeInTheDocument();
  });

  it('hides a group when none of its terms match', async () => {
    renderTerms();

    await userEvent.type(screen.getByRole('searchbox', { name: 'Filter the key terms' }), 'moderator');

    expect(screen.queryByRole('heading', { name: 'Radioactivity' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nuclear reactions and power' })).toBeInTheDocument();
  });
});
