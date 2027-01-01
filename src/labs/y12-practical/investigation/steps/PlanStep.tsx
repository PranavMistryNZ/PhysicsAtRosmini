import Box from '@mui/material/Box';
import { ChoiceList } from '../ChoiceList';
import { SelectField } from '../SelectField';
import type { StepProps } from '../StepProps';

/** Quantities that are not measured in any of the experiments, so they are never the right answer. */
const DISTRACTORS = ['room temperature', 'colour of the equipment'];

export const PlanStep = ({ state, experiment, update }: StepProps) => {
  const { iv, dv, constant } = experiment;
  const quantities = [iv.name, dv.name, constant.name, ...DISTRACTORS].sort().map((name): readonly [string, string] => [name, name]);

  const helper = (picked: string | undefined, right: string, reason: string) => {
    if (picked === undefined) return undefined;

    return picked === right ? 'Right.' : `Not quite. ${reason}`;
  };

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <SelectField
          label="Independent variable (what you change)"
          value={state.iv}
          options={quantities}
          onChange={(name) => update({ iv: name })}
          helperText={helper(state.iv, iv.name, 'The independent variable is the one you change on purpose.')}
        />
        <SelectField
          label="Dependent variable (what you measure)"
          value={state.dv}
          options={quantities}
          onChange={(name) => update({ dv: name })}
          helperText={helper(state.dv, dv.name, 'The dependent variable is the one that responds to the change.')}
        />
      </Box>
      <ChoiceList legend="Which variables must you keep the same?" choices={experiment.controls} picked={state.controls} onChange={(controls) => update({ controls })} />
    </Box>
  );
};
