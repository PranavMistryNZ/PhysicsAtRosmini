import { describe, expect, it } from 'vitest';
import { classCsv, mergeRecords, parseClass, readCodes, type StudentRecord } from './classList';
import { encode, type ProgressData } from './codes';
import fixtures from './fixtures/legacy-codes.json';
import type { LabSummary } from './summary';

const waves: LabSummary = {
  id: 'y13waves',
  total: 20,
  conf: 8,
  get: 6,
  not: 2,
  weak: ['Doppler effect', 'beats'],
  quiz: [['Mixed quiz', 7, 10]],
  quizN: 3,
  exams: [{ d: '2026-02-01', q: ['Q1', 'Q2'], g: ['A', 'M'], timed: true }],
  ceo: [4, 2],
  spot: 3,
  draw: 2,
  rr: 5,
  t: 1773489600000,
};
const mech: LabSummary = { ...waves, id: 'y12mech', exams: [{ d: '2 Mar', q: ['Q1', 'Q2'], g: ['Merit', 'Achieved'] }] };

const student = (name: string, d = '2026-03-14', s: StudentRecord['s'] = { y13waves: waves }): StudentRecord => ({ name, d, s });

const codeFor = (name: string, d: string) => encode({ v: 1, n: name, d, k: {}, s: { y13waves: waves } } satisfies ProgressData);

describe('parseClass', () => {
  it('keeps every good student and drops only the ones that are not students', () => {
    const good = student('Ana');

    expect(parseClass([good, 'x', { name: 1, d: '', s: {} }, student('Cy')])).toEqual([good, student('Cy')]);
  });

  it('keeps a student whose other summaries are bad or belong to no lab, and drops only those summaries', () => {
    const saved = { name: 'Bo', d: '2026-03-14', s: { y13waves: waves, y12mech: { id: 'y12mech' }, nolab: mech } };

    expect(parseClass([saved])).toEqual([student('Bo', '2026-03-14', { y13waves: waves })]);
  });

  it('gives undefined for a saved value that is not a list so it is left alone', () => {
    expect(parseClass({ name: 'Ana' })).toBeUndefined();
  });
});

describe('readCodes', () => {
  it('decodes every code in the text and counts them', async () => {
    const text = `${await codeFor('Zed', '2026-03-01')} ${await codeFor('amy', '2026-03-01')}`;

    const read = await readCodes(text);

    expect(read.records.map((record) => record.name)).toEqual(['Zed', 'amy']);
    expect(read).toMatchObject({ found: 2, skippedOld: 0, unreadable: 0 });
  });

  it('names a student without a name Unnamed student', async () => {
    const read = await readCodes(await codeFor('  ', '2026-03-01'));

    expect(read.records[0]?.name).toBe('Unnamed student');
  });

  it('skips old single-lab codes and counts codes that are cut short', async () => {
    const read = await readCodes(`${fixtures.legacyCodes['W13.'].code} PR1.AAAAAAAAAAAA`);

    expect(read.records).toEqual([]);
    expect(read).toMatchObject({ found: 2, skippedOld: 1, unreadable: 1 });
  });

  it('finds nothing in text without codes', async () => {
    expect((await readCodes('hello')).found).toBe(0);
  });
});

describe('mergeRecords', () => {
  it('adds new students sorted by name and counts them', () => {
    const merged = mergeRecords([], [student('Zed'), student('amy')]);

    expect(merged.students.map((s) => s.name)).toEqual(['amy', 'Zed']);
    expect(merged).toMatchObject({ added: 2, updated: 0 });
  });

  it('updates a student matched by name ignoring case when the record is not older', () => {
    const merged = mergeRecords([student('ANA', '2026-03-01')], [student('ana', '2026-03-05')]);

    expect(merged.students).toEqual([student('ana', '2026-03-05')]);
    expect(merged.updated).toBe(1);
  });

  it('keeps a newer record when an older one arrives', () => {
    const merged = mergeRecords([student('Ana', '2026-03-10')], [student('Ana', '2026-03-01')]);

    expect(merged.students[0]?.d).toBe('2026-03-10');
    expect(merged).toMatchObject({ added: 0, updated: 0 });
  });

  it('does not change the list it was given', () => {
    const students = [student('Bea')];

    mergeRecords(students, [student('Abe')]);

    expect(students).toEqual([student('Bea')]);
  });
});

describe('classCsv', () => {
  const header = [
    'Student',
    'Sent',
    ...['Y13 Wave Systems', 'Y13 Mechanical Systems', 'Y13 Modern Physics', 'Y13 Electrical Systems', 'Y12 Waves', 'Y12 Mechanics', 'Y12 Atomic & Nuclear Physics', 'Y12 Electricity & Electromagnetism', 'Y12 Practical Investigation', 'SCH Scholarship Physics'].flatMap(
      (title) => ['confident', 'getting there', 'not yet', 'statements', 'last exam set', 'weakest'].map((column) => `${title} ${column}`),
    ),
  ];

  const cells = (csv: string) => csv.slice(1).split('\r\n').map((row) => row.slice(1, -1).split('","'));

  it('writes a byte order mark, quoted cells and CRLF rows with numbers for started labs and blanks for the rest', () => {
    const csv = classCsv([student('Ana', '2026-03-14', { y13waves: waves, y12mech: mech })]);

    const [head = [], row = []] = cells(csv);
    expect(csv.startsWith('﻿"Student","Sent"')).toBe(true);
    expect(head).toEqual(header);
    expect(row.slice(0, 2)).toEqual(['Ana', '2026-03-14']);
    expect(row.slice(2, 8)).toEqual([String(waves.conf), String(waves.get), String(waves.not), String(waves.total), '2026-02-01: A, M', waves.weak.join(' | ')]);
    expect(row.slice(8, 14)).toEqual(['', '', '', '', '', '']);
    expect(row.slice(32, 38)).toEqual([String(mech.conf), String(mech.get), String(mech.not), String(mech.total), '2 Mar: Merit, Achieved', mech.weak.join(' | ')]);
  });

  it('doubles quotes inside a cell', () => {
    expect(cells(classCsv([student('The "Boss"')]))[1]?.[0]).toBe('The ""Boss""');
  });

  it.each(['=1+1', '+1', '-1', '@SUM(A1)', '\tx', '\rx'])('puts a quote before the name %j so a spreadsheet does not run it', (name) => {
    expect(classCsv([student(name)])).toContain(`"'${name}"`);
  });

  it('leaves numbers and ordinary names as they are', () => {
    const csv = classCsv([student('Ana', '2026-03-14', { y13waves: { ...waves, conf: -2 } })]);

    expect(csv).toContain('"-2"');
    expect(csv).not.toContain(`'-2`);
    expect(csv).not.toContain(`'Ana`);
  });

  it('neutralises formulas in the weakest topics and last exam set', () => {
    const csv = classCsv([student('Ana', '2026-03-14', { y13waves: { ...waves, weak: ['=cmd'], exams: [{ d: '=x', q: [], g: [] }] } })]);

    expect(csv).toContain(`"'=cmd"`);
    expect(csv).toContain(`"'=x: "`);
  });
});
