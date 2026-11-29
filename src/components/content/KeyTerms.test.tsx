import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { LabPathContext } from '../layout/LabPath';
import { KeyTerms, type TermGroup } from './KeyTerms';

const GROUPS: readonly TermGroup[] = [
  { title: 'Light', to: 'light/intro', linkText: 'Light intro', terms: [{ name: 'Photon', meaning: 'A packet of light.' }] },
  { title: 'Matter', to: 'matter/intro', linkText: 'Matter intro', terms: [{ name: 'Atom', meaning: 'Matter made of a nucleus and electrons.' }, { name: 'Ion', meaning: 'A charged atom.' }] },
];

describe('key terms', () => {
  it('shows only the matching terms, drops empty groups and says how many match', async () => {
    render(
      <MemoryRouter>
        <LabPathContext value="/y12/lab">
          <KeyTerms groups={GROUPS} />
        </LabPathContext>
      </MemoryRouter>,
    );

    await userEvent.type(screen.getByRole('searchbox', { name: 'Filter key terms' }), 'charged');

    expect(screen.getByRole('heading', { name: 'Ion' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Photon' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Light' })).not.toBeInTheDocument();
    expect(screen.getByText('1 of 3 terms match.')).toBeInTheDocument();
  });
});
