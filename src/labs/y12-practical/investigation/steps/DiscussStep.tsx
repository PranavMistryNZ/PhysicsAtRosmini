import Box from '@mui/material/Box';
import { fixed } from '../../../../simulation/format';
import type { RunStepProps } from '../StepProps';
import type { Experiment, Run, WritingId } from '../types';
import { WritingField } from '../WritingField';

/** The discussion points. The comparison is written at the end of the Conclude step. */
export const DISCUSS_IDS: readonly Exclude<WritingId, 'comparison'>[] = ['rangeLimits', 'controlInDepth', 'techniques', 'unexpected', 'difficulties', 'physics'];

/** What happened in this run: the outlier that was left out, or that there was none, and the systematic error when there is one. */
const unexpectedModel = ({ iv, ivPlaces, noise }: Experiment, { outlierIndex, readings, hasSystematic }: Run) => {
  const outlierIv = outlierIndex === undefined ? undefined : readings[outlierIndex]?.iv;
  const outlier =
    outlierIv === undefined
      ? 'None of my readings stood out from the trend, so I did not leave any out.'
      : `The reading at ${iv.name} = ${fixed(outlierIv, ivPlaces)} ${iv.unit} was far from the line, so I treated it as an outlier, left it out of the line of best fit and said why.`;

  return hasSystematic ? `${outlier} My line also has a systematic error. ${noise.systematic.cause}` : outlier;
};

export const DiscussStep = ({ state, experiment, run, update }: RunStepProps) => (
  <Box sx={{ display: 'grid', gap: 3 }}>
    {DISCUSS_IDS.map((id) => (
      <WritingField key={id} id={id} model={id === 'unexpected' ? unexpectedModel(experiment, run) : experiment.model[id]} state={state} update={update} />
    ))}
  </Box>
);
