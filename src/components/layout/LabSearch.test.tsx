import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { fakeDefinition } from '../../test/fakeLab';
import { LabSearch } from './LabSearch';

const SOURCES = { 'first/intro': 'Waves carry energy', 'second/only': 'Standing waves have nodes' };

const renderSearch = (loadSearchSources: () => Promise<typeof SOURCES>) => {
  const definition = { ...fakeDefinition(), loadSearchSources };
  render(
    <MemoryRouter>
      <LabSearch labPath="/y13/modern" definition={definition} />
    </MemoryRouter>,
  );
};

const searchBox = () => screen.getByRole('searchbox', { name: 'Search this lab' });

// jsdom applies the rules inside every media query, so it always sees the field hidden behind the short screen icon.
const openSearch = () => userEvent.click(screen.getByRole('button', { name: 'Open search' }));

const renderOpenSearch = async (loadSearchSources: () => Promise<typeof SOURCES>) => {
  renderSearch(loadSearchSources);
  await openSearch();
};

describe('lab search', () => {
  it('lists the views whose text has every word typed', async () => {
    await renderOpenSearch(async () => SOURCES);

    await userEvent.type(searchBox(), 'standing nodes');

    expect(await screen.findByRole('link', { name: 'Second topic: 1.1 Only view' })).toHaveAttribute('href', '/y13/modern/second/only');
    expect(screen.queryByRole('link', { name: 'First topic: 0.1 Intro' })).toBeNull();
  });

  it('shares one download between quick keystrokes', async () => {
    let finish: (sources: typeof SOURCES) => void = () => {};
    const load = vi.fn(() => new Promise<typeof SOURCES>((resolve) => (finish = resolve)));
    await renderOpenSearch(load);

    await userEvent.type(searchBox(), 'wav');
    await act(async () => finish(SOURCES));

    expect(load).toHaveBeenCalledTimes(1);
    expect(await screen.findAllByRole('link')).toHaveLength(2);
  });

  it('shows an error when the download fails, and clears it when a later try works', async () => {
    const load = vi.fn<() => Promise<typeof SOURCES>>().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(SOURCES);
    await renderOpenSearch(load);

    await userEvent.type(searchBox(), 'w');
    expect(await screen.findByRole('alert')).toHaveTextContent('Search could not load');

    await userEvent.type(searchBox(), 'a');

    expect(await screen.findAllByRole('link')).toHaveLength(2);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('opens the field from the search icon and focuses it', async () => {
    renderSearch(async () => SOURCES);

    await openSearch();

    expect(searchBox()).toHaveFocus();
  });

  it('clears the query and the results once a result is opened', async () => {
    await renderOpenSearch(async () => SOURCES);
    await userEvent.type(searchBox(), 'standing');

    await userEvent.click(await screen.findByRole('link', { name: 'Second topic: 1.1 Only view' }));

    expect(screen.queryByRole('link', { name: 'Second topic: 1.1 Only view' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Open search' })).toBeDefined();
  });
});
