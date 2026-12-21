import type { QuestionPart } from './types';

type PartSpec = {
  /** What the student is asked to do, in our own words, with `$...$` maths and the given quantities. */
  task: string;
  /** The physics idea behind the part. */
  what: string;
  /** The principle, what stays constant, and the starting equation. */
  setup: string;
  /** Checkpoints with the algebra, one hint each. */
  steps: readonly string[];
  /** Units and limiting cases. */
  check: string;
  answer: string;
  marking: readonly string[];
};

/** Builds a part whose hints always run: what physics, set up, steps, check. */
export const part = (id: string, label: string, { task, what, setup, steps, check, answer, marking }: PartSpec): QuestionPart => ({
  id,
  label,
  task,
  hints: [
    { title: 'What physics is this?', body: what },
    { title: 'Set up', body: setup },
    ...steps.map((body, index) => ({ title: `Step ${index + 1}`, body })),
    { title: 'Check', body: check },
  ],
  answer,
  marking,
});
