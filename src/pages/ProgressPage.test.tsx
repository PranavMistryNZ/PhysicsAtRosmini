import { screen, waitForElementToBeRemoved, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { limitStorage } from '../test/browserFakes';
import { codeFor, forgetLinkSpies, mechSummary, saveJson, spyOnLinks, visit, wavesSummary } from './pageTestHelpers';

afterEach(forgetLinkSpies);

const nameField = () => screen.getByRole('textbox', { name: /Your name/ });
const teacherField = () => screen.getByRole('textbox', { name: "Your teacher's email address" });

const open = async () => {
  visit('/progress');
  await screen.findByRole('textbox', { name: /Your name/ });
};

const saveDetails = (details: Record<string, string>) => saveJson('site-me', details);

const cardOf = (title: string) => screen.getByRole('heading', { name: title, level: 3 }).closest('a, div') as HTMLElement;

describe('progress cards', () => {
  it('shows the numbers and weak statements for a lab that has a summary', async () => {
    saveJson('site-sum-y13waves', wavesSummary);
    await open();

    expect(screen.getByText('8 of 20 confident · 6 getting there · 2 not yet')).toBeInTheDocument();
    expect(screen.getByText('Doppler effect')).toBeInTheDocument();
  });

  it('says progress is saved when a lab has data but no summary yet', async () => {
    localStorage.setItem('modern-scope', '{}');
    await open();

    expect(screen.getByText('You have progress saved for this topic. Open the lab once and its summary will appear here.')).toBeInTheDocument();
  });

  it('asks a new student their year, then shows only that year with nothing started', async () => {
    await open();
    expect(screen.queryByText('Not started yet.')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Year 12 · NCEA Level 2' }));

    expect(screen.getAllByText('Not started yet.')).toHaveLength(5);
    expect(screen.queryByRole('heading', { name: 'Wave Systems', level: 3 })).toBeNull();
  });

  it('shows the year of the most recent work and counts only its topics in the facts at the top', async () => {
    saveJson('site-sum-y13waves', wavesSummary);
    saveJson('site-sum-y12mech', { ...mechSummary, t: (wavesSummary.t ?? 0) + 1 });
    await open();

    expect(screen.getByRole('heading', { name: 'Mechanics', level: 3 })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Wave Systems', level: 3 })).toBeNull();
    expect(screen.getByText('1 of 5')).toBeInTheDocument();
  });

  it('switches to the other year on request', async () => {
    saveJson('site-sum-y12mech', mechSummary);
    await open();

    await userEvent.click(screen.getByRole('button', { name: 'Show Year 13 instead' }));

    expect(screen.getByRole('heading', { name: 'Wave Systems', level: 3 })).toBeInTheDocument();
    expect(screen.getByText('0 of 4')).toBeInTheDocument();
  });

  it('shows Coming soon for a lab that is not on the app and does not link it', async () => {
    saveJson('site-sum-y13waves', wavesSummary);
    await open();

    expect(within(cardOf('Wave Systems')).getByText('Coming soon')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Open lab/ })).toBeNull();
  });
});

describe('saved details', () => {
  it('saves the name as typed and keeps the other saved details', async () => {
    saveDetails({ name: '', colour: 'teal' });
    await open();

    await userEvent.type(nameField(), 'Ana Lee ');

    expect(JSON.parse(localStorage.getItem('site-me') ?? '{}')).toEqual({ name: 'Ana Lee', colour: 'teal' });
    expect(nameField()).toHaveValue('Ana Lee ');
  });

  it('saves the teacher email and shows saved details on return', async () => {
    saveDetails({ name: 'Ana', teacher: 'old@school.nz' });
    await open();
    expect(nameField()).toHaveValue('Ana');
    expect(teacherField()).toHaveValue('old@school.nz');

    await userEvent.clear(teacherField());
    await userEvent.type(teacherField(), 'new@school.nz');

    expect(JSON.parse(localStorage.getItem('site-me') ?? '{}')).toEqual({ name: 'Ana', teacher: 'new@school.nz' });
  });
});

describe('sending the report', () => {
  it('asks for a name and focuses the name field when there is none', async () => {
    const opened = vi.spyOn(window, 'open').mockImplementation(() => null);
    await open();

    await userEvent.click(screen.getByRole('button', { name: 'Open in Gmail' }));

    expect(await screen.findByText('Add your name first')).toBeInTheDocument();
    expect(nameField()).toHaveFocus();
    expect(opened).not.toHaveBeenCalled();
  });

  it('opens a Gmail compose address with the encoded email, subject and report, without giving the new tab access to this page', async () => {
    const opened = vi.spyOn(window, 'open').mockImplementation(() => null);
    saveDetails({ name: 'Ana & Co', teacher: 'teach+er@school.nz' });
    await open();

    await userEvent.click(screen.getByRole('button', { name: 'Open in Gmail' }));

    expect(await screen.findByText('Gmail opened in a new tab.')).toBeInTheDocument();
    const [address, target, features] = opened.mock.lastCall ?? [];
    const url = new URL(String(address));
    expect(url.origin + url.pathname).toBe('https://mail.google.com/mail/');
    expect(url.searchParams.get('to')).toBe('teach+er@school.nz');
    expect(url.searchParams.get('su')).toBe('Physics revision progress: Ana & Co');
    expect(url.searchParams.get('body')).toContain('Ana & Co');
    expect(String(address)).toContain('&to=teach%2Ber%40school.nz&su=Physics%20revision%20progress%3A%20Ana%20%26%20Co&body=');
    expect(target).toBe('_blank');
    expect(features).toBe('noopener');
  });

  it('opens the email app with a mailto address that keeps its encoding', async () => {
    const links = spyOnLinks();
    saveDetails({ name: 'Ana', teacher: 'teacher@school.nz' });
    await open();

    await userEvent.click(screen.getByRole('button', { name: 'Open in my email app' }));

    expect(await screen.findByText('Your email app should open.')).toBeInTheDocument();
    const [followed] = links.followed;
    expect(followed?.href.startsWith('mailto:teacher%40school.nz?subject=Physics%20revision%20progress%3A%20Ana&body=')).toBe(true);
  });

  it('copies the report with its code', async () => {
    const user = userEvent.setup();
    saveDetails({ name: 'Ana' });
    await open();

    await user.click(screen.getByRole('button', { name: 'Copy the report' }));

    expect(await screen.findByText('Report copied.')).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toContain('PR1.');
  });

  it('tells the student how to copy by hand when copying is blocked', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('blocked', 'NotAllowedError'));
    saveDetails({ name: 'Ana' });
    await open();

    await user.click(screen.getByRole('button', { name: 'Copy the report' }));

    expect(await screen.findByText(/Copying was blocked\. Open Show the report below/)).toBeInTheDocument();
  });
});

