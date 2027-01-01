import type { ReactNode } from 'react';
import type { Random } from '../../../simulation/random';
import type { MarkPoint } from '../examPractice';

/** Questions and models may hold **bold** and $...$ maths. */
export type WorksheetPart = {
  readonly question: string;
  readonly model: string;
  /** Ruled answer lines under the question. */
  readonly lines: number;
};

export type WorksheetQuestion = {
  readonly subject: string;
  readonly context: string;
  /** An SVG drawn in currentColor with the `Diagram` parts, so it prints black on white. */
  readonly figure: ReactNode;
  readonly parts: readonly WorksheetPart[];
  readonly points: readonly MarkPoint[];
};

/** Makes one question with fresh numbers. */
export type WorksheetTemplate = (random: Random) => WorksheetQuestion;

/** One item of a list that is never empty. */
export const pick = <T>(items: readonly [T, ...T[]], random: Random): T => items[Math.floor(random() * items.length)] ?? items[0];

/** The templates one question of a worksheet picks from. */
export type WorksheetArea = readonly [WorksheetTemplate, ...WorksheetTemplate[]];

/** One question from a random template of each topic, in topic order. */
export const makeWorksheet = (topics: readonly WorksheetArea[], random: Random) => topics.map((templates) => pick(templates, random)(random));

/** One question per template, so a topic sheet holds every set-up of that topic. */
export const oneQuestionEach = (templates: readonly WorksheetTemplate[]) => templates.map((template): WorksheetArea => [template]);
