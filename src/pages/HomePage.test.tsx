import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fakeDefinition, labMeta } from '../test/fakeLab';
import { mechSummary, saveJson, visit } from './pageTestHelpers';

const openLabs = ['y13modern', 'y12mech'] as const;

beforeEach(() => {
  for (const id of openLabs) Object.assign(labMeta(id), { load: async () => ({ default: fakeDefinition() }) });
});

afterEach(() => {
  for (const id of openLabs) Reflect.deleteProperty(labMeta(id), 'load');
});

const bandTitles = () => screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);

describe('home page cards', () => {
  it('lists Year 12, Year 13 then Scholarship, matching the year rail, with the labs in each', async () => {
    visit('/?year=all');

    expect(await screen.findByRole('heading', { name: 'Physics@Rosmini', level: 1 })).toBeInTheDocument();
    expect(bandTitles()).toEqual(['Year 12 · NCEA Level 2', 'Year 13 · NCEA Level 3', 'Scholarship · NZ Scholarship']);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(10);
  });

  it('shows the Scholarship lab without a credits chip', async () => {
    visit('/?year=schol');

    expect(await screen.findByRole('heading', { name: 'Scholarship Physics', level: 3 })).toBeInTheDocument();
    expect(screen.queryByText('0 credits')).toBeNull();
  });

  it('links a lab that is on the app and shows one that is not as Coming soon without a link', async () => {
    visit('/?year=13');

    const link = await screen.findByRole('link', { name: /Modern Physics/ });
    expect(link).toHaveAttribute('href', '/y13/modern');
    expect(screen.queryByRole('link', { name: /Wave Systems/ })).toBeNull();
    expect(screen.getAllByText('Coming soon')).toHaveLength(3);
  });

  it('counts the labs that are ready in each year', async () => {
    visit('/?year=all');

    expect(await screen.findByText('1 of 4 ready')).toBeInTheDocument();
    expect(screen.getByText('1 of 5 ready')).toBeInTheDocument();
    expect(screen.getByText('0 of 1 ready')).toBeInTheDocument();
  });
});

describe('the year in the address', () => {
  it('shows only the picked year and marks its rail link as current', async () => {
    visit('/?year=12');

    expect(await screen.findByRole('heading', { name: 'Year 12 Physics', level: 1 })).toBeInTheDocument();
    expect(bandTitles()).toEqual(['Year 12 · NCEA Level 2']);
    expect(screen.getByRole('link', { name: /Y12/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /Y13/ })).not.toHaveAttribute('aria-current');
  });

  it('shows only the Scholarship group for ?year=schol and marks its rail link as current', async () => {
    visit('/?year=schol');

    expect(await screen.findByRole('heading', { name: 'Scholarship Physics', level: 1 })).toBeInTheDocument();
    expect(bandTitles()).toEqual(['Scholarship · NZ Scholarship']);
    expect(screen.getByRole('link', { name: /SCH/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /Y12/ })).not.toHaveAttribute('aria-current');
  });

  it('goes Back to the year seen before', async () => {
    const router = visit('/?year=all');
    await userEvent.click(await screen.findByRole('link', { name: /Y12/ }));
    await userEvent.click(screen.getByRole('link', { name: /Y13/ }));
    expect(await screen.findByRole('heading', { name: 'Year 13 Physics' })).toBeInTheDocument();

    await act(() => router.navigate(-1));

    expect(await screen.findByRole('heading', { name: 'Year 12 Physics' })).toBeInTheDocument();
  });

  it.each([
    ['12', 'Year 12 Physics'],
    ['13', 'Year 13 Physics'],
    ['schol', 'Scholarship Physics'],
    ['all', 'Physics@Rosmini'],
  ])('uses the year %s the old site saved as plain text when the address has none', async (saved, title) => {
    localStorage.setItem('hub-year', saved);

    visit('/');

    expect(await screen.findByRole('heading', { name: title, level: 1 })).toBeInTheDocument();
  });

  it('ignores a year in the address that is not 12, 13 or all and uses the saved one', async () => {
    localStorage.setItem('hub-year', '13');

    visit('/?year=11');

    expect(await screen.findByRole('heading', { name: 'Year 13 Physics' })).toBeInTheDocument();
  });

  it('ignores a saved year that is not 12, 13 or all', async () => {
    localStorage.setItem('hub-year', 'banana');

    visit('/');

    expect(await screen.findByRole('heading', { name: 'Physics@Rosmini', level: 1 })).toBeInTheDocument();
  });

  it.each([
    ['Y12', '12'],
    ['Y13', '13'],
    ['SCH', 'schol'],
    ['ALL', 'all'],
  ])('saves the year picked with %s as plain text', async (link, saved) => {
    visit('/?year=all');

    await userEvent.click(await screen.findByRole('link', { name: new RegExp(link) }));

    expect(localStorage.getItem('hub-year')).toBe(saved);
  });
});

