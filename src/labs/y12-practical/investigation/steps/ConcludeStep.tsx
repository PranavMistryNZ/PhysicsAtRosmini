import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { MathText } from '../../../../components/content/MathText';
import { Note } from '../../../../components/content/Note';
import { fmt } from '../../../../simulation/format';
import { texNumber } from '../../../../simulation/texNumber';
import { equationTex, transformById } from '../../plotter';
import { fitRun } from '../collect';
import { CLOSE_PERCENT, marksEarned, parseNumber, percentDifference } from '../marking';
import type { RunStepProps } from '../StepProps';
import { WritingField } from '../WritingField';

export const ConcludeStep = ({ state, experiment, run, update }: RunStepProps) => {
  const [isWorkingShown, setIsWorkingShown] = useState(false);
  const { iv, dv, constant } = experiment;
  const fit = state.transform && fitRun(run, experiment, state.transform, state.excluded);
  if (!state.transform || !fit) return <Note>Choose how to straighten the data in the Linearise step first, and keep at least two points.</Note>;

  const equation = equationTex(fit, dv.symbol, transformById(state.transform).tex(iv.symbol), false);
  const entered = state.constant === undefined ? undefined : parseNumber(state.constant);
  const percent = entered === undefined ? undefined : percentDifference(entered, run.constant);
  const isWorked =marksEarned(state, experiment, run).has('equation');

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box>
        <Typography variant="subtitle2">Your equation, with the real quantities in place of y and x</Typography>
        <MathText>{`$${equation}$`}</MathText>
      </Box>

      <Box sx={{ display: 'grid', gap: 1 }}>
        <TextField
          size="small"
          label={`Your value of ${constant.name} (${constant.unit})`}
          value={state.constant ?? ''}
          onChange={(event) => update({ constant: event.target.value })}
          sx={{ maxWidth: 360 }}
        />
        <Box>
          <Button variant="outlined" size="small" onClick={() => setIsWorkingShown(!isWorkingShown)}>
            {isWorkingShown ? 'Hide the working' : 'Show the working'}
          </Button>
        </Box>
        {isWorkingShown && (
          <Note>
            <MathText>{`$${experiment.constantWorking(texNumber(fit.m))} = ${texNumber(experiment.fromGradient(fit.m))}$`}</MathText> {constant.unit}
          </Note>
        )}
        {isWorked && <Note role="status">Right. Your value follows from your gradient.</Note>}
        {entered !== undefined && !isWorked && <Note role="status">Not quite. Put your gradient into the formula for the gradient and rearrange for {constant.name}.</Note>}
      </Box>

      {percent !== undefined && (
        <Note>
          The accepted value of {constant.name} is {fmt(run.constant)} {constant.unit}, {constant.source}. Your value is {percent.toFixed(1)} % from it.{' '}
          {percent <= CLOSE_PERCENT ?`That is within ${CLOSE_PERCENT} %, so your result is accurate.` : `That is more than ${CLOSE_PERCENT} % out, so explain the difference below.`}
        </Note>
      )}

      <WritingField id="comparison" model={experiment.model.comparison} state={state} update={update} />
    </Box>
  );
};
