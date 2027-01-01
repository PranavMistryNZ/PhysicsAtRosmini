import Box from '@mui/material/Box';
import { Note } from '../../../../components/content/Note';
import { axisLabel, fitLine, TRANSFORMS, transformById, type TransformId } from '../../plotter';
import { meanSI } from '../collect';
import { InvestigationGraph, type GraphPoint } from '../InvestigationGraph';
import { SelectField } from '../SelectField';
import type { RunStepProps } from '../StepProps';

const SHAPE_OPTIONS = TRANSFORMS.map(({ id, label }): readonly [TransformId, string] => [id, id === 'x' ? 'A straight line' : `A curve where y is proportional to ${label}`]);
const RIGHT_SHAPE = 'Right. The dashed curve runs through the points, give or take the scatter. That shape tells you how to straighten the data in the next step.';
const WRONG_SHAPE = 'Not quite. Look where the dashed curve misses the points: at the ends, or in the middle? Try another shape until it runs through them all.';

/**
 * The best curve of the chosen shape, y = m f(x) + c, fitted the same way as the straight-line graph.
 * "y is proportional to f(x)" means m > 0, so a 1/x curve always falls: when the free fit gives m <= 0, it fits y = m f(x) through the origin instead.
 */
export const trialCurve = (shape: TransformId, points: readonly GraphPoint[]) => {
  const { apply } = transformById(shape);
  const fitPoints = points.map(({ x, y }) => ({ X: apply(x), y }));
  const freeFit = fitLine(fitPoints, false);
  const fit = freeFit && freeFit.m > 0 ? freeFit : fitLine(fitPoints, true);
  if (!fit) return undefined;

  return (x: number) => fit.m * apply(x) + fit.c;
};

export const RawGraphStep = ({ state, experiment, run, update }: RunStepProps) => {
  const { iv, dv } = experiment;
  const points = run.readings.map((reading) => ({ id: reading.iv, x: reading.iv, y: meanSI(reading, experiment) }));
  const trial = state.shape === undefined ? undefined : trialCurve(state.shape, points);

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <InvestigationGraph
        label={`Scatter graph of mean ${dv.name} against ${iv.name}`}
        xTitle={axisLabel(iv.symbol, iv.unit)}
        yTitle={axisLabel(dv.symbol, dv.unit)}
        points={points}
        trial={trial}
      />
      <Box>
        <SelectField label="Test fit: the shape of the graph" value={state.shape} options={SHAPE_OPTIONS} onChange={(shape) => update({ shape })} />
      </Box>
      {state.shape !== undefined && <Note role="status">{state.shape === experiment.transform ? RIGHT_SHAPE : WRONG_SHAPE}</Note>}
    </Box>
  );
};