describe('revise next', () => {
  const panel = () => screen.getByRole('heading', { name: 'Revise next', level: 2 }).closest('section') as HTMLElement;

  it('lists the weak statements and low quizzes of a started lab, linking to the lab', async () => {
    saveJson('site-sum-y12mech', { ...mechSummary, weak: ['Projectile range'], quiz: [['Forces quick check', 2, 10]], t: Date.now() });

    visit('/?year=all');

    await screen.findByRole('heading', { name: 'Revise next', level: 2 });
    expect(within(panel()).getByRole('link', { name: /Mechanics/ })).toHaveAttribute('href', '/y12/mechanics');
    expect(within(panel()).getByText('Projectile range')).toBeInTheDocument();
    expect(within(panel()).getByText('Retry the Forces quiz (best 2/10)')).toBeInTheDocument();
  });

  it('keeps to the year picked', async () => {
    saveJson('site-sum-y12mech', { ...mechSummary, weak: ['Projectile range'], t: Date.now() });

    visit('/?year=13');

    await screen.findByRole('heading', { name: 'Year 13 Physics', level: 1 });
    expect(screen.queryByRole('heading', { name: 'Revise next' })).toBeNull();
  });
});

describe('filters and search', () => {
  const shownTitles = () => screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);

  it('shows only external topics when External is picked', async () => {
    visit('/?year=13');

    await userEvent.click(await screen.findByRole('button', { name: 'External' }));

    expect(shownTitles()).toEqual(['Wave Systems', 'Mechanical Systems', 'Electrical Systems']);
    expect(screen.getByRole('button', { name: 'External' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows only internal topics when Internal is picked', async () => {
    visit('/?year=13');

    await userEvent.click(await screen.findByRole('button', { name: 'Internal' }));

    expect(shownTitles()).toEqual(['Modern Physics']);
  });

  it('shows only labs on the app when Labs ready is picked, then everything again for All', async () => {
    visit('/?year=all');

    await userEvent.click(await screen.findByRole('button', { name: 'Labs ready' }));
    expect(shownTitles()).toEqual(['Mechanics', 'Modern Physics']);

    await userEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(shownTitles()).toHaveLength(10);
  });

  it('finds the Scholarship lab by the word scholarship', async () => {
    visit('/?year=all');

    await userEvent.type(await screen.findByRole('searchbox', { name: 'Search topics' }), 'scholarship');

    expect(shownTitles()).toEqual(['Scholarship Physics']);
  });

  it('finds a topic by its standard number, ignoring case', async () => {
    visit('/?year=all');

    await userEvent.type(await screen.findByRole('searchbox', { name: 'Search topics' }), 'as91525');

    expect(shownTitles()).toEqual(['Modern Physics']);
  });

  it('finds topics by words in their description', async () => {
    visit('/?year=all');

    await userEvent.type(await screen.findByRole('searchbox', { name: 'Search topics' }), 'doppler');

    expect(shownTitles()).toEqual(['Wave Systems']);
  });

  it('says No topics match when nothing is found', async () => {
    visit('/?year=all');

    await userEvent.type(await screen.findByRole('searchbox', { name: 'Search topics' }), 'zebra');

    expect(screen.getByText('No topics match “zebra”.')).toBeInTheDocument();
    expect(within(screen.getByRole('main')).queryAllByRole('heading', { level: 3 })).toEqual([]);
  });
});
