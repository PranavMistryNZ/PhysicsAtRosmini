import type { Experiment, InvestigationState, Run } from './types';

export type StepProps = {
  readonly state: InvestigationState;
  readonly experiment: Experiment;
  /** Saves the given fields and keeps the rest. */
  readonly update: (patch: Partial<InvestigationState>) => void;
};

/** A step that needs the readings, so it is shown only after they are taken. */
export type RunStepProps = StepProps & { readonly run: Run };
