export type Area = 'mechanics' | 'waves' | 'electricity' | 'modern';
export type Tool = 'rails' | 'units' | 'limits';
/** body may hold $...$ maths and [text](/app/address) links. */
export type Hint = { title: string; body: string };
/** task is an own-words instruction with $...$ maths: what to find, show or explain, and the given quantities. */
export type QuestionPart = { id: string; label: string; task: string; hints: readonly Hint[]; answer: string; marking: readonly string[] };
export type PaperQuestion = {
  id: string;
  year: number;
  number: number;
  title: string;
  areas: readonly Area[];
  summary: string;
  parts: readonly QuestionPart[];
  traps: readonly string[];
  tools: readonly Tool[];
};
