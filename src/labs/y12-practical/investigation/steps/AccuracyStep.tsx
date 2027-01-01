import { ChoiceList } from '../ChoiceList';
import type { StepProps } from '../StepProps';

export const AccuracyStep = ({ state, experiment, update }: StepProps) => (
  <ChoiceList legend="Which techniques would improve the accuracy of this investigation?" choices={experiment.techniques} picked={state.techniques} onChange={(techniques) => update({ techniques })} />
);
