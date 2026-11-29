import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { writeValue } from '../../progress/storage';
import { LabPathContext } from '../layout/LabPath';
import { ScopeChecklist, type ScopeGroup } from './ScopeChecklist';

const KEY = 'modern-scope';

const groups: ScopeGroup[] = [
  {
    title: 'Group one',
    items: [
      { ratingId: '0.1', text: 'explain the first thing', to: 'intro/model' },
      { ratingId: '0.2', text: 'explain the second thing', to: 'intro/practice' },
    ],
  },
];

const renderChecklist = () =>
  render(
    <MemoryRouter>
      <LabPathContext value="/y13/modern">
        <ScopeChecklist storageKey={KEY} groups={groups} />
      </LabPathContext>
    </MemoryRouter>,
  );

const savedRatings = () => JSON.parse(localStorage.getItem(KEY) ?? 'null');

const rate = (itemText: string, label: string) => userEvent.click(within(screen.getByRole('group', { name: `Rate yourself: ${itemText}` })).getByRole('button', { name: label }));

describe('ScopeChecklist maths', () => {
  const mathGroups: ScopeGroup[] = [{ title: 'Waves $v = f\\lambda$', items: [{ ratingId: '0.1', text: 'use $E = mc^2$ well', to: 'intro/model' }] }];

  it('typesets formulas in item text and group titles, and names the controls in plain text', () => {
    render(
      <MemoryRouter>
        <LabPathContext value="/y13/modern">
          <ScopeChecklist storageKey={KEY} groups={mathGroups} />
        </LabPathContext>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 3 }).querySelector('.katex')).not.toBeNull();
    expect(document.querySelector('p .katex')).not.toBeNull();
    expect(document.body).not.toHaveTextContent('$');
    expect(screen.getByRole('group', { name: 'Rate yourself: use E = mc^2 well' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to the section for: use E = mc^2 well' })).toBeInTheDocument();
  });
});

describe('ScopeChecklist', () => {
  it('saves a rating under the exact item id as 0, 1 or 2', async () => {
    renderChecklist();

    await rate('explain the first thing', 'Confident');
    await rate('explain the second thing', 'Getting there');

    expect(savedRatings()).toEqual({ '0.1': 2, '0.2': 1 });
    expect(screen.getByText('1 confident · 1 getting there · 0 to go')).toBeInTheDocument();
  });

  it('shows ratings saved earlier', () => {
    writeValue(KEY, { '0.2': 2 });

    renderChecklist();

    expect(screen.getByText('1 confident · 0 getting there · 1 to go')).toBeInTheDocument();
  });

  it('leaves a saved value of the wrong shape in storage and shows nothing rated', () => {
    localStorage.setItem(KEY, '{"0.1":"high"}');

    renderChecklist();

    expect(screen.getByText('0 confident · 0 getting there · 2 to go')).toBeInTheDocument();
    expect(localStorage.getItem(KEY)).toBe('{"0.1":"high"}');
  });

  it('keeps every good rating when one saved value is bad and the student rates another item', async () => {
    localStorage.setItem(KEY, '{"0.1":2,"0.2":"high","0.3":1}');
    renderChecklist();

    await rate('explain the second thing', 'Getting there');

    expect(savedRatings()).toEqual({ '0.1': 2, '0.2': 1, '0.3': 1 });
  });

  it('resets every rating', async () => {
    writeValue(KEY, { '0.1': 2 });
    renderChecklist();

    await userEvent.click(screen.getByRole('button', { name: 'Reset ratings' }));

    expect(savedRatings()).toEqual({});
  });

  it('links Go to the section inside the open lab', () => {
    renderChecklist();

    const go = screen.getByRole('link', { name: 'Go to the section for: explain the first thing' });

    expect(go).toHaveAttribute('href', '/y13/modern/intro/model');
  });
});
