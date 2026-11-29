export type Quantity = 'd' | 'v' | 'a';
export type Pair = 'dv' | 'vd' | 'va' | 'av';
export type Mode = 'mix' | Pair;
type Curve = (t: number) => number;

export const STAGE_SECONDS = 2;
export const STAGES = 3;
export const TOTAL_SECONDS = STAGE_SECONDS * STAGES;
export const NAME: Readonly<Record<Quantity, string>> = { d: 'displacement–time', v: 'velocity–time', a: 'acceleration–time' };
export const AXIS: Readonly<Record<Quantity, string>> = { d: 'd (m)', v: 'v (m s⁻¹)', a: 'a (m s⁻²)' };
const SAMPLES = 60;
const PAIRS: readonly Pair[] = ['dv', 'vd', 'va', 'av'];
const ACCELERATIONS = [-2, -1, 0, 1, 2];

export type Option = { readonly curve: Curve; readonly isRight: boolean; readonly why?: string };
export type Question = {
  readonly from: Quantity;
  readonly to: Quantity;
  readonly stages: readonly number[];
  readonly startSpeed: number;
  readonly given: Curve;
  readonly options: readonly Option[];
};

/** A trolley journey of equal stages, each with a constant acceleration. */
export const motion = (stages: readonly number[], startSpeed: number): Record<Quantity, Curve> => {
  const state = (t: number) => {
    let x = 0;
    let v = startSpeed;
    let elapsed = 0;
    for (const a of stages) {
      const d = Math.min(STAGE_SECONDS, Math.max(0, t - elapsed));
      x += v * d + 0.5 * a * d * d;
      v += a * d;
      elapsed += STAGE_SECONDS;
    }

    return { x, v };
  };

  return {
    d: (t) => state(t).x,
    v: (t) => state(t).v,
    a: (t) => stages[Math.max(0, Math.min(STAGES - 1, Math.floor((t - 1e-9) / STAGE_SECONDS)))] ?? 0,
  };
};

export const sample = (curve: Curve) => Array.from({ length: SAMPLES + 1 }, (_, i) => curve((TOTAL_SECONDS * i) / SAMPLES));

const isSame = (p: number[], q: number[]) => {
  const tolerance = 0.05 * (Math.max(...p.map(Math.abs)) + 1);

  return p.every((x, i) => Math.abs(x - (q[i] ?? 0)) < tolerance);
};

const pickFrom = <Item>(items: readonly Item[], random: () => number) => items[Math.floor(random() * items.length)] as Item;

export const shuffle = <Item>(items: readonly Item[], random: () => number) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j] as Item, copy[i] as Item];
  }

  return copy;
};

export const makeQuestion = (mode: Mode, random: () => number): Question => {
  const pair = mode === 'mix' ? pickFrom(PAIRS, random) : mode;
  const from = pair[0] as Quantity;
  const to = pair[1] as Quantity;

  for (;;) {
    let stages: number[];
    do stages = Array.from({ length: STAGES }, () => pickFrom(ACCELERATIONS, random));
    while (new Set(stages).size < 2);
    const startSpeed = from === 'a' ? 0 : pickFrom(to === 'a' ? [0, 2, 4] : [0, 2], random);
    const trolley = motion(stages, startSpeed);
    const correct = trolley[to];
    const wrong: { curve: Curve; why: string }[] = [{ curve: trolley[from], why: `This is the ${NAME[from]} graph redrawn with new labels: the shape has been copied instead of using the gradient or area.` }];
    if (to !== 'd') wrong.push({ curve: (t) => -correct(t), why: 'The signs are reversed: check whether each slope goes up or down.' });

    let swapped = [...stages];
    for (let k = 0; k < 6 && swapped.join() === stages.join(); k++) {
      const i = Math.floor(random() * STAGES);
      const j = (i + 1) % STAGES;
      [swapped[i], swapped[j]] = [swapped[j] as number, swapped[i] as number];
    }
    if (swapped.join() === stages.join()) swapped = stages.map((a) => (a === 0 ? 1 : 0));
    wrong.push({ curve: motion(swapped, startSpeed)[to], why: 'The stages are in the wrong order. Check each 2-second section in turn.' });
    wrong.push({ curve: motion(stages.map((a) => (a === 0 ? (random() < 0.5 ? 1 : -1) : 0)), startSpeed)[to], why: 'Look at which sections have a constant value and which are changing.' });

    const options: Option[] = [{ curve: correct, isRight: true }];
    for (const candidate of wrong) {
      const values = sample(candidate.curve);
      if (options.length < 3 && !options.some((option) => isSame(sample(option.curve), values))) options.push({ curve: candidate.curve, isRight: false, why: candidate.why });
    }
    if (options.length === 3) return { from, to, stages, startSpeed, given: trolley[from], options: shuffle(options, random) };
  }
};

export const explanation = ({ from, to, stages, startSpeed }: Question) => {
  const list = stages.map((a) => `${a > 0 ? '+' : a < 0 ? '−' : ''}${Math.abs(a)}`).join(', ');
  if (to === 'a' || from === 'a') {
    return `The accelerations in the three stages are ${list} m s⁻². ${to === 'a' ? 'Each one is the gradient of a straight section of the v–t graph.' : 'Starting from rest, each stage changes v by a × 2 s (the area under the a–t graph).'}`;
  }
  if (to === 'v') return 'The v–t graph is the gradient of the d–t graph: a straight d–t section means constant v, a curve that gets steeper means v increasing, and a curve that flattens means v decreasing.';

  return `The d–t graph is the area under the v–t graph${startSpeed ? '' : ' starting from rest'}. Where v is positive the d–t graph rises, it is steepest where v is biggest, and it is flat where $v = 0$.`;
};
