import { act, screen, waitFor, waitForElementToBeRemoved, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { writeValue } from '../progress/storage';
import { codeFor, forgetLinkSpies, mechSummary, saveJson, spyOnLinks, visit, wavesSummary } from './pageTestHelpers';

afterEach(forgetLinkSpies);

const oldCode = await codeFor('Ana Old', '2026-03-01');
const newCode = await codeFor('Ana New', '2026-03-20');

const open = async () => {
  visit('/teacher');
  await screen.findByRole('textbox', { name: 'Paste emails or codes' });
};

const paste = async (text: string) => {
  await userEvent.click(screen.getByRole('textbox', { name: 'Paste emails or codes' }));
  await userEvent.paste(text);
  await userEvent.click(screen.getByRole('button', { name: 'Add to the class table' }));
};

/** Hidden roles count: the table is aria-hidden while a dialog fades out. */
const studentNames = () => within(screen.getByRole('table', { hidden: true })).getAllByRole('button', { hidden: true }).map((button) => button.textContent);

const record = (name: string, d: string) => ({ name, d, s: { y13waves: wavesSummary } });

describe('adding students', () => {
  it('adds a student from a pasted code and says so', async () => {
    await open();

    await paste(`Hello\n${oldCode}\nThanks`);

    expect(await screen.findByText('1 added.')).toBeInTheDocument();
    expect(studentNames()).toEqual(['Ana Old']);
    expect(screen.getByText('Class table · 1 student')).toBeInTheDocument();
  });

  it('says no codes were found when the text has none', async () => {
    await open();

    await paste('just words');

    expect(await screen.findByText('No progress codes found.')).toBeInTheDocument();
    expect(screen.getByText('No students yet. Paste their emails above.')).toBeInTheDocument();
  });

  it('updates a student sent again, matching the name ignoring case', async () => {
    saveJson('teacher-class', [record('ANA NEW', '2026-03-01')]);
    await open();

    await paste(newCode);

    expect(await screen.findByText('1 updated.')).toBeInTheDocument();
    expect(studentNames()).toEqual(['Ana New']);
  });

  it('keeps a newer record when an older code arrives for the same student', async () => {
    saveJson('teacher-class', [record('ana old', '2026-03-10')]);
    await open();

    await paste(oldCode);

    expect(await screen.findByText('Nothing new.')).toBeInTheDocument();
    expect(screen.getByText('sent 2026-03-10')).toBeInTheDocument();
  });

  it('counts a code that is cut short as unreadable', async () => {
    await open();

    await paste(`${oldCode}\n${oldCode.slice(0, 12)}`);

    expect(await screen.findByText(/1 added/)).toBeInTheDocument();
  });

  it('adds students from chosen files', async () => {
    await open();

    const file = new File([`mail\n${newCode}`], 'mail.txt', { type: 'text/plain' });
    await userEvent.upload(screen.getByLabelText('Add from files'), file);

    expect(await screen.findByText('1 added.')).toBeInTheDocument();
    expect(studentNames()).toEqual(['Ana New']);
  });
});

describe('a class list that changes while something is pending', () => {
  const instant = userEvent.setup({ delay: null });

  /** Starts adding without waiting for the codes to decode. */
  const startAdding = async (text: string) => {
    await instant.clear(screen.getByRole('textbox', { name: 'Paste emails or codes' }));
    await instant.click(screen.getByRole('textbox', { name: 'Paste emails or codes' }));
    await instant.paste(text);
    await instant.click(screen.getByRole('button', { name: 'Add to the class table' }));
  };

  it('keeps a student removed while the pasted codes decode removed', async () => {
    saveJson('teacher-class', [record('Bea', '2026-03-14')]);
    await open();

    // Many codes keep decoding going while the list is emptied.
    await startAdding(Array(40).fill(oldCode).join(' '));
    act(() => writeValue('teacher-class', []));

    expect(await screen.findByText(/^1 added/)).toBeInTheDocument();
    await waitFor(() => expect(studentNames()).toEqual(['Ana Old']));
  });

  it('keeps both students when two adds overlap', async () => {
    await open();

    // Many codes keep the first add decoding after the second one has finished.
    await startAdding(Array(40).fill(oldCode).join(' '));
    await startAdding(newCode);

    await waitFor(() => expect(studentNames()).toEqual(['Ana New', 'Ana Old']));
  });

  it('keeps a student added while the remove dialog is open', async () => {
    saveJson('teacher-class', [record('Bea', '2026-03-14')]);
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'Bea' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove this student' }));
    await screen.findByText('Remove Bea from the table?');

    act(() => writeValue('teacher-class', [record('Abe', '2026-03-14'), record('Bea', '2026-03-14')]));
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));

    await waitFor(() => expect(studentNames()).toEqual(['Abe']));
  });
});

