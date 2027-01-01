import type { Random } from '../../../simulation/random';
import type { TransformId } from '../plotter';

export type ExperimentId = 'trolley' | 'pendulum' | 'massSpring' | 'light' | 'bung' | 'hooke' | 'springEnergy' | 'power' | 'pole' | 'waves' | 'resistance' | 'braking';

/** A measured quantity. `symbol` is TeX (for example `F_{w}`), `unit` is plain text with Unicode superscripts (for example `m s⁻²`). */
export type Quantity = { readonly symbol: string; readonly name: string; readonly unit: string };

/** One option in a pick-the-right-ones question, with the reason shown after checking. */
export type Choice = { readonly id: string; readonly text: string; readonly isRight: boolean; readonly why: string };

export type Experiment = {
  readonly id: ExperimentId;
  readonly title: string;
  readonly aim: string;
  readonly equipment: readonly string[];
  readonly method: readonly string[];
  readonly iv: Quantity;
  readonly dv: Quantity;
  /** How the instrument reads the DV: its unit, the factor that turns a reading into dv.unit, and decimal places shown. */
  readonly recorded: { readonly what: string; readonly unit: string; readonly toSI: number; readonly places: number };
  readonly ivPlaces: number;
  /** IV values the student may choose. Below `validMin` or above `validMax` the reading is unreliable, for the stated reason. */
  readonly range: { readonly min: number; readonly max: number; readonly step: number; readonly validMin: number; readonly validMax: number; readonly tooLow: string; readonly tooHigh: string };
  /** The physical quantity the investigation finds. The drawn value makes the data and is the accepted value the student compares with; `source` says where that value comes from (data book, label on the spring, balance reading). */
  readonly constant: Quantity & { readonly draw: (random: Random) => number; readonly source: string };
  readonly law: (iv: number, constant: number) => number;
  readonly theoryTex: string;
  readonly transform: TransformId;
  /** TeX for what the gradient equals, for example `\sqrt{\frac{2}{a}}`. */
  readonly gradientTex: string;
  readonly fromGradient: (gradient: number) => number;
  /** TeX working from gradient to constant, given the gradient as TeX text. */
  readonly constantWorking: (gradientTex: string) => string;
  /** Random error as a share of each DV reading; a systematic error that is present in some runs. */
  readonly noise: { readonly random: number; readonly systematic: { readonly on: 'iv' | 'dv'; readonly offset: number; readonly cause: string } };
  readonly controls: readonly Choice[];
  readonly techniques: readonly Choice[];
  readonly model: { readonly rangeLimits: string; readonly controlInDepth: string; readonly techniques: string; readonly comparison: string; readonly difficulties: string; readonly physics: string };
};

export type Reading = { readonly iv: number; readonly raw: readonly number[] };
export type Run = { readonly constant: number; readonly hasSystematic: boolean; readonly outlierIndex: number | undefined; readonly readings: readonly Reading[] };

export type StepId = 'plan' | 'accuracy' | 'collect' | 'results' | 'raw' | 'linearise' | 'gradient' | 'conclude' | 'discuss' | 'report';
export type WritingId = 'rangeLimits' | 'controlInDepth' | 'techniques' | 'comparison' | 'unexpected' | 'difficulties' | 'physics';

/** Everything the student has done in one investigation; saved under `y12prac-investigation`. Readings are rebuilt from the seed. */
export type InvestigationState = {
  readonly experiment: ExperimentId;
  readonly seed: number;
  readonly step: StepId;
  readonly ivValues: readonly number[];
  readonly repeats: number;
  readonly collected: boolean;
  readonly excluded: readonly number[];
  /** The factor picked to convert the recorded readings to SI, as its option value. */
  readonly unitFactor?: string;
  readonly iv?: string;
  readonly dv?: string;
  readonly controls: readonly string[];
  readonly techniques: readonly string[];
  readonly shape?: TransformId;
  readonly transform?: TransformId;
  readonly gradient?: string;
  readonly gradientUnit?: string;
  readonly constant?: string;
  readonly writing: Readonly<Partial<Record<WritingId, string>>>;
  readonly selfMarked: readonly WritingId[];
};