describe('moving progress with a code', () => {
  const codeBox = () => screen.getByRole('textbox', { name: 'Progress code' });

  const pasteCode = async (code: string) => {
    await userEvent.click(codeBox());
    await userEvent.paste(code);
  };

  it('makes a code, shows it and copies it', async () => {
    const user = userEvent.setup();
    saveJson('site-sum-y13waves', wavesSummary);
    saveDetails({ name: 'Ana' });
    await open();

    await user.click(screen.getByRole('button', { name: 'Save: make my code' }));

    expect(await screen.findByText('Code ready and copied.')).toBeInTheDocument();
    expect(codeBox()).toHaveValue(await navigator.clipboard.readText());
    expect((codeBox() as HTMLTextAreaElement).value.startsWith('PR1.')).toBe(true);
  });

  it('says how to copy by hand when the code could not be copied', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('blocked', 'NotAllowedError'));
    await open();

    await user.click(screen.getByRole('button', { name: 'Save: make my code' }));

    expect(await screen.findByText(/Copying was blocked: select the code in the box and copy it yourself/)).toBeInTheDocument();
  });

  it('downloads the code as a file and revokes the link', async () => {
    const links = spyOnLinks();
    await open();

    await userEvent.click(screen.getByRole('button', { name: 'Download as a file' }));

    expect(await screen.findByText('Saved as physics-progress.txt in your downloads.')).toBeInTheDocument();
    expect((await links.lastDownload()).startsWith('PR1.')).toBe(true);
    expect(links.followed).toEqual([{ href: 'blob:fake', download: 'physics-progress.txt' }]);
    expect(links.revokeObjectURL).toHaveBeenCalledWith('blob:fake');
  });

  it('loads a pasted code after the student confirms', async () => {
    await open();
    await pasteCode(await codeFor('Ana', '2026-03-14'));

    await userEvent.click(screen.getByRole('button', { name: 'Load the code' }));
    expect(await screen.findByText('Loading this code replaces your progress on this device for every topic. Continue?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Load' }));

    expect(await screen.findByText('Progress loaded (saved 2026-03-14).')).toBeInTheDocument();
    expect(screen.getByText('8 of 20 confident · 6 getting there · 2 not yet')).toBeInTheDocument();
  });

  it('changes nothing when loading is cancelled', async () => {
    saveJson('site-sum-y12mech', mechSummary);
    await open();
    await pasteCode(await codeFor('Ana', '2026-03-14'));

    await userEvent.click(screen.getByRole('button', { name: 'Load the code' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));

    expect(localStorage.getItem('site-sum-y13waves')).toBeNull();
    expect(JSON.parse(localStorage.getItem('site-sum-y12mech') ?? 'null')).toEqual(mechSummary);
    expect(screen.queryByText(/Progress loaded/)).toBeNull();
  });

  it('loads a code from a chosen file', async () => {
    await open();

    await userEvent.upload(screen.getByLabelText('Load a file'), new File([`mail\n${await codeFor('Ana', '2026-03-14')}`], 'progress.txt', { type: 'text/plain' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Load' }));

    expect(await screen.findByText('Progress loaded (saved 2026-03-14).')).toBeInTheDocument();
  });

  it('tells the student their progress has not changed when the browser refuses to save a loaded code', async () => {
    saveJson('site-sum-y12mech', mechSummary);
    await open();
    await pasteCode(await codeFor('Ana', '2026-03-14'));
    // Room for what is saved now, not for the loaded summaries.
    limitStorage(Object.keys(localStorage).reduce((total, key) => total + key.length + (localStorage.getItem(key) ?? '').length, 0) + 20);

    await userEvent.click(screen.getByRole('button', { name: 'Load the code' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Load' }));

    expect(await screen.findByText(/your progress on this device has not changed/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('site-sum-y12mech') ?? 'null')).toEqual(mechSummary);
  });

  it('says so when the text has no code', async () => {
    await open();
    await pasteCode('hello');

    await userEvent.click(screen.getByRole('button', { name: 'Load the code' }));

    expect(await screen.findByText('That is not a progress code.')).toBeInTheDocument();
  });

  it('says so when a code is cut short', async () => {
    await open();
    await pasteCode((await codeFor('Ana', '2026-03-14')).slice(0, 12));

    await userEvent.click(screen.getByRole('button', { name: 'Load the code' }));

    expect(await screen.findByText('That code could not be read.')).toBeInTheDocument();
  });
});