describe('the class table', () => {
  it('opens a student report from the name button with the keyboard and closes it again', async () => {
    saveJson('teacher-class', [record('Ana', '2026-03-14')]);
    await open();

    const name = screen.getByRole('button', { name: 'Ana' });
    name.focus();
    await userEvent.keyboard('{Enter}');

    expect(name).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('heading', { name: 'Ana', level: 3 })).toBeInTheDocument();

    await userEvent.keyboard('{Enter}');

    expect(screen.queryByRole('heading', { name: 'Ana', level: 3 })).toBeNull();
  });

  it('shows the first letter of each exam grade whether saved as a word or a letter', async () => {
    saveJson('teacher-class', [{ name: 'Ana', d: '2026-03-14', s: { y13waves: { ...wavesSummary, exams: [{ d: '2026-02-01', q: ['Q1', 'Q2'], g: ['Excellence', 'M'] }] } } }]);
    await open();

    expect(screen.getByText('exam: E M')).toBeInTheDocument();
  });

  it('shows the picked year columns', async () => {
    saveJson('teacher-class', [{ name: 'Ana', d: '2026-03-14', s: { y13waves: wavesSummary, y12mech: mechSummary } }]);
    await open();
    expect(screen.getByRole('columnheader', { name: 'Wave Systems' })).toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: 'Mechanics' })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Year 12' }));
    expect(screen.getByRole('columnheader', { name: 'Mechanics' })).toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: 'Wave Systems' })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Both' }));
    expect(screen.getByRole('columnheader', { name: 'Wave Systems (Y13)' })).toBeInTheDocument();
  });
});

describe('removing students', () => {
  it('removes the open student, not the row at the same place, after the table is re-sorted', async () => {
    saveJson('teacher-class', [record('Bea', '2026-03-14'), record('Cal', '2026-03-14')]);
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'Cal' }));

    await paste(await codeFor('Abe', '2026-03-14'));
    expect(await screen.findByText('1 added.')).toBeInTheDocument();
    expect(studentNames()).toEqual(['Abe', 'Bea', 'Cal']);

    await userEvent.click(screen.getByRole('button', { name: 'Remove this student' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(studentNames()).toEqual(['Abe', 'Bea']);
  });

  it('changes nothing when removing is cancelled', async () => {
    saveJson('teacher-class', [record('Bea', '2026-03-14')]);
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'Bea' }));

    await userEvent.click(screen.getByRole('button', { name: 'Remove this student' }));
    expect(await screen.findByText('Remove Bea from the table?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(studentNames()).toEqual(['Bea']);
  });

  it('clears the table after confirming, and keeps it when cancelled', async () => {
    saveJson('teacher-class', [record('Bea', '2026-03-14')]);
    await open();

    await userEvent.click(screen.getByRole('button', { name: 'Clear the table' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));
    expect(studentNames()).toEqual(['Bea']);

    await userEvent.click(screen.getByRole('button', { name: 'Clear the table' }));
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Clear the table' }));

    expect(screen.getByText('No students yet. Paste their emails above.')).toBeInTheDocument();
  });
});

describe('class CSV', () => {
  it('downloads the table as a CSV with a byte order mark, quoted cells, CRLF rows and neutralised formulas, then revokes the link', async () => {
    saveJson('teacher-class', [{ name: '=SUM(A1)', d: '2026-03-14', s: { y13waves: wavesSummary } }]);
    const links = spyOnLinks();
    await open();

    await userEvent.click(screen.getByRole('button', { name: 'Download CSV' }));

    const csv = await links.lastDownload();
    const rows = csv.split('\r\n');
    const [head = '', row = ''] = rows;
    expect(csv.startsWith('﻿"Student","Sent","Y13 Wave Systems confident"')).toBe(true);
    expect(head.split('","')).toHaveLength(56);
    expect(row.startsWith(`"'=SUM(A1)","2026-03-14","8","6","2","20","2026-02-01: Excellence, Merit","Doppler effect | beats"`)).toBe(true);
    expect(rows).toHaveLength(2);
    expect(links.followed).toEqual([{ href: 'blob:fake', download: 'class-progress.csv' }]);
    expect(links.revokeObjectURL).toHaveBeenCalledWith('blob:fake');
  });
});
