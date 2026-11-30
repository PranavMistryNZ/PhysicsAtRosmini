export type DrawKind = 'string' | 'open' | 'closed';

export type DrawTask = readonly [kind: DrawKind, harmonic: number];

export type MarkType = 'N' | 'A';

export type Tool = MarkType | 'E';

/** Position along the length, 0 to 1. */
export type Mark = { readonly x: number; readonly type: MarkType };

export type GradedMark = Mark & { readonly ok: boolean };

export type Grade = {
  readonly marks: readonly GradedMark[];
  readonly missing: readonly Mark[];
  readonly wrongType: number;
  readonly extra: number;
  readonly ok: boolean;
};

export const DRAW_TASKS: readonly DrawTask[] = [
  ['string', 1],
  ['string', 2],
  ['string', 3],
  ['string', 4],
  ['open', 1],
  ['open', 2],
  ['open', 3],
  ['closed', 1],
  ['closed', 3],
  ['closed', 5],
];

export const START_TASK: DrawTask = ['string', 3];

/** A click within this many pixels of a marker picks that marker. */
export const MARK_HIT_PX = 14;

const ORDINALS = ['', '1st', '2nd', '3rd', '4th', '5th'];

const KIND_TEXT: Record<DrawKind, string> = {
  string: 'a string fixed at both ends',
  open: 'a pipe open at both ends',
  closed: 'a pipe closed at the left-hand end',
};

const range = (count: number) => Array.from({ length: count + 1 }, (_, index) => index);

export const taskKey = (task: DrawTask) => task.join('-');

export const taskPrompt = ([kind, harmonic]: DrawTask) =>
  `Draw the ${ORDINALS[harmonic]} harmonic${harmonic === 1 ? ' (fundamental)' : ''} for ${KIND_TEXT[kind]}. Place every node (N) and antinode (A), including the ones at the ends.`;

/** Every node and antinode the finished diagram needs. */
export const requiredMarks = ([kind, harmonic]: DrawTask): Mark[] => {
  const ends = range(harmonic).map((index): Mark => ({ x: index / harmonic, type: kind === 'string' ? 'N' : 'A' }));
  const between = range(harmonic - 1).map((index): Mark => ({ x: (index + 0.5) / harmonic, type: kind === 'string' ? 'A' : 'N' }));

  if (kind === 'closed') return range(harmonic).map((index): Mark => ({ x: index / harmonic, type: index % 2 ? 'A' : 'N' }));

  return [...ends, ...between];
};

/** Displacement pattern of the harmonic, 1 at an antinode, along the length 0 to 1. */
export const amplitudeAt = ([kind, harmonic]: DrawTask, x: number) =>
  kind === 'string' ? Math.sin(harmonic * Math.PI * x) : kind === 'open' ? Math.cos(harmonic * Math.PI * x) : Math.sin((harmonic * Math.PI * x) / 2);

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

const wavelengthFraction = (top: number, bottom: number) => {
  const divisor = gcd(top, bottom);
  const reducedTop = top / divisor;
  const reducedBottom = bottom / divisor;

  return `${reducedTop === 1 ? '' : reducedTop}λ${reducedBottom === 1 ? '' : `/${reducedBottom}`}`;
};

const frequencyText = (harmonic: number) => (harmonic === 1 ? 'f₁' : `${harmonic}f₁`);

export const taskRule = ([kind, harmonic]: DrawTask) => {
  if (kind === 'closed') return `L = ${wavelengthFraction(harmonic, 4)}, so λ = ${harmonic === 1 ? '4L' : `4L/${harmonic}`} and f = ${frequencyText(harmonic)}.`;

  const wavelength = harmonic === 2 ? 'L' : harmonic === 1 ? '2L' : `2L/${harmonic}`;

  return `L = ${wavelengthFraction(harmonic, 2)}, so λ = ${wavelength} and f = ${frequencyText(harmonic)}.`;
};

export const endsReminder = ([kind]: DrawTask) =>
  kind === 'string' ? 'a fixed end is a node' : kind === 'open' ? 'an open end is an antinode' : 'the closed end is a node and the open end is an antinode';

/** Adds a marker, or removes the one under the click. Erase and a repeated click only remove. */
export const placeMark = (marks: readonly Mark[], tool: Tool, x: number, lengthPx: number): readonly Mark[] => {
  const hit = marks.findIndex((mark) => Math.abs(mark.x - x) * lengthPx < MARK_HIT_PX);
  const kept = hit >= 0 ? marks.filter((_, index) => index !== hit) : marks;

  if (hit >= 0 && (marks[hit]?.type === tool || tool === 'E')) return kept;

  return tool === 'E' ? kept : [...kept, { x, type: tool }];
};

/** Matches each marker to the nearest unused required position and snaps the correct ones to it. */
export const gradeMarks = (task: DrawTask, marks: readonly Mark[]): Grade => {
  const required = requiredMarks(task);
  const tolerance = Math.max(0.035, 0.3 / required.length);
  const used = new Set<number>();
  let wrongType = 0;

  const graded = marks.map((mark): GradedMark => {
    let best = -1;
    let bestDistance = 9;
    required.forEach((candidate, index) => {
      const distance = Math.abs(candidate.x - mark.x);
      if (!used.has(index) && distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });

    const match = required[best];
    if (!match || bestDistance > tolerance) return { ...mark, ok: false };
    if (match.type !== mark.type) {
      wrongType++;

      return { ...mark, ok: false };
    }

    used.add(best);

    return { x: match.x, type: mark.type, ok: true };
  });

  const missing = required.filter((_, index) => !used.has(index));
  const extra = graded.filter((mark) => !mark.ok).length;

  return { marks: graded, missing, wrongType, extra, ok: missing.length === 0 && extra === 0 };
};
