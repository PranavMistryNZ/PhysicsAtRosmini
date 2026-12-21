import { labs, yearCode } from '../labs/catalog';
import { decode, findCodes, type ProgressData } from './codes';
import { isRecord } from './guards';
import { isLabSummary, isStarted, type LabSummary } from './summary';

/** One student in the teacher's class table. Same shape the old site saved under teacher-class. */
export type StudentRecord = { name: string; d: string; s: ProgressData['s'] };

export type CodesRead = {
  /** How many progress codes the text held. */
  readonly found: number;
  readonly records: StudentRecord[];
  /** Old single-lab codes, which carry no summaries. */
  readonly skippedOld: number;
  readonly unreadable: number;
};

export type Merged = {
  readonly students: StudentRecord[];
  readonly added: number;
  readonly updated: number;
};

const UNNAMED = 'Unnamed student';
const BYTE_ORDER_MARK = '﻿';
const FORMULA_START = /^[=+\-@\t\r]/;
const labIds = new Set<string>(labs.map((lab) => lab.id));

/** Students are the same person when their names match ignoring case. */
export const studentKey = (name: string) => name.toLowerCase();

/** The student, with only the summaries that can be read. Undefined when it is not a student at all. */
const readStudent = (value: unknown): StudentRecord | undefined => {
  if (!isRecord(value) || typeof value.name !== 'string' || typeof value.d !== 'string' || !isRecord(value.s)) return undefined;

  const readable = Object.entries(value.s).filter(([id, summary]) => labIds.has(id) && isLabSummary(summary));

  // Each entry was checked above.
  return { name: value.name, d: value.d, s: Object.fromEntries(readable) as StudentRecord['s'] };
};

/** Keeps every student that can be read, with the summaries that can be read. Undefined when the saved value is not a list. */
export const parseClass = (saved: unknown): StudentRecord[] | undefined =>
  Array.isArray(saved) ? saved.map(readStudent).filter((student) => student !== undefined) : undefined;

/** Finds and decodes every progress code in the text, without touching any class list. */
export const readCodes = async (text: string): Promise<CodesRead> => {
  const codes = findCodes(text);
  const records: StudentRecord[] = [];
  let skippedOld = 0;
  let unreadable = 0;

  for (const code of codes) {
    let data: ProgressData;
    try {
      data = await decode(code);
    } catch {
      unreadable++;
      continue;
    }

    if (data.old) {
      skippedOld++;
      continue;
    }

    records.push({ name: data.n.trim() || UNNAMED, d: data.d, s: data.s });
  }

  return { found: codes.length, records, skippedOld, unreadable };
};

/** Puts the records into the list. A student sent twice keeps the record with the later date. */
export const mergeRecords = (students: readonly StudentRecord[], records: readonly StudentRecord[]): Merged => {
  const next = [...students];
  let added = 0;
  let updated = 0;

  for (const record of records) {
    const index = next.findIndex((student) => studentKey(student.name) === studentKey(record.name));
    const existing = next[index];

    if (!existing) {
      next.push(record);
      added++;
    } else if (record.d >= existing.d) {
      next[index] = record;
      updated++;
    }
  }

  next.sort((a, b) => a.name.localeCompare(b.name));

  return { students: next, added, updated };
};

type Cell = string | number;

/** A text cell that starts like a formula would run in a spreadsheet, so a quote goes first. */
const neutralised = (cell: Cell) => (typeof cell === 'string' && FORMULA_START.test(cell) ? `'${cell}` : cell);

const quoted = (cell: Cell) => `"${String(neutralised(cell)).replaceAll('"', '""')}"`;

const labColumns = ['confident', 'getting there', 'not yet', 'statements', 'last exam set', 'weakest'];

const labCells = (summary: LabSummary | undefined): Cell[] => {
  if (!isStarted(summary)) return labColumns.map(() => '');

  const lastExam = summary.exams.at(-1);

  return [summary.conf, summary.get, summary.not, summary.total, lastExam ? `${lastExam.d}: ${lastExam.g.join(', ')}` : '', summary.weak.join(' | ')];
};

/** The class table as CSV for a spreadsheet: quoted cells, CRLF rows and a byte order mark so Excel reads the accents. */
export const classCsv = (students: readonly StudentRecord[]): string => {
  const header = ['Student', 'Sent', ...labs.flatMap((lab) => labColumns.map((column) => `${yearCode(lab.year)} ${lab.title} ${column}`))];
  const rows = students.map((student) => [student.name, student.d, ...labs.flatMap((lab) => labCells(student.s[lab.id]))]);

  return BYTE_ORDER_MARK + [header, ...rows].map((row) => row.map(quoted).join(',')).join('\r\n');
};
